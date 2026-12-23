import { type BankProblem, lines } from '../bank-problem.js';

export const missingNumber: BankProblem = {
  slug: 'missing-number',
  title: 'Missing Number',
  difficulty: 'easy',
  topic: 'math_bits',
  functionName: 'missingNumber',
  params: [{ name: 'nums', type: 'int[]' }],
  returns: 'int',
  statement: lines(
    '`nums` holds `n` distinct numbers taken from the range `0` to `n`, so exactly one number in that range is missing. Return it.',
  ),
  constraints: [
    '`1 <= nums.length <= 10^4`',
    '`0 <= nums[i] <= nums.length`',
    'The values in `nums` are distinct.',
  ],
  examples: [
    {
      test: 0,
      explanation:
        '`n` is 3, so the range is 0 to 3, and 2 is the number missing from `nums`.',
    },
    { test: 1, explanation: '`n` is 2, so the range is 0 to 2.' },
  ],
  tests: [
    { args: [[3, 0, 1]], expected: 2 },
    { args: [[0, 1]], expected: 2 },
    { args: [[9, 6, 4, 2, 3, 5, 7, 0, 1]], expected: 8 },
    { args: [[0]], expected: 1 },
    { args: [[1]], expected: 0 },
    { args: [[1, 2]], expected: 0 },
    { args: [[2, 0]], expected: 1 },
    { args: [[5, 4, 3, 2, 1]], expected: 0 },
  ],
  solutions: {
    javascript: lines(
      'function missingNumber(nums) {',
      '  const n = nums.length;',
      '  let total = (n * (n + 1)) / 2;',
      '  for (const num of nums) total -= num;',
      '  return total;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def missingNumber(self, nums: list[int]) -> int:',
      '        result = len(nums)',
      '        for i, num in enumerate(nums):',
      '            result ^= i ^ num',
      '        return result',
    ),
  },
};
