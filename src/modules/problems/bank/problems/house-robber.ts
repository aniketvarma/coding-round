import { type BankProblem, lines } from '../bank-problem.js';

export const houseRobber: BankProblem = {
  slug: 'house-robber',
  title: 'House Robber',
  difficulty: 'medium',
  topic: 'dp_1d',
  functionName: 'rob',
  params: [{ name: 'nums', type: 'int[]' }],
  returns: 'int',
  statement: lines(
    'Houses stand in a row, and `nums[i]` is the money inside house `i`. You may rob any set of houses, except that you can never rob two neighbouring houses, because they share an alarm.',
    '',
    'Return the most money you can take.',
  ),
  constraints: ['`1 <= nums.length <= 100`', '`0 <= nums[i] <= 400`'],
  examples: [
    { test: 0, explanation: 'Rob the first and third houses: 1 + 3 = 4.' },
    {
      test: 1,
      explanation: 'Rob the first, third and fifth houses: 2 + 9 + 1 = 12.',
    },
  ],
  tests: [
    { args: [[1, 2, 3, 1]], expected: 4 },
    { args: [[2, 7, 9, 3, 1]], expected: 12 },
    { args: [[5]], expected: 5 },
    { args: [[2, 1]], expected: 2 },
    { args: [[1, 2]], expected: 2 },
    { args: [[0, 0, 0]], expected: 0 },
    { args: [[2, 1, 1, 2]], expected: 4 },
    { args: [[400, 1, 1, 400]], expected: 800 },
    { args: [[1, 3, 1, 3, 100]], expected: 103 },
  ],
  solutions: {
    javascript: lines(
      'function rob(nums) {',
      '  let skip = 0;',
      '  let take = 0;',
      '  for (const money of nums) {',
      '    [skip, take] = [Math.max(skip, take), skip + money];',
      '  }',
      '  return Math.max(skip, take);',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def rob(self, nums: list[int]) -> int:',
      '        best = [0] * (len(nums) + 1)',
      '        best[1] = nums[0]',
      '        for i in range(2, len(nums) + 1):',
      '            best[i] = max(best[i - 1], best[i - 2] + nums[i - 1])',
      '        return best[len(nums)]',
    ),
  },
};
