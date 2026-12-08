import type { Language } from '../../problems/index.js';

// The provider runs a whole program, feeds each test's input on stdin and compares what it prints.
// Problems ask for a function, so a small driver after the user's code reads the arguments,
// calls the function and prints the result as compact JSON, the same text JSON.stringify gives the expected value.
// The user's code comes first, so line numbers in their error messages match what they typed.
export function buildProgram(
  language: Language,
  code: string,
  functionName: string,
): string {
  return `${code}\n\n${drivers[language](functionName)}\n`;
}

// Each driver sends the user's own prints to stderr before calling them, so debug output can't change the answer.
const drivers: Record<Language, (functionName: string) => string> = {
  javascript: (functionName) =>
    [
      // The leading ; stops the user's last line from running into this one when they leave off a semicolon.
      ';(() => {',
      '  const writeResult = process.stdout.write.bind(process.stdout);',
      '  process.stdout.write = process.stderr.write.bind(process.stderr);',
      "  const args = JSON.parse(require('node:fs').readFileSync(0, 'utf8'));",
      `  const result = ${functionName}(...args);`,
      // A function that returns nothing prints null, like Python's None, so it's a wrong answer, not a crash.
      "  writeResult(JSON.stringify(result) ?? 'null');",
      '})();',
    ].join('\n'),
  python: (functionName) =>
    [
      'def _judge_main():',
      '    import json, sys',
      '    sys.stdout = sys.stderr',
      '    args = json.loads(sys.stdin.read())',
      `    result = Solution().${functionName}(*args)`,
      // Compact and non-ASCII kept as is, to match JSON.stringify byte for byte.
      '    sys.__stdout__.write(json.dumps(result, separators=(",", ":"), ensure_ascii=False))',
      '',
      '',
      '_judge_main()',
    ].join('\n'),
};
