import { type BankProblem, lines } from '../bank-problem.js';

export const longestSubstringWithoutRepeatingCharacters: BankProblem = {
  slug: 'longest-substring-without-repeating-characters',
  title: 'Longest Substring Without Repeating Characters',
  difficulty: 'medium',
  topic: 'sliding_window',
  functionName: 'lengthOfLongestSubstring',
  params: [{ name: 's', type: 'string' }],
  returns: 'int',
  statement: lines(
    'Given a string `s`, return the length of the longest substring (a run of consecutive characters) in which no character appears twice.',
  ),
  constraints: [
    '`0 <= s.length <= 5 * 10^4`',
    '`s` contains English letters, digits, symbols and spaces.',
  ],
  examples: [
    { test: 0, explanation: '`"abc"` is one of the longest such substrings.' },
    {
      test: 2,
      explanation:
        'The answer is `"wke"`. `"pwke"` doesn\'t count: those characters aren\'t consecutive in `s`.',
    },
  ],
  tests: [
    { args: ['abcabcbb'], expected: 3 },
    { args: ['bbbbb'], expected: 1 },
    { args: ['pwwkew'], expected: 3 },
    { args: [''], expected: 0 },
    { args: [' '], expected: 1 },
    { args: ['dvdf'], expected: 3 },
    { args: ['abba'], expected: 2 },
    { args: ['tmmzuxt'], expected: 5 },
    { args: ['au'], expected: 2 },
    { args: ['abcdefghijklmnopqrstuvwxyz'], expected: 26 },
  ],
  solutions: {
    javascript: lines(
      'function lengthOfLongestSubstring(s) {',
      '  const lastSeen = new Map();',
      '  let start = 0;',
      '  let best = 0;',
      '  for (let end = 0; end < s.length; end++) {',
      '    if (lastSeen.has(s[end]) && lastSeen.get(s[end]) >= start) {',
      '      start = lastSeen.get(s[end]) + 1;',
      '    }',
      '    lastSeen.set(s[end], end);',
      '    best = Math.max(best, end - start + 1);',
      '  }',
      '  return best;',
      '}',
    ),
    python: lines(
      'class Solution:',
      '    def lengthOfLongestSubstring(self, s: str) -> int:',
      '        window = set()',
      '        left = 0',
      '        best = 0',
      '        for right, char in enumerate(s):',
      '            while char in window:',
      '                window.remove(s[left])',
      '                left += 1',
      '            window.add(char)',
      '            best = max(best, right - left + 1)',
      '        return best',
    ),
  },
};
