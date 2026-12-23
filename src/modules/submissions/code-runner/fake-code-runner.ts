import { setTimeout as sleep } from 'node:timers/promises';
import { Injectable } from '@nestjs/common';
import type { CodeRunner, RunRequest, RunResult } from './code-runner.js';

// Used when CODE_RUNNER=fake, as in tests and CI: no network call, no API key, and every submission is accepted.
@Injectable()
export class FakeCodeRunner implements CodeRunner {
  async run(request: RunRequest): Promise<RunResult> {
    // About as long as a real run, so polling can see queued → running → completed.
    await sleep(1_000);
    return {
      verdict: 'accepted',
      passedCount: request.tests.length,
      totalCount: request.tests.length,
      errorMessage: null,
      failedTest: null,
    };
  }
}
