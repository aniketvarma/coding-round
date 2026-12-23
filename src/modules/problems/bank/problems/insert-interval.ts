import { type BankProblem, lines } from '../bank-problem.js';

export const insertInterval: BankProblem = {
  slug: 'insert-interval',
  title: 'Insert Interval',
  difficulty: 'medium',
  topic: 'intervals',
  functionName: 'insert',
  params: [
    { name: 'intervals', type: 'int[][]' },
    { name: 'newInterval', type: 'int[]' },
  ],
  returns: 'int[][]',
  statement: lines(
    '`intervals` is a list of non-overlapping intervals `[start, end]`, sorted by start. Insert `newInterval` into it, merging it with every interval it overlaps (sharing an endpoint counts as overlapping).',
    '',
    'Return the result, still sorted by start and without overlaps.',
  ),
  constraints: [
    '`0 <= intervals.length <= 10^4`',
    '`0 <= start <= end <= 10^5`',
    '`intervals` is sorted by start and has no overlapping intervals.',
  ],
  examples: [
    { test: 0 },
    {
      test: 1,
      explanation:
        '`[4,8]` overlaps `[3,5]`, `[6,7]` and `[8,10]`, which all merge into `[3,10]`.',
    },
  ],
  tests: [
    {
      args: [
        [
          [1, 3],
          [6, 9],
        ],
        [2, 5],
      ],
      expected: [
        [1, 5],
        [6, 9],
      ],
    },
    {
      args: [
        [
          [1, 2],
          [3, 5],
          [6, 7],
          [8, 10],
          [12, 16],
        ],
        [4, 8],
      ],
      expected: [
        [1, 2],
        [3, 10],
        [12, 16],
      ],
    },
    { args: [[], [5, 7]], expected: [[5, 7]] },
    { args: [[[1, 5]], [2, 3]], expected: [[1, 5]] },
    {
      args: [[[1, 5]], [6, 8]],
      expected: [
        [1, 5],
        [6, 8],
      ],
    },
    {
      args: [[[3, 5]], [1, 2]],
      expected: [
        [1, 2],
        [3, 5],
      ],
    },
    { args: [[[1, 5]], [5, 7]], expected: [[1, 7]] },
    {
      args: [
        [
          [1, 2],
          [5, 6],
        ],
        [3, 4],
      ],
      expected: [
        [1, 2],
        [3, 4],
        [5, 6],
      ],
    },
    {
      args: [
        [
          [2, 3],
          [5, 7],
        ],
        [0, 10],
      ],
      expected: [[0, 10]],
    },
  ],
  solutions: {
    javascript: lines(
      'function insert(intervals, newInterval) {',
      '  const result = [];',
      '  let [start, end] = newInterval;',
      '  let i = 0;',
      '  while (i < intervals.length && intervals[i][1] < start) result.push(intervals[i++]);',
      '  while (i < intervals.length && intervals[i][0] <= end) {',
      '    start = Math.min(start, intervals[i][0]);',
      '    end = Math.max(end, intervals[i][1]);',
      '    i++;',
      '  }',
      '  result.push([start, end]);',
      '  while (i < intervals.length) result.push(intervals[i++]);',
      '  return result;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def insert(self, intervals: list[list[int]], newInterval: list[int]) -> list[list[int]]:',
      '        everything = sorted(intervals + [newInterval])',
      '        merged = []',
      '        for start, end in everything:',
      '            if merged and start <= merged[-1][1]:',
      '                merged[-1][1] = max(merged[-1][1], end)',
      '            else:',
      '                merged.append([start, end])',
      '        return merged',
    ),
  },
};
