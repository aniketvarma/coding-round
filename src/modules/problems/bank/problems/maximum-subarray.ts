import { type BankProblem, lines } from '../bank-problem.js';

export const maximumSubarray: BankProblem = {
  slug: 'maximum-subarray',
  title: 'Maximum Subarray',
  difficulty: 'medium',
  topic: 'greedy',
  functionName: 'maxSubArray',
  params: [{ name: 'nums', type: 'int[]' }],
  returns: 'int',
  statement: lines(
    'Given an integer array `nums`, find the non-empty run of consecutive elements with the largest sum, and return that sum.',
  ),
  constraints: ['`1 <= nums.length <= 10^5`', '`-10^4 <= nums[i] <= 10^4`'],
  examples: [
    { test: 0, explanation: 'The run `[4,-1,2,1]` adds up to 6.' },
    {
      test: 3,
      explanation:
        'Every element is negative, so the best run is the single largest element.',
    },
  ],
  tests: [
    { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
    { args: [[1]], expected: 1 },
    { args: [[5, 4, -1, 7, 8]], expected: 23 },
    { args: [[-3, -1, -2]], expected: -1 },
    { args: [[-5]], expected: -5 },
    { args: [[0, 0, 0]], expected: 0 },
    { args: [[2, -1, 2, -1, 2]], expected: 4 },
    { args: [[-1, 3, -1, 3, -10, 5]], expected: 5 },
    { args: [[10000, -10000, 10000]], expected: 10000 },
  ],
  solutions: {
    javascript: lines(
      'function maxSubArray(nums) {',
      '  let best = nums[0];',
      '  let current = 0;',
      '  for (const num of nums) {',
      '    current = Math.max(num, current + num);',
      '    best = Math.max(best, current);',
      '  }',
      '  return best;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def maxSubArray(self, nums: list[int]) -> int:',
      '        best = nums[0]',
      '        prefix = 0',
      '        lowest_prefix = 0',
      '        for num in nums:',
      '            prefix += num',
      '            best = max(best, prefix - lowest_prefix)',
      '            lowest_prefix = min(lowest_prefix, prefix)',
      '        return best',
    ),
  },
};
