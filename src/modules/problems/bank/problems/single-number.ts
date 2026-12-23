import { type BankProblem, lines } from '../bank-problem.js';

export const singleNumber: BankProblem = {
  slug: 'single-number',
  title: 'Single Number',
  difficulty: 'easy',
  topic: 'math_bits',
  functionName: 'singleNumber',
  params: [{ name: 'nums', type: 'int[]' }],
  returns: 'int',
  statement: lines(
    'In the integer array `nums`, every value appears exactly twice except one, which appears once. Return that value.',
    '',
    'Aim for O(n) time and O(1) extra space.',
  ),
  constraints: [
    '`1 <= nums.length <= 3 * 10^4`',
    '`-3 * 10^4 <= nums[i] <= 3 * 10^4`',
    'Exactly one value appears once, and every other value appears twice.',
  ],
  examples: [{ test: 0 }, { test: 1 }],
  tests: [
    { args: [[2, 2, 1]], expected: 1 },
    { args: [[4, 1, 2, 1, 2]], expected: 4 },
    { args: [[1]], expected: 1 },
    { args: [[-1, -1, -2]], expected: -2 },
    { args: [[0, 7, 7]], expected: 0 },
    { args: [[30000, -30000, 30000]], expected: -30000 },
    { args: [[5, 3, 5, 4, 3]], expected: 4 },
    { args: [[9, 8, 7, 8, 9]], expected: 7 },
  ],
  solutions: {
    javascript: lines(
      'function singleNumber(nums) {',
      '  let result = 0;',
      '  for (const num of nums) result ^= num;',
      '  return result;',
      '}',
    ),
    python: lines(
      'from collections import Counter',
      '',
      '',
      'class Solution:',
      '    def singleNumber(self, nums: list[int]) -> int:',
      '        return next(num for num, count in Counter(nums).items() if count == 1)',
    ),
  },
};
