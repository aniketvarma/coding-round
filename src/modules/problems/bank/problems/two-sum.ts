import { type BankProblem, lines } from '../bank-problem.js';

export const twoSum: BankProblem = {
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
  statement: lines(
    'Given an array of integers `nums` and an integer `target`, return the indices of the two numbers that add up to `target`.',
    '',
    'Each input has exactly one solution, and you may not use the same element twice. Return the two indices in increasing order.',
  ),
  constraints: [
    '`2 <= nums.length <= 10^4`',
    '`-10^9 <= nums[i] <= 10^9`',
    '`-10^9 <= target <= 10^9`',
    'Exactly one pair of elements adds up to `target`.',
  ],
  examples: [
    {
      test: 0,
      explanation: 'Because `nums[0] + nums[1] == 9`, the answer is `[0,1]`.',
    },
    { test: 1 },
  ],
  tests: [
    { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
    { args: [[3, 2, 4], 6], expected: [1, 2] },
    { args: [[3, 3], 6], expected: [0, 1] },
    { args: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] },
    { args: [[0, 4, 3, 0], 0], expected: [0, 3] },
    { args: [[1, 5, 9, 13, 2], 15], expected: [3, 4] },
    { args: [[1000000000, 3, -999999997], 3], expected: [0, 2] },
    { args: [[5, 75, 25], 100], expected: [1, 2] },
    { args: [[-10, 7, 19, 15], 9], expected: [0, 2] },
  ],
  solutions: {
    javascript: lines(
      'function twoSum(nums, target) {',
      '  const seen = new Map();',
      '  for (let i = 0; i < nums.length; i++) {',
      '    const complement = target - nums[i];',
      '    if (seen.has(complement)) return [seen.get(complement), i];',
      '    seen.set(nums[i], i);',
      '  }',
      '  return [];',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def twoSum(self, nums: list[int], target: int) -> list[int]:',
      '        seen = {}',
      '        for i, num in enumerate(nums):',
      '            if target - num in seen:',
      '                return [seen[target - num], i]',
      '            seen[num] = i',
      '        return []',
    ),
  },
};
