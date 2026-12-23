import { type BankProblem, lines } from '../bank-problem.js';

export const uniquePaths: BankProblem = {
  slug: 'unique-paths',
  title: 'Unique Paths',
  difficulty: 'medium',
  topic: 'dp_2d',
  functionName: 'uniquePaths',
  params: [
    { name: 'm', type: 'int' },
    { name: 'n', type: 'int' },
  ],
  returns: 'int',
  statement: lines(
    'A robot starts in the top-left cell of a grid with `m` rows and `n` columns, and wants to reach the bottom-right cell. It can only move one cell right or one cell down at a time.',
    '',
    'Return how many different paths it can take.',
  ),
  constraints: ['`1 <= m, n <= 100`', 'The answer is at most `2 * 10^9`.'],
  examples: [
    { test: 0 },
    {
      test: 1,
      explanation:
        'Right, down, down; down, right, down; or down, down, right.',
    },
  ],
  tests: [
    { args: [3, 7], expected: 28 },
    { args: [3, 2], expected: 3 },
    { args: [1, 1], expected: 1 },
    { args: [1, 10], expected: 1 },
    { args: [10, 1], expected: 1 },
    { args: [2, 2], expected: 2 },
    { args: [7, 3], expected: 28 },
    { args: [10, 10], expected: 48620 },
    { args: [16, 16], expected: 155117520 },
    { args: [23, 12], expected: 193536720 },
  ],
  solutions: {
    javascript: lines(
      'function uniquePaths(m, n) {',
      '  const row = new Array(n).fill(1);',
      '  for (let r = 1; r < m; r++) {',
      '    for (let c = 1; c < n; c++) row[c] += row[c - 1];',
      '  }',
      '  return row[n - 1];',
      '}',
    ),
    python: lines(
      'import math',
      '',
      '',
      'class Solution:',
      '    def uniquePaths(self, m: int, n: int) -> int:',
      '        return math.comb(m + n - 2, m - 1)',
    ),
  },
};
