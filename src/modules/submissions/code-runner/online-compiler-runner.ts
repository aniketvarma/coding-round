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
const runTestsResponseSchema = z.object({
  verdict: z.string(),
  passed: z.int(),
  total: z.int(),
  compile_error: z.string().nullable(),
  tests: z.array(
    z.object({ verdict: z.string(), error: z.string().optional() }),
  ),
});
type RunTestsResponse = z.infer<typeof runTestsResponseSchema>;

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

function toRunResult(body: RunTestsResponse): RunResult {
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
