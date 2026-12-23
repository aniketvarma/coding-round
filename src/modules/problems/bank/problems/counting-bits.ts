import { type BankProblem, lines } from '../bank-problem.js';

export const countingBits: BankProblem = {
  slug: 'counting-bits',
  title: 'Counting Bits',
  difficulty: 'easy',
  topic: 'math_bits',
  functionName: 'countBits',
  params: [{ name: 'n', type: 'int' }],
  returns: 'int[]',
  statement: lines(
    'Given an integer `n`, return an array `answer` of length `n + 1` where `answer[i]` is the number of `1` bits in the binary form of `i`, for every `i` from `0` to `n`.',
  ),
  constraints: ['`0 <= n <= 10^5`'],
  examples: [
    { test: 0, explanation: 'In binary, 0, 1 and 2 are `0`, `1` and `10`.' },
    { test: 1 },
  ],
  tests: [
    { args: [2], expected: [0, 1, 1] },
    { args: [5], expected: [0, 1, 1, 2, 1, 2] },
    { args: [0], expected: [0] },
    { args: [1], expected: [0, 1] },
    { args: [8], expected: [0, 1, 1, 2, 1, 2, 2, 3, 1] },
    {
      args: [16],
      expected: [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4, 1],
    },
    {
      args: [31],
      expected: [
        0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4, 1, 2, 2, 3, 2, 3, 3, 4,
        2, 3, 3, 4, 3, 4, 4, 5,
      ],
    },
    {
      args: [64],
      expected: [
        0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4, 1, 2, 2, 3, 2, 3, 3, 4,
        2, 3, 3, 4, 3, 4, 4, 5, 1, 2, 2, 3, 2, 3, 3, 4, 2, 3, 3, 4, 3, 4, 4, 5,
        2, 3, 3, 4, 3, 4, 4, 5, 3, 4, 4, 5, 4, 5, 5, 6, 1,
      ],
    },
  ],
  solutions: {
    javascript: lines(
      'function countBits(n) {',
      '  const answer = new Array(n + 1).fill(0);',
      '  for (let i = 1; i <= n; i++) answer[i] = answer[i >> 1] + (i & 1);',
      '  return answer;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def countBits(self, n: int) -> list[int]:',
      '        return [bin(i).count("1") for i in range(n + 1)]',
    ),
  },
};
