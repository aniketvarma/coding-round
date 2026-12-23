import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';
import type { Env } from '../../../platform/config/env.schema.js';
import type { Language } from '../../problems/index.js';
import type { Verdict } from '../submissions.dto.js';
import {
  type CodeRunner,
  type RunRequest,
  type RunResult,
  RunnerRateLimitedError,
  RunnerRejectedError,
} from './code-runner.js';
import { buildProgram } from './harness.js';

const RUN_TESTS_URL = 'https://api.onlinecompiler.io/api/run-tests/';

const COMPILERS: Record<Language, string> = {
  javascript: 'nodejs-24',
  python: 'python-3.14',
};

// The free plan's limit per request.
const MAX_TESTS = 32;

// Our table has four verdicts; the provider's other failures show as a runtime error, with the reason in the message.
const VERDICTS: Record<string, Verdict> = {
  accepted: 'accepted',
  wrong_answer: 'wrong_answer',
  time_limit_exceeded: 'time_limit_exceeded',
  runtime_error: 'runtime_error',
  compilation_error: 'runtime_error',
  memory_limit_exceeded: 'runtime_error',
  output_limit_exceeded: 'runtime_error',
};

// Only the fields we read. Parsing checks the provider's answer instead of trusting its shape.
// A test that ran comes back with what the program wrote to stdout (output) and stderr (error), each cut at
// 4,096 characters. Tests after the first failure come back as "skipped", with neither.
const runTestsResponseSchema = z.object({
  verdict: z.string(),
  passed: z.int(),
  total: z.int(),
  compile_error: z.string().nullable(),
  tests: z.array(
    z.object({
      verdict: z.string(),
      output: z.string().nullish(),
      error: z.string().nullish(),
    }),
  ),
});
export type RunTestsResponse = z.infer<typeof runTestsResponseSchema>;

@Injectable()
export class OnlineCompilerRunner implements CodeRunner {
  private readonly apiKey: string;

  constructor(config: ConfigService<Env, true>) {
    const apiKey = config.get('ONLINECOMPILER_API_KEY', { infer: true });
    if (!apiKey) {
      throw new Error('ONLINECOMPILER_API_KEY is not set.');
    }
    this.apiKey = apiKey;
  }

  async run(request: RunRequest): Promise<RunResult> {
    if (request.tests.length === 0 || request.tests.length > MAX_TESTS) {
      throw new RunnerRejectedError(
        `A run needs 1 to ${MAX_TESTS} tests, not ${request.tests.length}.`,
      );
    }

    const response = await fetch(RUN_TESTS_URL, {
      method: 'POST',
      headers: {
        Authorization: this.apiKey,
        'Content-Type': 'application/json',
        'Idempotency-Key': request.submissionId,
      },
      body: JSON.stringify({
        compiler: COMPILERS[request.language],
        code: buildProgram(
          request.language,
          request.code,
          request.functionName,
        ),
        // Visible to the provider, so a failing test comes back with its stderr. Users still never see the tests.
        tests: request.tests.map((test) => ({
          input: JSON.stringify(test.args),
          expected_output: JSON.stringify(test.expected),
        })),
      }),
      // The provider finishes within its 60 s budget; past 70 s something is wrong, so let BullMQ retry.
      signal: AbortSignal.timeout(70_000),
    });

    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      // Every limit that clears by itself sends Retry-After; only a used-up monthly allowance doesn't.
      if (retryAfter === null) {
        throw new RunnerRejectedError('The monthly test allowance is used up.');
      }
      throw new RunnerRateLimitedError((Number(retryAfter) || 60) * 1_000);
    }
    // A plain Error: BullMQ retries it with backoff.
    if (response.status >= 500) {
      throw new Error(`OnlineCompiler answered ${response.status}.`);
    }
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 500);
      throw new RunnerRejectedError(
        `OnlineCompiler refused the run (${response.status}): ${detail}`,
      );
    }

    return toRunResult(runTestsResponseSchema.parse(await response.json()));
  }
}

// Exported for its unit test.
export function toRunResult(body: RunTestsResponse): RunResult {
  const verdict = VERDICTS[body.verdict];
  // internal_error and incomplete are the provider's own trouble; a retry with the same key runs them again.
  if (!verdict) {
    throw new Error(`OnlineCompiler returned verdict '${body.verdict}'.`);
  }

  return {
    verdict,
    passedCount: body.passed,
    totalCount: body.total,
    errorMessage: errorMessageFor(body),
    failedTest: failedTestOf(body),
  };
}

// The driver prints the function's answer to stdout and moves the user's own prints to stderr, so a failing
// test's output is the wrong answer and its error is what the user printed. A crash's stderr already becomes
// errorMessage, so it isn't repeated here. A compilation error has no failing test: nothing ran.
function failedTestOf(body: RunTestsResponse): RunResult['failedTest'] {
  if (body.verdict === 'accepted' || body.verdict === 'compilation_error') {
    return null;
  }
  const index = body.tests.findIndex(
    (test) => test.verdict !== 'accepted' && test.verdict !== 'skipped',
  );
  if (index === -1) {
    return null;
  }
  const test = body.tests[index];
  return {
    position: index + 1,
    output: test.output ? test.output : null,
    printed:
      test.verdict === 'runtime_error' || !test.error ? null : test.error,
  };
}

// Only failures the user can act on get a message; a wrong answer says nothing, because the tests are hidden.
function errorMessageFor(body: RunTestsResponse): string | null {
  switch (body.verdict) {
    case 'compilation_error':
      return body.compile_error;
    case 'memory_limit_exceeded':
      return 'Memory limit exceeded.';
    case 'output_limit_exceeded':
      return 'Output limit exceeded.';
    case 'runtime_error':
      return (
        body.tests.find((test) => test.verdict === 'runtime_error')?.error ??
        null
      );
    default:
      return null;
  }
}
