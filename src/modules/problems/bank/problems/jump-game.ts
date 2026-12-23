import { type BankProblem, lines } from '../bank-problem.js';

export const jumpGame: BankProblem = {
  slug: 'jump-game',
  title: 'Jump Game',
  difficulty: 'medium',
  topic: 'greedy',
  functionName: 'canJump',
  params: [{ name: 'nums', type: 'int[]' }],
  returns: 'bool',
  statement: lines(
    "You start at index `0` of the array `nums`. From index `i` you may jump forward by any number of steps from 1 up to `nums[i]`; a `0` means you can't move on from there.",
    '',
    'Return `true` if you can reach the last index, and `false` otherwise.',
  ),
  constraints: ['`1 <= nums.length <= 10^4`', '`0 <= nums[i] <= 10^5`'],
  examples: [
    {
      test: 0,
      explanation: 'Jump 1 step to index 1, then 3 steps to the last index.',
    },
    { test: 1, explanation: 'Every route lands on index 3, whose value is 0.' },
  ],
  tests: [
    { args: [[2, 3, 1, 1, 4]], expected: true },
    { args: [[3, 2, 1, 0, 4]], expected: false },
    { args: [[0]], expected: true },
    { args: [[0, 1]], expected: false },
    { args: [[1, 0]], expected: true },
    { args: [[2, 0, 0]], expected: true },
    { args: [[1, 1, 0, 1]], expected: false },
    { args: [[5, 0, 0, 0, 0, 0]], expected: true },
    { args: [[1, 2, 0, 0, 3]], expected: false },
  ],
  solutions: {
    javascript: lines(
      'function canJump(nums) {',
      '  let farthest = 0;',
      '  for (let i = 0; i < nums.length; i++) {',
      '    if (i > farthest) return false;',
      '    farthest = Math.max(farthest, i + nums[i]);',
      '  }',
      '  return true;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def canJump(self, nums: list[int]) -> bool:',
      '        goal = len(nums) - 1',
      '        for i in range(len(nums) - 2, -1, -1):',
      '            if i + nums[i] >= goal:',
      '                goal = i',
      '        return goal == 0',
    ),
  },
};
