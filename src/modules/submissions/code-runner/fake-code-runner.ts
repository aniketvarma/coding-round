import { setTimeout as sleep } from 'node:timers/promises';
import { Injectable } from '@nestjs/common';
import type { CodeRunner, RunResult } from './code-runner.js';

// Stands in for OnlineCompiler until problems have test cases: the pipeline runs with no network call and no API key.
@Injectable()
export class FakeCodeRunner implements CodeRunner {
  async run(): Promise<RunResult> {
    // About as long as a real run, so polling can see queued → running → completed.
    await sleep(1_000);
    return {
      verdict: 'accepted',
      passedCount: 3,
      totalCount: 3,
      errorMessage: null,
    };
  }
}
