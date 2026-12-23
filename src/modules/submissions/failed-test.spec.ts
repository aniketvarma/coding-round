import type { JudgeSpec } from '../problems/index.js';
import { snapshotFailedTest } from './failed-test.js';

const spec: JudgeSpec = {
  functionName: 'twoSum',
  paramNames: ['nums', 'target'],
  tests: [
    { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
    { args: [[3, 2, 4], 6], expected: [1, 2] },
  ],
};

describe('snapshotFailedTest', () => {
  it("labels the failing test's arguments with the parameter names and copies its expected answer", () => {
    expect(
      snapshotFailedTest(spec, { position: 2, output: '[2,1]', printed: null }),
    ).toEqual({
      position: 2,
      input: [
        { name: 'nums', value: [3, 2, 4] },
        { name: 'target', value: 6 },
      ],
      expected: [1, 2],
      output: '[2,1]',
      printed: null,
    });
  });

  it('falls back to numbered names for a problem without parameter names', () => {
    const snapshot = snapshotFailedTest(
      { ...spec, paramNames: [] },
      { position: 1, output: null, printed: null },
    );

    expect(snapshot?.input.map((argument) => argument.name)).toEqual([
      'argument 1',
      'argument 2',
    ]);
  });

  it('is null when nothing failed, or when the position names no test', () => {
    expect(snapshotFailedTest(spec, null)).toBeNull();
    expect(
      snapshotFailedTest(spec, { position: 9, output: null, printed: null }),
    ).toBeNull();
  });
});
