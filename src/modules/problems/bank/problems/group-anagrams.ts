import { type BankProblem, lines } from '../bank-problem.js';

export const groupAnagrams: BankProblem = {
  slug: 'group-anagrams',
  title: 'Group Anagrams',
  difficulty: 'medium',
  topic: 'arrays_hashing',
  functionName: 'groupAnagrams',
  params: [{ name: 'strs', type: 'string[]' }],
  returns: 'string[][]',
  statement: lines(
    'Given an array of strings `strs`, put the words that are anagrams of each other (the same letters, each the same number of times) into the same group.',
    '',
    'Return the groups in a fixed order, so there is exactly one right answer: sort the words inside each group alphabetically, then sort the groups by their first word. A word that appears twice in `strs` appears twice in its group.',
  ),
  constraints: [
    '`1 <= strs.length <= 10^4`',
    '`0 <= strs[i].length <= 100`',
    '`strs[i]` contains only lowercase English letters.',
  ],
  examples: [{ test: 0 }, { test: 1 }],
  tests: [
    {
      args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']],
      expected: [['ate', 'eat', 'tea'], ['bat'], ['nat', 'tan']],
    },
    { args: [['']], expected: [['']] },
    { args: [['a']], expected: [['a']] },
    {
      args: [['abc', 'bca', 'cab', 'xyz', 'zyx', 'yxz', 'foo']],
      expected: [['abc', 'bca', 'cab'], ['foo'], ['xyz', 'yxz', 'zyx']],
    },
    { args: [['ab', 'ba', 'ab']], expected: [['ab', 'ab', 'ba']] },
    { args: [['', 'b', '']], expected: [['', ''], ['b']] },
    {
      args: [
        ['listen', 'silent', 'enlist', 'google', 'gogole', 'cat', 'act', 'tac'],
      ],
      expected: [
        ['act', 'cat', 'tac'],
        ['enlist', 'listen', 'silent'],
        ['gogole', 'google'],
      ],
    },
    { args: [['z', 'y', 'x']], expected: [['x'], ['y'], ['z']] },
    {
      args: [['stop', 'pots', 'tops', 'opts', 'post', 'spot', 'sopt', 'top']],
      expected: [
        ['opts', 'post', 'pots', 'sopt', 'spot', 'stop', 'tops'],
        ['top'],
      ],
    },
  ],
  solutions: {
    javascript: lines(
      'function groupAnagrams(strs) {',
      '  const groups = new Map();',
      '  for (const word of strs) {',
      "    const key = word.split('').sort().join('');",
      '    if (!groups.has(key)) groups.set(key, []);',
      '    groups.get(key).push(word);',
      '  }',
      '  const result = [...groups.values()].map((group) => group.sort());',
      '  result.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));',
      '  return result;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def groupAnagrams(self, strs: list[str]) -> list[list[str]]:',
      '        groups = {}',
      '        for word in strs:',
      '            groups.setdefault("".join(sorted(word)), []).append(word)',
      '        result = [sorted(group) for group in groups.values()]',
      '        result.sort(key=lambda group: group[0])',
      '        return result',
    ),
  },
};
