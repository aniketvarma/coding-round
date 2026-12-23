import { describe, expect, it } from 'vitest';
import type { FailedTest, Submission } from '../api/types';
import { formatInput, isFinished, summarize, testDots } from './verdict';

const failedTest: FailedTest = {
  position: 2,
  input: [
    { name: 'nums', value: [3, 2, 4] },
    { name: 'target', value: 6 },
  ],
  expected: [1, 2],
  output: '[2,1]',
  printed: null,
};

function judged(fields: Partial<Submission>): Submission {
  return {
    id: 'id',
    status: 'completed',
    verdict: 'accepted',
    passedCount: 5,
    totalCount: 5,
    errorMessage: null,
    failedTest: null,
    ...fields,
  };
}

describe('isFinished', () => {
  it('is true once judged or given up on, and false while queued or running', () => {
    expect(isFinished('completed')).toBe(true);
    expect(isFinished('failed')).toBe(true);
    expect(isFinished('queued')).toBe(false);
    expect(isFinished('running')).toBe(false);
  });
});

describe('summarize', () => {
  it('counts every test for an accepted solution', () => {
    expect(summarize(judged({}))).toEqual({
      title: 'Accepted',
      detail: 'All 5 tests passed.',
      tone: 'pass',
    });
  });

  it('names the failing test of a wrong answer', () => {
    expect(
      summarize(
        judged({ verdict: 'wrong_answer', passedCount: 1, failedTest }),
      ),
    ).toEqual({
      title: 'Wrong answer',
      detail: 'Test 2 of 5 failed.',
      tone: 'fail',
    });
  });

  it('says no test started when the code never ran', () => {
    expect(
      summarize(judged({ verdict: 'runtime_error', passedCount: 0 })).detail,
    ).toBe("Your code couldn't run, so no test started.");
  });

  it('adds the reason to a time limit failure', () => {
    expect(
      summarize(
        judged({ verdict: 'time_limit_exceeded', passedCount: 1, failedTest }),
      ),
    ).toMatchObject({
      detail: 'Test 2 of 5 failed. It ran longer than the time limit.',
      tone: 'slow',
    });
  });

  it('asks for another try when the judge gave up', () => {
    expect(
      summarize(judged({ status: 'failed', verdict: null })),
    ).toMatchObject({ title: "Couldn't judge", tone: 'neutral' });
  });
});

describe('testDots', () => {
  it('marks the tests before the failure passed and the ones after it not run', () => {
    expect(
      testDots(
        judged({ verdict: 'wrong_answer', passedCount: 1, failedTest }),
        40,
      ),
    ).toEqual(['passed', 'failed', 'not-run', 'not-run', 'not-run']);
  });

  it('marks every test passed for an accepted solution, up to the limit', () => {
    expect(testDots(judged({}), 3)).toEqual(['passed', 'passed', 'passed']);
  });
});

describe('formatInput', () => {
  it('writes each argument as name = JSON', () => {
    expect(formatInput(failedTest.input)).toBe('nums = [3,2,4], target = 6');
  });
});
