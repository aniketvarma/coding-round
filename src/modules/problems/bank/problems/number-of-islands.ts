import { type BankProblem, lines } from '../bank-problem.js';

export const numberOfIslands: BankProblem = {
  slug: 'number-of-islands',
  title: 'Number of Islands',
  difficulty: 'medium',
  topic: 'graphs',
  functionName: 'numIslands',
  params: [{ name: 'grid', type: 'string[][]' }],
  returns: 'int',
  statement: lines(
    '`grid` is a map where `"1"` is land and `"0"` is water. An island is a group of land cells joined up, down, left or right. Everything outside the grid is water.',
    '',
    'Return the number of islands.',
  ),
  constraints: [
    '`1 <= grid.length, grid[i].length <= 300`',
    'Every cell is `"0"` or `"1"`.',
  ],
  examples: [{ test: 0 }, { test: 1 }],
  tests: [
    {
      args: [
        [
          ['1', '1', '1', '1', '0'],
          ['1', '1', '0', '1', '0'],
          ['1', '1', '0', '0', '0'],
          ['0', '0', '0', '0', '0'],
        ],
      ],
      expected: 1,
    },
    {
      args: [
        [
          ['1', '1', '0', '0', '0'],
          ['1', '1', '0', '0', '0'],
          ['0', '0', '1', '0', '0'],
          ['0', '0', '0', '1', '1'],
        ],
      ],
      expected: 3,
    },
    { args: [[['0']]], expected: 0 },
    { args: [[['1']]], expected: 1 },
    { args: [[['1', '0', '1', '0', '1']]], expected: 3 },
    {
      args: [
        [
          ['1', '0'],
          ['0', '1'],
        ],
      ],
      expected: 2,
    },
    {
      args: [
        [
          ['1', '1', '1'],
          ['0', '1', '0'],
          ['1', '1', '1'],
        ],
      ],
      expected: 1,
    },
    {
      args: [
        [
          ['1', '0', '1'],
          ['0', '0', '0'],
          ['1', '0', '1'],
        ],
      ],
      expected: 4,
    },
    {
      args: [
        [
          ['0', '0'],
          ['0', '0'],
        ],
      ],
      expected: 0,
    },
  ],
  solutions: {
    javascript: lines(
      'function numIslands(grid) {',
      '  const rows = grid.length;',
      '  const cols = grid[0].length;',
      '  const seen = Array.from({ length: rows }, () => new Array(cols).fill(false));',
      '  let islands = 0;',
      '  for (let r = 0; r < rows; r++) {',
      '    for (let c = 0; c < cols; c++) {',
      "      if (grid[r][c] !== '1' || seen[r][c]) continue;",
      '      islands++;',
      '      seen[r][c] = true;',
      '      const queue = [[r, c]];',
      '      while (queue.length > 0) {',
      '        const [row, col] = queue.shift();',
      '        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {',
      '          const nr = row + dr;',
      '          const nc = col + dc;',
      "          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === '1' && !seen[nr][nc]) {",
      '            seen[nr][nc] = true;',
      '            queue.push([nr, nc]);',
      '          }',
      '        }',
      '      }',
      '    }',
      '  }',
      '  return islands;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def numIslands(self, grid: list[list[str]]) -> int:',
      '        rows, cols = len(grid), len(grid[0])',
      '        parent = {}',
      '',
      '        def find(cell):',
      '            while parent[cell] != cell:',
      '                parent[cell] = parent[parent[cell]]',
      '                cell = parent[cell]',
      '            return cell',
      '',
      '        for r in range(rows):',
      '            for c in range(cols):',
      '                if grid[r][c] == "1":',
      '                    parent[(r, c)] = (r, c)',
      '        for r in range(rows):',
      '            for c in range(cols):',
      '                if grid[r][c] != "1":',
      '                    continue',
      '                for nr, nc in ((r + 1, c), (r, c + 1)):',
      '                    if nr < rows and nc < cols and grid[nr][nc] == "1":',
      '                        parent[find((r, c))] = find((nr, nc))',
      '        return len({find(cell) for cell in parent})',
    ),
  },
};
