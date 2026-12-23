import { type BankProblem, lines } from '../bank-problem.js';

export const containsDuplicate: BankProblem = {
  slug: 'contains-duplicate',
  title: 'Contains Duplicate',
  difficulty: 'easy',
  topic: 'arrays_hashing',
  functionName: 'containsDuplicate',
  params: [{ name: 'nums', type: 'int[]' }],
  returns: 'bool',
  statement: lines(
    'Given an integer array `nums`, return `true` if any value appears at least twice, and `false` if every element is distinct.',
  ),
  constraints: ['`1 <= nums.length <= 10^5`', '`-10^9 <= nums[i] <= 10^9`'],
  examples: [{ test: 0 }, { test: 1 }],
  tests: [
    { args: [[1, 2, 3, 1]], expected: true },
    { args: [[1, 2, 3, 4]], expected: false },
    { args: [[7]], expected: false },
    { args: [[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]], expected: true },
    { args: [[-1, 0, 1, -1]], expected: true },
    { args: [[1000000000, -1000000000]], expected: false },
    { args: [[5, 4, 3, 2, 1, 0, -1, -2, -3, 5]], expected: true },
    { args: [[2, 14, 18, 22, 22]], expected: true },
    { args: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]], expected: false },
  ],
  solutions: {
    javascript: lines(
      'function containsDuplicate(nums) {',
      '  return new Set(nums).size !== nums.length;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def containsDuplicate(self, nums: list[int]) -> bool:',
      '        seen = set()',
      '        for num in nums:',
      '            if num in seen:',
      '                return True',
      '            seen.add(num)',
      '        return False',
    ),
  },
};
