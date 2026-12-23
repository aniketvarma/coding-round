import type { Language } from '../problems.dto.js';
import { type BankProblem, lines, type ValueType } from './bank-problem.js';

const JAVASCRIPT_TYPES: Record<ValueType, string> = {
  int: 'number',
  bool: 'boolean',
  string: 'string',
  'int[]': 'number[]',
  'int[][]': 'number[][]',
  'string[]': 'string[]',
  'string[][]': 'string[][]',
};

const PYTHON_TYPES: Record<ValueType, string> = {
  int: 'int',
  bool: 'bool',
  string: 'str',
  'int[]': 'list[int]',
  'int[][]': 'list[list[int]]',
  'string[]': 'list[str]',
  'string[][]': 'list[list[str]]',
};

const starters: Record<Language, (problem: BankProblem) => string> = {
  javascript: ({ functionName, params, returns }) =>
    lines(
      '/**',
      ...params.map(
        (param) => ` * @param {${JAVASCRIPT_TYPES[param.type]}} ${param.name}`,
      ),
      ` * @return {${JAVASCRIPT_TYPES[returns]}}`,
      ' */',
      `function ${functionName}(${params.map((param) => param.name).join(', ')}) {`,
      '',
      '}',
    ),
  // The judge's Python driver calls Solution().<functionName>(...), so the class and method names are fixed.
  python: ({ functionName, params, returns }) =>
    lines(
      'class Solution:',
      `    def ${functionName}(${[
        'self',
        ...params.map((param) => `${param.name}: ${PYTHON_TYPES[param.type]}`),
      ].join(', ')}) -> ${PYTHON_TYPES[returns]}:`,
      '        pass',
    ),
};

export function starterCode(problem: BankProblem, language: Language): string {
  return starters[language](problem);
}

// The statement, then each example built from its test, then the constraints. Taking examples from the
// tests means a statement can never show an answer the judge would reject.
export function describeProblem(problem: BankProblem): string {
  const sections = [problem.statement];

  problem.examples.forEach((example, index) => {
    const test = problem.tests[example.test];
    if (test === undefined) {
      throw new Error(
        `${problem.slug}: example ${index + 1} shows test ${example.test}, which doesn't exist.`,
      );
    }
    const input = problem.params
      .map(
        (param, position) =>
          `${param.name} = ${JSON.stringify(test.args[position])}`,
      )
      .join(', ');
    sections.push(
      `**Example ${index + 1}**`,
      lines(
        `    Input: ${input}`,
        `    Output: ${JSON.stringify(test.expected)}`,
      ),
    );
    if (example.explanation !== undefined) {
      sections.push(example.explanation);
    }
  });

  sections.push(
    '**Constraints**',
    problem.constraints.map((constraint) => `- ${constraint}`).join('\n'),
  );
  return sections.join('\n\n');
}
