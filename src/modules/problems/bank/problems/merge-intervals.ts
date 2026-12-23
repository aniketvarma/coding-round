import { type BankProblem, lines } from '../bank-problem.js';

export const mergeIntervals: BankProblem = {
  slug: 'merge-intervals',
  title: 'Merge Intervals',
  difficulty: 'medium',
  topic: 'intervals',
  functionName: 'merge',
  params: [{ name: 'intervals', type: 'int[][]' }],
  returns: 'int[][]',
  statement: lines(
    'Given an array of `intervals` where `intervals[i] = [start, end]`, merge every group of overlapping intervals, and return the result sorted by start.',
    '',
    'Two intervals overlap when they share at least one point, so `[1,4]` and `[4,5]` merge into `[1,5]`.',
  ),
  constraints: [
    '`1 <= intervals.length <= 10^4`',
    '`0 <= start <= end <= 10^4`',
  ],
  examples: [
    {
      test: 0,
      explanation: '`[1,3]` and `[2,6]` overlap, so they become `[1,6]`.',
    },
    { test: 1, explanation: '`[1,4]` and `[4,5]` share the point 4.' },
  ],
  tests: [
    {
      args: [
        [
          [1, 3],
          [2, 6],
          [8, 10],
          [15, 18],
        ],
      ],
      expected: [
        [1, 6],
        [8, 10],
        [15, 18],
      ],
    },
    {
      args: [
        [
          [1, 4],
          [4, 5],
        ],
      ],
      expected: [[1, 5]],
    },
    { args: [[[1, 4]]], expected: [[1, 4]] },
    {
      args: [
        [
          [5, 6],
          [1, 2],
        ],
      ],
      expected: [
        [1, 2],
        [5, 6],
      ],
    },
    {
      args: [
        [
          [1, 10],
          [2, 3],
          [4, 5],
        ],
      ],
      expected: [[1, 10]],
    },
    {
      args: [
        [
          [2, 3],
          [4, 5],
          [6, 7],
          [8, 9],
          [1, 10],
        ],
      ],
      expected: [[1, 10]],
    },
    {
      args: [
        [
          [1, 4],
          [0, 0],
        ],
      ],
      expected: [
        [0, 0],
        [1, 4],
      ],
    },
    {
      args: [
        [
          [0, 0],
          [0, 0],
        ],
      ],
      expected: [[0, 0]],
    },
    {
      args: [
        [
          [3, 5],
          [1, 2],
          [2, 3],
        ],
      ],
      expected: [[1, 5]],
    },
  ],
  solutions: {
    javascript: lines(
      'function merge(intervals) {',
      '  intervals.sort((a, b) => a[0] - b[0]);',
      '  const merged = [];',
      '  for (const [start, end] of intervals) {',
      '    const last = merged[merged.length - 1];',
      '    if (last && start <= last[1]) last[1] = Math.max(last[1], end);',
      '    else merged.push([start, end]);',
      '  }',
      '  return merged;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def merge(self, intervals: list[list[int]]) -> list[list[int]]:',
      '        events = []',
      '        for start, end in intervals:',
      '            events.append((start, 0))',
      '            events.append((end, 1))',
      '        events.sort()',
      '        merged = []',
      '        open_count = 0',
      '        for point, kind in events:',
      '            if kind == 0:',
      '                if open_count == 0:',
      '                    current_start = point',
      '                open_count += 1',
      '            else:',
      '                open_count -= 1',
      '                if open_count == 0:',
      '                    merged.append([current_start, point])',
      '        return merged',
    ),
  },
};
