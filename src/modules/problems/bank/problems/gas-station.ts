import { type BankProblem, lines } from '../bank-problem.js';

export const gasStation: BankProblem = {
  slug: 'gas-station',
  title: 'Gas Station',
  difficulty: 'medium',
  topic: 'greedy',
  functionName: 'canCompleteCircuit',
  params: [
    { name: 'gas', type: 'int[]' },
    { name: 'cost', type: 'int[]' },
  ],
  returns: 'int',
  statement: lines(
    'There are `n` gas stations on a circular road. Station `i` holds `gas[i]` units of fuel, and driving from station `i` to the next one (station `i + 1`, or station `0` after the last) burns `cost[i]` units. Your car starts with an empty tank, and the tank has no size limit.',
    '',
    'Return the index of the station where you can start and drive all the way around once, or `-1` if there is none. When such a station exists, it is the only one.',
  ),
  constraints: [
    '`1 <= gas.length == cost.length <= 10^5`',
    '`0 <= gas[i], cost[i] <= 10^4`',
    'If a starting station exists, it is unique.',
  ],
  examples: [
    {
      test: 0,
      explanation:
        'Start at station 3. After each leg the tank holds 3, 6, 4, 2 and finally 0 units, so it never runs dry.',
    },
    {
      test: 1,
      explanation:
        'The trip burns 10 units of fuel, but the stations only hold 9.',
    },
  ],
  tests: [
    {
      args: [
        [1, 2, 3, 4, 5],
        [3, 4, 5, 1, 2],
      ],
      expected: 3,
    },
    {
      args: [
        [2, 3, 4],
        [3, 4, 3],
      ],
      expected: -1,
    },
    { args: [[5], [4]], expected: 0 },
    { args: [[4], [5]], expected: -1 },
    {
      args: [
        [3, 1, 1],
        [1, 2, 2],
      ],
      expected: 0,
    },
    {
      args: [
        [1, 2],
        [2, 1],
      ],
      expected: 1,
    },
    {
      args: [
        [5, 1, 2, 3, 4],
        [4, 4, 1, 5, 1],
      ],
      expected: 4,
    },
    {
      args: [
        [0, 0, 7],
        [3, 3, 1],
      ],
      expected: 2,
    },
    {
      args: [
        [2, 2, 2],
        [3, 3, 3],
      ],
      expected: -1,
    },
  ],
  solutions: {
    javascript: lines(
      'function canCompleteCircuit(gas, cost) {',
      '  let total = 0;',
      '  let tank = 0;',
      '  let start = 0;',
      '  for (let i = 0; i < gas.length; i++) {',
      '    total += gas[i] - cost[i];',
      '    tank += gas[i] - cost[i];',
      '    if (tank < 0) {',
      '      start = i + 1;',
      '      tank = 0;',
      '    }',
      '  }',
      '  return total < 0 ? -1 : start;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def canCompleteCircuit(self, gas: list[int], cost: list[int]) -> int:',
      '        n = len(gas)',
      '        for start in range(n):',
      '            tank = 0',
      '            for step in range(n):',
      '                station = (start + step) % n',
      '                tank += gas[station] - cost[station]',
      '                if tank < 0:',
      '                    break',
      '            else:',
      '                return start',
      '        return -1',
    ),
  },
};
