import type { JudgeSpec, Language } from '../../problems/index.js';
import type { Verdict } from '../submissions.dto.js';

// Interfaces vanish at runtime, so Nest needs a real value as the injection key, like DATABASE.
export const CODE_RUNNER = Symbol('CODE_RUNNER');

export type RunRequest = {
  // Also the provider's Idempotency-Key, so a retried job never runs, or counts, the same tests twice.
  submissionId: string;
  language: Language;
  code: string;
  functionName: JudgeSpec['functionName'];
  tests: JudgeSpec['tests'];
};

export type RunResult = {
  verdict: Verdict;
  passedCount: number;
  totalCount: number;
  errorMessage: string | null;
  // The first test that didn't pass, or null if all passed or none ran (the code didn't compile).
  failedTest: {
    // 1-based, in the order the tests were sent.
    position: number;
    // What the function returned, as the driver printed it; null if it crashed or timed out first.
    output: string | null;
    // What the user's own code printed during that test, which the driver sends to stderr.
    printed: string | null;
  } | null;
};

// All the worker knows about running code, so the provider can change without touching the worker.
export interface CodeRunner {
  run(request: RunRequest): Promise<RunResult>;
}
// The provider is over a limit that clears by itself; run again after retryAfterMs without using up a retry.
export class RunnerRateLimitedError extends Error {
  constructor(readonly retryAfterMs: number) {
    super(`Rate limited; retry in ${retryAfterMs} ms`);
  }
}

// Retrying can't help (bad request, bad key, quota used up), so the submission fails now.
export class RunnerRejectedError extends Error {}
