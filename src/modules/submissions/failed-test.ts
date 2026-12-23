import type { JudgeSpec } from '../problems/index.js';
import type { RunResult } from './code-runner/code-runner.js';
import type { FailedTest } from './submissions.dto.js';

// The runner reports only which test failed; the spec the worker sent it knows that test's arguments and answer.
// Together they make the copy stored on the submission.
export function snapshotFailedTest(
  spec: JudgeSpec,
  failed: RunResult['failedTest'],
): FailedTest | null {
  if (failed === null) {
    return null;
  }
  const test = spec.tests[failed.position - 1];
  if (test === undefined) {
    return null;
  }
  const args: unknown[] = Array.isArray(test.args) ? test.args : [];
  return {
    position: failed.position,
    input: args.map((value, index) => ({
      name: spec.paramNames[index] ?? `argument ${index + 1}`,
      value,
    })),
    expected: test.expected,
    output: failed.output,
    printed: failed.printed,
  };
}
