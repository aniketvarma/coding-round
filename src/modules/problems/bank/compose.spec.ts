import type { BankProblem } from './bank-problem.js';
import { describeProblem, starterCode } from './compose.js';

const problem: BankProblem = {
  slug: 'two-sum',
  title: 'Two Sum',
  difficulty: 'easy',
  topic: 'arrays_hashing',
  functionName: 'twoSum',
  params: [
    { name: 'nums', type: 'int[]' },
    { name: 'target', type: 'int' },
  ],
  returns: 'int[]',
  statement: 'Find the two numbers that add up to `target`.',
  constraints: ['`2 <= nums.length`', 'Exactly one answer exists.'],
  examples: [{ test: 1, explanation: 'Because 3 + 3 = 6.' }],
  tests: [
    { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
    { args: [[3, 3], 6], expected: [0, 1] },
  ],
  solutions: { javascript: '', python: '' },
};

describe('starterCode', () => {
  it('documents each parameter for JavaScript and names the function the judge calls', () => {
    expect(starterCode(problem, 'javascript')).toBe(
      [
        '/**',
        ' * @param {number[]} nums',
        ' * @param {number} target',
        ' * @return {number[]}',
        ' */',
        'function twoSum(nums, target) {',
        '',
        '}',
      ].join('\n'),
    );
  });

  it('writes a Solution method with type hints for Python', () => {
    expect(starterCode(problem, 'python')).toBe(
      [
        'class Solution:',
        '    def twoSum(self, nums: list[int], target: int) -> list[int]:',
        '        pass',
      ].join('\n'),
    );
  });
});

describe('describeProblem', () => {
  it('follows the statement with examples built from the named tests, then the constraints', () => {
    expect(describeProblem(problem)).toBe(
      [
        'Find the two numbers that add up to `target`.',
        '**Example 1**',
        '    Input: nums = [3,3], target = 6\n    Output: [0,1]',
        'Because 3 + 3 = 6.',
        '**Constraints**',
        '- `2 <= nums.length`\n- Exactly one answer exists.',
      ].join('\n\n'),
    );
  });

  it('refuses an example that points at a test that does not exist', () => {
    expect(() =>
      describeProblem({ ...problem, examples: [{ test: 5 }] }),
    ).toThrow("example 1 shows test 5, which doesn't exist");
  });
});
