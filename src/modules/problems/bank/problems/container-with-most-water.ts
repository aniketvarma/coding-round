import { type BankProblem, lines } from '../bank-problem.js';

export const containerWithMostWater: BankProblem = {
  slug: 'container-with-most-water',
  title: 'Container With Most Water',
  difficulty: 'medium',
  topic: 'two_pointers',
  functionName: 'maxArea',
  params: [{ name: 'height', type: 'int[]' }],
  returns: 'int',
  statement: lines(
    'You are given `n` vertical lines, where line `i` stands at position `i` and is `height[i]` tall. Any two lines and the ground form a container. It can only hold water up to its shorter line, so the amount it holds is the distance between the two lines times the shorter height.',
    '',
    'Return the most water a single container can hold.',
  ),
  constraints: ['`2 <= height.length <= 10^5`', '`0 <= height[i] <= 10^4`'],
  examples: [
    {
      test: 0,
      explanation:
        'The lines at positions 1 and 8 are 7 apart, and the shorter one is 7 tall: 7 × 7 = 49.',
    },
    { test: 1 },
  ],
  tests: [
    { args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49 },
    { args: [[1, 1]], expected: 1 },
    { args: [[4, 3, 2, 1, 4]], expected: 16 },
    { args: [[1, 2, 1]], expected: 2 },
    { args: [[0, 0]], expected: 0 },
    { args: [[2, 3, 4, 5, 18, 17, 6]], expected: 17 },
    { args: [[10, 9, 8, 7, 6, 5, 4, 3, 2, 1]], expected: 25 },
    { args: [[1, 10000, 10000, 1]], expected: 10000 },
    { args: [[5, 5, 5, 5, 5]], expected: 20 },
  ],
  solutions: {
    javascript: lines(
      'function maxArea(height) {',
      '  let left = 0;',
      '  let right = height.length - 1;',
      '  let best = 0;',
      '  while (left < right) {',
      '    best = Math.max(best, (right - left) * Math.min(height[left], height[right]));',
      '    if (height[left] < height[right]) left++;',
      '    else right--;',
      '  }',
      '  return best;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def maxArea(self, height: list[int]) -> int:',
      '        left, right = 0, len(height) - 1',
      '        best = 0',
      '        while left < right:',
      '            best = max(best, (right - left) * min(height[left], height[right]))',
      '            if height[left] < height[right]:',
      '                left += 1',
      '            else:',
      '                right -= 1',
      '        return best',
    ),
  },
};
