import { type BankProblem, lines } from '../bank-problem.js';

export const minimumReadingSpeed: BankProblem = {
  slug: 'minimum-reading-speed',
  title: 'Minimum Reading Speed',
  difficulty: 'medium',
  topic: 'binary_search',
  functionName: 'minReadingSpeed',
  params: [
    { name: 'pages', type: 'int[]' },
    { name: 'hours', type: 'int' },
  ],
  returns: 'int',
  statement: lines(
    'You have `hours` hours to finish a stack of books, and book `i` has `pages[i]` pages. You pick a reading speed `k`, in pages per hour. Each hour you choose one unfinished book and read `k` pages of it. If fewer than `k` pages are left in that book, you finish it and spend the rest of the hour resting.',
    '',
    'Return the smallest whole-number speed `k` that lets you finish every book within `hours` hours.',
  ),
  constraints: [
    '`1 <= pages.length <= 10^4`',
    '`pages.length <= hours <= 10^9`',
    '`1 <= pages[i] <= 10^9`',
  ],
  examples: [
    {
      test: 0,
      explanation:
        'At 4 pages an hour the books take 1 + 2 + 2 + 3 = 8 hours. At 3 they would take 1 + 2 + 3 + 4 = 10.',
    },
    {
      test: 1,
      explanation:
        'With exactly one hour per book, you must finish the longest book, 30 pages, in an hour.',
    },
  ],
  tests: [
    { args: [[3, 6, 7, 11], 8], expected: 4 },
    { args: [[30, 11, 23, 4, 20], 5], expected: 30 },
    { args: [[30, 11, 23, 4, 20], 6], expected: 23 },
    { args: [[1], 1], expected: 1 },
    { args: [[1000000000], 2], expected: 500000000 },
    { args: [[1, 1, 1, 1], 4], expected: 1 },
    { args: [[1, 1, 1, 1], 10], expected: 1 },
    { args: [[312884470], 968709470], expected: 1 },
    { args: [[805306368, 805306368, 805306368], 1000000000], expected: 3 },
    { args: [[5, 10, 15], 6], expected: 5 },
  ],
  solutions: {
    javascript: lines(
      'function minReadingSpeed(pages, hours) {',
      '  let low = 1;',
      '  let high = Math.max(...pages);',
      '  while (low < high) {',
      '    const speed = Math.floor((low + high) / 2);',
      '    let needed = 0;',
      '    for (const count of pages) needed += Math.ceil(count / speed);',
      '    if (needed <= hours) high = speed;',
      '    else low = speed + 1;',
      '  }',
      '  return low;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def minReadingSpeed(self, pages: list[int], hours: int) -> int:',
      '        def hours_at(speed: int) -> int:',
      '            return sum((count + speed - 1) // speed for count in pages)',
      '',
      '        low, high = 1, max(pages)',
      '        while low < high:',
      '            speed = (low + high) // 2',
      '            if hours_at(speed) <= hours:',
      '                high = speed',
      '            else:',
      '                low = speed + 1',
      '        return low',
    ),
  },
};
