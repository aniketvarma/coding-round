import type { FailedTest, Submission, SubmissionStatus } from '../api/types';

// The colour a result is shown in: pass green, fail red, slow amber, or plain.
export type Tone = 'pass' | 'fail' | 'slow' | 'neutral';

export type ResultSummary = {
  title: string;
  detail: string;
  tone: Tone;
};

// Finished either way: judged, or given up on after its retries.
export function isFinished(status: SubmissionStatus): boolean {
  return status === 'completed' || status === 'failed';
}

// Only for a finished submission; a queued or running one has no result yet.
export function summarize(submission: Submission): ResultSummary {
  if (submission.status === 'failed') {
    return {
      title: "Couldn't judge",
      detail: "The judge couldn't run this submission. Submit it again.",
      tone: 'neutral',
    };
  }

  const { failedTest, totalCount } = submission;
  const failedAt =
    failedTest !== null && totalCount !== null
      ? `Test ${failedTest.position} of ${totalCount} failed.`
      : '';

  switch (submission.verdict) {
    case 'accepted':
      return {
        title: 'Accepted',
        detail:
          totalCount === null
            ? 'Every test passed.'
            : totalCount === 1
              ? 'The test passed.'
              : `All ${totalCount} tests passed.`,
        tone: 'pass',
      };
    case 'wrong_answer':
      return {
        title: 'Wrong answer',
        detail: failedAt || 'Your code returned a different answer.',
        tone: 'fail',
      };
    case 'runtime_error':
      return {
        title: 'Runtime error',
        // No failing test means no test ran: the code didn't compile, or crashed while loading.
        detail: failedAt || "Your code couldn't run, so no test started.",
        tone: 'fail',
      };
    case 'time_limit_exceeded':
      return {
        title: 'Time limit exceeded',
        detail: failedAt
          ? `${failedAt} It ran longer than the time limit.`
          : 'A test ran longer than the time limit.',
        tone: 'slow',
      };
    default:
      return { title: 'Judging', detail: '', tone: 'neutral' };
  }
}

export type TestDot = 'passed' | 'failed' | 'not-run';

// One dot per test. The judge stops at the first failure, so the tests after it never ran.
export function testDots(submission: Submission, limit: number): TestDot[] {
  const total = Math.min(submission.totalCount ?? 0, limit);
  const passed = submission.passedCount ?? 0;
  const failedIndex =
    submission.failedTest === null ? -1 : submission.failedTest.position - 1;
  return Array.from({ length: total }, (_, index) =>
    index === failedIndex ? 'failed' : index < passed ? 'passed' : 'not-run',
  );
}

// `nums = [3,2,4], target = 6`, the way the statement's examples show input.
export function formatInput(input: FailedTest['input']): string {
  return input
    .map((argument) => `${argument.name} = ${JSON.stringify(argument.value)}`)
    .join(', ');
}
