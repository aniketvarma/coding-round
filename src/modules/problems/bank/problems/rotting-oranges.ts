import { type BankProblem, lines } from '../bank-problem.js';

export const rottingOranges: BankProblem = {
  slug: 'rotting-oranges',
  title: 'Rotting Oranges',
  difficulty: 'medium',
  topic: 'graphs',
  functionName: 'orangesRotting',
  params: [{ name: 'grid', type: 'int[][]' }],
  returns: 'int',
  statement: lines(
    'Each cell of `grid` is `0` (empty), `1` (a fresh orange) or `2` (a rotten orange). Every minute, each fresh orange directly up, down, left or right of a rotten orange becomes rotten.',
    '',
    'Return the number of minutes until no fresh orange is left, or `-1` if some fresh orange can never rot. If there are no fresh oranges at the start, the answer is `0`.',
  ),
  constraints: [
    '`1 <= grid.length, grid[i].length <= 10`',
    'Every cell is `0`, `1` or `2`.',
  ],
  examples: [
    { test: 0 },
    {
      test: 1,
      explanation:
        'The orange in the bottom-left corner has no neighbour that could rot it.',
    },
  ],
  tests: [
    {
      args: [
        [
          [2, 1, 1],
          [1, 1, 0],
          [0, 1, 1],
        ],
      ],
      expected: 4,
    },
    {
      args: [
        [
          [2, 1, 1],
          [0, 1, 1],
          [1, 0, 1],
        ],
      ],
      expected: -1,
    },
    { args: [[[0, 2]]], expected: 0 },
    { args: [[[0]]], expected: 0 },
    { args: [[[1]]], expected: -1 },
    {
      args: [
        [
          [2, 2],
          [1, 1],
        ],
      ],
      expected: 1,
    },
    { args: [[[2, 1, 1, 1, 1, 1]]], expected: 5 },
    {
      args: [
        [
          [1, 1, 1],
          [1, 2, 1],
          [1, 1, 1],
        ],
      ],
      expected: 2,
    },
    { args: [[[2, 0, 1]]], expected: -1 },
    {
      args: [
        [
          [2, 1, 0, 2, 1],
          [1, 0, 1, 2, 1],
          [1, 0, 0, 2, 1],
        ],
      ],
      expected: 2,
    },
  ],
  solutions: {
    javascript: lines(
      'function orangesRotting(grid) {',
      '  const rows = grid.length;',
      '  const cols = grid[0].length;',
      '  let queue = [];',
      '  let fresh = 0;',
      '  for (let r = 0; r < rows; r++) {',
      '    for (let c = 0; c < cols; c++) {',
      '      if (grid[r][c] === 2) queue.push([r, c]);',
      '      else if (grid[r][c] === 1) fresh++;',
      '    }',
      '  }',
      '  let minutes = 0;',
      '  while (queue.length > 0 && fresh > 0) {',
      '    const next = [];',
      '    for (const [row, col] of queue) {',
      '      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {',
      '        const r = row + dr;',
      '        const c = col + dc;',
      '        if (r >= 0 && r < rows && c >= 0 && c < cols && grid[r][c] === 1) {',
      '          grid[r][c] = 2;',
      '          fresh--;',
      '          next.push([r, c]);',
      '        }',
      '      }',
      '    }',
      '    queue = next;',
      '    minutes++;',
      '  }',
      '  return fresh === 0 ? minutes : -1;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def orangesRotting(self, grid: list[list[int]]) -> int:',
      '        grid = [row[:] for row in grid]',
      '        rows, cols = len(grid), len(grid[0])',
      '        minutes = 0',
      '        while True:',
      '            turning = [',
      '                (r, c)',
      '                for r in range(rows)',
      '                for c in range(cols)',
      '                if grid[r][c] == 1',
      '                and any(',
      '                    0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 2',
      '                    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1))',
      '                )',
      '            ]',
      '            if not turning:',
      '                break',
      '            for r, c in turning:',
      '                grid[r][c] = 2',
      '            minutes += 1',
      '        if any(cell == 1 for row in grid for cell in row):',
      '            return -1',
      '        return minutes',
    ),
  },
};
