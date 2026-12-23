import { type BankProblem, lines } from '../bank-problem.js';

export const floodFill: BankProblem = {
  slug: 'flood-fill',
  title: 'Flood Fill',
  difficulty: 'easy',
  topic: 'graphs',
  functionName: 'floodFill',
  params: [
    { name: 'image', type: 'int[][]' },
    { name: 'sr', type: 'int' },
    { name: 'sc', type: 'int' },
    { name: 'color', type: 'int' },
  ],
  returns: 'int[][]',
  statement: lines(
    '`image` is a grid of pixel colours. Starting from the pixel at row `sr` and column `sc`, repaint it with `color`. Then keep spreading: repaint every pixel that is joined to a repainted pixel up, down, left or right and had the same original colour as the starting pixel.',
    '',
    'Return the image after the fill.',
  ),
  constraints: [
    '`1 <= image.length, image[0].length <= 50`',
    '`0 <= image[i][j], color < 2^16`',
    '`sr` and `sc` are inside the image.',
  ],
  examples: [
    {
      test: 0,
      explanation:
        'The bottom-right 1 stays as it is: no path of up, down, left or right steps through 1s joins it to the start.',
    },
    {
      test: 1,
      explanation:
        'The starting pixel already has colour 0, so nothing changes.',
    },
  ],
  tests: [
    {
      args: [
        [
          [1, 1, 1],
          [1, 1, 0],
          [1, 0, 1],
        ],
        1,
        1,
        2,
      ],
      expected: [
        [2, 2, 2],
        [2, 2, 0],
        [2, 0, 1],
      ],
    },
    {
      args: [
        [
          [0, 0, 0],
          [0, 0, 0],
        ],
        0,
        0,
        0,
      ],
      expected: [
        [0, 0, 0],
        [0, 0, 0],
      ],
    },
    { args: [[[5]], 0, 0, 7], expected: [[7]] },
    {
      args: [
        [
          [1, 2],
          [2, 1],
        ],
        0,
        0,
        3,
      ],
      expected: [
        [3, 2],
        [2, 1],
      ],
    },
    {
      args: [
        [
          [1, 1],
          [1, 1],
        ],
        1,
        1,
        1,
      ],
      expected: [
        [1, 1],
        [1, 1],
      ],
    },
    {
      args: [
        [
          [0, 1, 0],
          [1, 1, 1],
          [0, 1, 0],
        ],
        1,
        1,
        9,
      ],
      expected: [
        [0, 9, 0],
        [9, 9, 9],
        [0, 9, 0],
      ],
    },
    {
      args: [
        [
          [1, 0, 1],
          [0, 1, 0],
          [1, 0, 1],
        ],
        2,
        2,
        4,
      ],
      expected: [
        [1, 0, 1],
        [0, 1, 0],
        [1, 0, 4],
      ],
    },
    {
      args: [
        [
          [2, 2, 2, 2],
          [2, 3, 3, 2],
          [2, 2, 2, 2],
        ],
        1,
        1,
        5,
      ],
      expected: [
        [2, 2, 2, 2],
        [2, 5, 5, 2],
        [2, 2, 2, 2],
      ],
    },
    {
      args: [
        [
          [7, 7, 7],
          [7, 8, 7],
          [7, 7, 7],
        ],
        0,
        0,
        9,
      ],
      expected: [
        [9, 9, 9],
        [9, 8, 9],
        [9, 9, 9],
      ],
    },
  ],
  solutions: {
    javascript: lines(
      'function floodFill(image, sr, sc, color) {',
      '  const original = image[sr][sc];',
      '  if (original === color) return image;',
      '  const queue = [[sr, sc]];',
      '  image[sr][sc] = color;',
      '  while (queue.length > 0) {',
      '    const [row, col] = queue.shift();',
      '    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {',
      '      const r = row + dr;',
      '      const c = col + dc;',
      '      if (r >= 0 && r < image.length && c >= 0 && c < image[0].length && image[r][c] === original) {',
      '        image[r][c] = color;',
      '        queue.push([r, c]);',
      '      }',
      '    }',
      '  }',
      '  return image;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def floodFill(self, image: list[list[int]], sr: int, sc: int, color: int) -> list[list[int]]:',
      '        original = image[sr][sc]',
      '        result = [row[:] for row in image]',
      '        if original == color:',
      '            return result',
      '        stack = [(sr, sc)]',
      '        while stack:',
      '            row, col = stack.pop()',
      '            if 0 <= row < len(result) and 0 <= col < len(result[0]) and result[row][col] == original:',
      '                result[row][col] = color',
      '                stack.extend([(row + 1, col), (row - 1, col), (row, col + 1), (row, col - 1)])',
      '        return result',
    ),
  },
};
