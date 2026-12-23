import { type BankProblem, lines } from '../bank-problem.js';

export const topKFrequentElements: BankProblem = {
  slug: 'top-k-frequent-elements',
  title: 'Top K Frequent Elements',
  difficulty: 'medium',
  topic: 'arrays_hashing',
  functionName: 'topKFrequent',
  params: [
    { name: 'nums', type: 'int[]' },
    { name: 'k', type: 'int' },
  ],
  returns: 'int[]',
  statement: lines(
    'Given an integer array `nums` and an integer `k`, return the `k` values that appear most often in `nums`.',
    '',
    'Order the answer from the most frequent value to the least. When two values appear equally often, put the smaller value first.',
  ),
  constraints: [
    '`1 <= nums.length <= 10^5`',
    '`-10^4 <= nums[i] <= 10^4`',
    '`1 <= k <=` the number of distinct values in `nums`.',
  ],
  examples: [
    { test: 0 },
    {
      test: 2,
      explanation:
        '`4` and `-1` both appear twice, so the smaller one, `-1`, comes first.',
    },
  ],
  tests: [
    { args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2] },
    { args: [[1], 1], expected: [1] },
    { args: [[4, 4, -1, -1, 2], 2], expected: [-1, 4] },
    { args: [[5, 3, 5, 3, 7, 7, 7], 3], expected: [7, 3, 5] },
    { args: [[1, 2, 3, 4, 5], 3], expected: [1, 2, 3] },
    { args: [[9, 9, 9, 8, 8, 7], 1], expected: [9] },
    { args: [[-5, -5, -5, 0, 0, 10, 10, 10, 10], 2], expected: [10, -5] },
    { args: [[2, 2, 1, 1, 3, 3, 4], 4], expected: [1, 2, 3, 4] },
    { args: [[6, 6, 6, 6, 6], 1], expected: [6] },
  ],
  solutions: {
    javascript: lines(
      'function topKFrequent(nums, k) {',
      '  const counts = new Map();',
      '  for (const num of nums) counts.set(num, (counts.get(num) ?? 0) + 1);',
      '  return [...counts.keys()]',
      '    .sort((a, b) => counts.get(b) - counts.get(a) || a - b)',
      '    .slice(0, k);',
      '}',
    ),
    python: lines(
      'from collections import Counter',
      '',
      '',
      'class Solution:',
      '    def topKFrequent(self, nums: list[int], k: int) -> list[int]:',
      '        counts = Counter(nums)',
      '        return sorted(counts, key=lambda num: (-counts[num], num))[:k]',
    ),
  },
};
