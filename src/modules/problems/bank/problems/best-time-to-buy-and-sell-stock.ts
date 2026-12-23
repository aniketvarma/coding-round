import { type BankProblem, lines } from '../bank-problem.js';

export const bestTimeToBuyAndSellStock: BankProblem = {
  slug: 'best-time-to-buy-and-sell-stock',
  title: 'Best Time to Buy and Sell Stock',
  difficulty: 'easy',
  topic: 'sliding_window',
  functionName: 'maxProfit',
  params: [{ name: 'prices', type: 'int[]' }],
  returns: 'int',
  statement: lines(
    '`prices[i]` is the price of a stock on day `i`. You may buy one share on one day and sell it on a later day.',
    '',
    'Return the largest profit you can make from that single trade. If no trade makes money, return `0`.',
  ),
  constraints: ['`1 <= prices.length <= 10^5`', '`0 <= prices[i] <= 10^4`'],
  examples: [
    {
      test: 0,
      explanation:
        'Buy on the day the price is 1 and sell on the day it is 6: 6 - 1 = 5.',
    },
    {
      test: 1,
      explanation: 'Prices only fall, so the best choice is not to trade.',
    },
  ],
  tests: [
    { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
    { args: [[7, 6, 4, 3, 1]], expected: 0 },
    { args: [[5]], expected: 0 },
    { args: [[1, 2]], expected: 1 },
    { args: [[2, 4, 1]], expected: 2 },
    { args: [[3, 3, 3]], expected: 0 },
    { args: [[2, 1, 2, 1, 0, 1, 2]], expected: 2 },
    { args: [[1, 10000]], expected: 9999 },
    { args: [[9, 8, 1, 2, 7, 0, 6]], expected: 6 },
  ],
  solutions: {
    javascript: lines(
      'function maxProfit(prices) {',
      '  let lowest = Infinity;',
      '  let best = 0;',
      '  for (const price of prices) {',
      '    lowest = Math.min(lowest, price);',
      '    best = Math.max(best, price - lowest);',
      '  }',
      '  return best;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def maxProfit(self, prices: list[int]) -> int:',
      '        best = 0',
      '        buy = 0',
      '        for sell in range(1, len(prices)):',
      '            if prices[sell] < prices[buy]:',
      '                buy = sell',
      '            else:',
      '                best = max(best, prices[sell] - prices[buy])',
      '        return best',
    ),
  },
};
