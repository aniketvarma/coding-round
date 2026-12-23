import { type BankProblem, lines } from '../bank-problem.js';

export const wordBreak: BankProblem = {
  slug: 'word-break',
  title: 'Word Break',
  difficulty: 'medium',
  topic: 'dp_1d',
  functionName: 'wordBreak',
  params: [
    { name: 's', type: 'string' },
    { name: 'wordDict', type: 'string[]' },
  ],
  returns: 'bool',
  statement: lines(
    'Given a string `s` and a list of words `wordDict`, return `true` if `s` can be split into a sequence of one or more dictionary words. You may use each word as many times as you like.',
  ),
  constraints: [
    '`1 <= s.length <= 300`',
    '`1 <= wordDict.length <= 1000`',
    '`1 <= wordDict[i].length <= 20`',
    '`s` and every word contain only lowercase English letters, and the words in `wordDict` are distinct.',
  ],
  examples: [
    {
      test: 0,
      explanation: '`"sunflower"` is `"sun"` followed by `"flower"`.',
    },
    {
      test: 1,
      explanation: 'The final `"s"` is left over, and no word covers it.',
    },
  ],
  tests: [
    { args: ['sunflower', ['sun', 'flower', 'flow']], expected: true },
    { args: ['sunflowers', ['sun', 'flower', 'flow']], expected: false },
    { args: ['aaaaaaa', ['aaaa', 'aaa']], expected: true },
    { args: ['a', ['b']], expected: false },
    { args: ['abcd', ['a', 'abc', 'b', 'cd']], expected: true },
    {
      args: ['dogsandcats', ['dog', 'dogs', 'sand', 'and', 'cats']],
      expected: true,
    },
    {
      args: ['catsanddogx', ['cat', 'cats', 'and', 'sand', 'dog']],
      expected: false,
    },
    {
      args: [
        'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaab',
        ['a', 'aa', 'aaa', 'aaaa', 'aaaaa', 'aaaaaa'],
      ],
      expected: false,
    },
    { args: ['bb', ['a', 'b', 'bbb', 'bbbb']], expected: true },
  ],
  solutions: {
    javascript: lines(
      'function wordBreak(s, wordDict) {',
      '  const words = new Set(wordDict);',
      '  const canEndAt = new Array(s.length + 1).fill(false);',
      '  canEndAt[0] = true;',
      '  for (let end = 1; end <= s.length; end++) {',
      '    for (let start = 0; start < end; start++) {',
      '      if (canEndAt[start] && words.has(s.slice(start, end))) {',
      '        canEndAt[end] = true;',
      '        break;',
      '      }',
      '    }',
      '  }',
      '  return canEndAt[s.length];',
      '}',
    ),
    python: lines(
      'from functools import lru_cache',
      '',
      '',
      'class Solution:',
      '    def wordBreak(self, s: str, wordDict: list[str]) -> bool:',
      '        @lru_cache(maxsize=None)',
      '        def can_split(start: int) -> bool:',
      '            if start == len(s):',
      '                return True',
      '            return any(',
      '                s.startswith(word, start) and can_split(start + len(word))',
      '                for word in wordDict',
      '            )',
      '',
      '        return can_split(0)',
    ),
  },
};
