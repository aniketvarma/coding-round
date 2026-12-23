import { type BankProblem, lines } from '../bank-problem.js';

export const courseSchedule: BankProblem = {
  slug: 'course-schedule',
  title: 'Course Schedule',
  difficulty: 'medium',
  topic: 'graphs',
  functionName: 'canFinish',
  params: [
    { name: 'numCourses', type: 'int' },
    { name: 'prerequisites', type: 'int[][]' },
  ],
  returns: 'bool',
  statement: lines(
    'There are `numCourses` courses, numbered from `0` to `numCourses - 1`. Each pair `[a, b]` in `prerequisites` means you must finish course `b` before you can take course `a`.',
    '',
    'Return `true` if you can finish every course, and `false` if the prerequisites make that impossible.',
  ),
  constraints: [
    '`1 <= numCourses <= 2000`',
    '`0 <= prerequisites.length <= 5000`',
    '`0 <= a, b < numCourses`, and every pair is distinct.',
  ],
  examples: [
    { test: 0 },
    {
      test: 1,
      explanation: 'Each of the two courses has to come after the other.',
    },
  ],
  tests: [
    { args: [2, [[1, 0]]], expected: true },
    {
      args: [
        2,
        [
          [1, 0],
          [0, 1],
        ],
      ],
      expected: false,
    },
    { args: [1, []], expected: true },
    { args: [3, []], expected: true },
    {
      args: [
        3,
        [
          [1, 0],
          [2, 1],
        ],
      ],
      expected: true,
    },
    {
      args: [
        3,
        [
          [0, 1],
          [1, 2],
          [2, 0],
        ],
      ],
      expected: false,
    },
    {
      args: [
        4,
        [
          [1, 0],
          [2, 0],
          [3, 1],
          [3, 2],
        ],
      ],
      expected: true,
    },
    {
      args: [
        5,
        [
          [1, 4],
          [2, 4],
          [3, 1],
          [3, 2],
        ],
      ],
      expected: true,
    },
    { args: [3, [[1, 1]]], expected: false },
    {
      args: [
        6,
        [
          [1, 0],
          [2, 1],
          [3, 2],
          [4, 3],
          [5, 4],
          [0, 5],
        ],
      ],
      expected: false,
    },
  ],
  solutions: {
    javascript: lines(
      'function canFinish(numCourses, prerequisites) {',
      '  const waitingOn = new Array(numCourses).fill(0);',
      '  const unlocks = Array.from({ length: numCourses }, () => []);',
      '  for (const [course, before] of prerequisites) {',
      '    waitingOn[course]++;',
      '    unlocks[before].push(course);',
      '  }',
      '  const ready = [];',
      '  for (let course = 0; course < numCourses; course++) {',
      '    if (waitingOn[course] === 0) ready.push(course);',
      '  }',
      '  let taken = 0;',
      '  while (ready.length > 0) {',
      '    const course = ready.pop();',
      '    taken++;',
      '    for (const next of unlocks[course]) {',
      '      if (--waitingOn[next] === 0) ready.push(next);',
      '    }',
      '  }',
      '  return taken === numCourses;',
      '}',
    ),
    python: lines(
      'import sys',
      '',
      '',
      'class Solution:',
      '    def canFinish(self, numCourses: int, prerequisites: list[list[int]]) -> bool:',
      '        sys.setrecursionlimit(10000)',
      '        needs = [[] for _ in range(numCourses)]',
      '        for course, before in prerequisites:',
      '            needs[course].append(before)',
      '        state = [0] * numCourses',
      '',
      '        def has_cycle(course: int) -> bool:',
      '            if state[course] == 1:',
      '                return True',
      '            if state[course] == 2:',
      '                return False',
      '            state[course] = 1',
      '            if any(has_cycle(before) for before in needs[course]):',
      '                return True',
      '            state[course] = 2',
      '            return False',
      '',
      '        return not any(has_cycle(course) for course in range(numCourses))',
    ),
  },
};
