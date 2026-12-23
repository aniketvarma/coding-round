import { type BankProblem, lines } from '../bank-problem.js';

export const validAnagram: BankProblem = {
  slug: 'valid-anagram',
  title: 'Valid Anagram',
  difficulty: 'easy',
  topic: 'arrays_hashing',
  functionName: 'isAnagram',
  params: [
    { name: 's', type: 'string' },
    { name: 't', type: 'string' },
  ],
  returns: 'bool',
  statement: lines(
    'Given two strings `s` and `t`, return `true` if `t` is an anagram of `s`, and `false` otherwise.',
    '',
    'An anagram uses exactly the same letters as the original, each exactly as many times, in any order.',
  ),
  constraints: [
    '`1 <= s.length, t.length <= 5 * 10^4`',
    '`s` and `t` contain only lowercase English letters.',
  ],
  examples: [{ test: 0 }, { test: 1 }],
  tests: [
    { args: ['anagram', 'nagaram'], expected: true },
    { args: ['rat', 'car'], expected: false },
    { args: ['a', 'a'], expected: true },
    { args: ['ab', 'a'], expected: false },
    { args: ['aacc', 'ccac'], expected: false },
    { args: ['listen', 'silent'], expected: true },
    { args: ['abc', 'abcd'], expected: false },
    { args: ['zzzz', 'zzzz'], expected: true },
    { args: ['dusty', 'study'], expected: true },
  ],
  solutions: {
    javascript: lines(
      'function isAnagram(s, t) {',
      '  if (s.length !== t.length) return false;',
      '  const counts = new Map();',
      '  for (const ch of s) counts.set(ch, (counts.get(ch) ?? 0) + 1);',
      '  for (const ch of t) {',
      '    const count = counts.get(ch);',
      '    if (!count) return false;',
      '    counts.set(ch, count - 1);',
      '  }',
      '  return true;',
      '}',
    ),
    python: lines(
      'from collections import Counter',
      '',
      '',
      'class Solution:',
      '    def isAnagram(self, s: str, t: str) -> bool:',
      '        return Counter(s) == Counter(t)',
    ),
  },
};
