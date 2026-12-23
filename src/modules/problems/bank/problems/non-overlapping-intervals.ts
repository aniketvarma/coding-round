import { type BankProblem, lines } from '../bank-problem.js';

export const nonOverlappingIntervals: BankProblem = {
  slug: 'non-overlapping-intervals',
  title: 'Non-overlapping Intervals',
  difficulty: 'medium',
  topic: 'intervals',
  functionName: 'eraseOverlapIntervals',
  params: [{ name: 'intervals', type: 'int[][]' }],
  returns: 'int',
  statement: lines(
    "Given an array of `intervals` where `intervals[i] = [start, end]`, return the smallest number of intervals you must remove so that the remaining ones don't overlap.",
    '',
    "Intervals that only touch at an endpoint, like `[1,2]` and `[2,3]`, don't overlap.",
  ),
  constraints: [
    '`1 <= intervals.length <= 10^5`',
    '`-5 * 10^4 <= start < end <= 5 * 10^4`',
  ],
  examples: [
    {
      test: 0,
      explanation: 'Remove `[1,3]`, and the rest only touch at their ends.',
    },
    { test: 1, explanation: 'Keep one copy of `[1,2]`.' },
  ],
  tests: [
    {
      args: [
        [
          [1, 2],
          [2, 3],
          [3, 4],
          [1, 3],
        ],
      ],
      expected: 1,
    },
    {
      args: [
        [
          [1, 2],
          [1, 2],
          [1, 2],
        ],
      ],
      expected: 2,
    },
    {
      args: [
        [
          [1, 2],
          [2, 3],
        ],
      ],
      expected: 0,
    },
    { args: [[[0, 5]]], expected: 0 },
    {
      args: [
        [
          [1, 100],
          [11, 22],
          [1, 11],
          [2, 12],
        ],
      ],
      expected: 2,
    },
    {
      args: [
        [
          [-3, -1],
          [-2, 0],
          [1, 2],
        ],
      ],
      expected: 1,
    },
    {
      args: [
        [
          [1, 10],
          [2, 3],
          [4, 5],
          [6, 7],
        ],
      ],
      expected: 1,
    },
    {
      args: [
        [
          [0, 2],
          [1, 3],
          [2, 4],
          [3, 5],
          [4, 6],
        ],
      ],
      expected: 2,
    },
  ],
  solutions: {
    javascript: lines(
      'function eraseOverlapIntervals(intervals) {',
      '  intervals.sort((a, b) => a[1] - b[1]);',
      '  let removed = 0;',
      '  let lastEnd = -Infinity;',
      '  for (const [start, end] of intervals) {',
      '    if (start >= lastEnd) lastEnd = end;',
      '    else removed++;',
      '  }',
      '  return removed;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def eraseOverlapIntervals(self, intervals: list[list[int]]) -> int:',
      '        intervals.sort()',
      '        removed = 0',
      '        previous_end = intervals[0][1]',
      '        for start, end in intervals[1:]:',
      '            if start < previous_end:',
      '                removed += 1',
      '                previous_end = min(previous_end, end)',
      '            else:',
      '                previous_end = end',
      '        return removed',
    ),
  },
};
