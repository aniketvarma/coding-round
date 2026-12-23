import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type {
  BankProblem,
  JsonValue,
} from '../src/modules/problems/bank/bank-problem.js';
import {
  describeProblem,
  starterCode,
} from '../src/modules/problems/bank/compose.js';
import { problemBank } from '../src/modules/problems/bank/index.js';
import {
  type Language,
  languageSchema,
  problemsSlugSchema,
  topicSchema,
} from '../src/modules/problems/problems.dto.js';
import { buildProgram } from '../src/modules/submissions/code-runner/harness.js';

// Runs every reference solution through the judge's own driver, with the local node and python3, and
// checks each test's expected answer. A wrong expected answer would fail correct solutions for everyone.

// OnlineCompiler accepts at most this many tests in one request.
const MAX_TESTS = 32;
const RUNTIMES: Record<Language, { command: string; extension: string }> = {
  javascript: { command: 'node', extension: 'js' },
  python: { command: process.env.PYTHON ?? 'python3', extension: 'py' },
};

const workDir = mkdtempSync(join(tmpdir(), 'problem-bank-'));
afterAll(() => rmSync(workDir, { recursive: true, force: true }));

function run(
  language: Language,
  file: string,
  input: string,
): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(RUNTIMES[language].command, [file]);
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk: Buffer) => (stdout += chunk.toString()));
    child.stderr.on('data', (chunk: Buffer) => (stderr += chunk.toString()));
    child.on('error', reject);
    child.on('close', () => resolve({ stdout, stderr }));
    child.stdin.end(input);
  });
}

async function answers(
  problem: BankProblem,
  language: Language,
  code: string,
  tests: BankProblem['tests'],
): Promise<string[]> {
  const file = join(
    workDir,
    `${problem.slug}-${language}-${Math.random().toString(36).slice(2)}.${RUNTIMES[language].extension}`,
  );
  writeFileSync(file, buildProgram(language, code, problem.functionName));
  const printed: string[] = [];
  for (const test of tests) {
    const { stdout, stderr } = await run(
      language,
      file,
      JSON.stringify(test.args),
    );
    printed.push(stdout === '' ? `(no output) ${stderr.trim()}` : stdout);
  }
  return printed;
}

// Integers only: Python prints 2.0 where JavaScript prints 2, and JavaScript loses precision past 2^53.
function hasOnlySafeIntegers(value: JsonValue): boolean {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value);
  }
  if (Array.isArray(value)) {
    return value.every(hasOnlySafeIntegers);
  }
  if (typeof value === 'object' && value !== null) {
    return Object.values(value).every(hasOnlySafeIntegers);
  }
  return true;
}

describe('the problem bank', () => {
  it('has unique, well-formed slugs and function names', () => {
    const slugs = problemBank.map((problem) => problem.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const problem of problemBank) {
      expect(problemsSlugSchema.safeParse(problem.slug).success).toBe(true);
      expect(problem.functionName).toMatch(/^[A-Za-z_][A-Za-z0-9_]*$/);
    }
  });

  it('lists problems in the order of their topics, so the seed adds them in list order', () => {
    const order = problemBank.map((problem) =>
      topicSchema.options.indexOf(problem.topic),
    );
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });
});

describe.concurrent.each(problemBank)('$slug', (problem) => {
  it('has 1 to 32 tests whose arguments match the parameters and whose answers are integers or text', () => {
    expect(problem.tests.length).toBeGreaterThanOrEqual(1);
    expect(problem.tests.length).toBeLessThanOrEqual(MAX_TESTS);
    for (const test of problem.tests) {
      expect(test.args).toHaveLength(problem.params.length);
      // The starter code returns nothing, which prints null; null as an answer would accept it.
      expect(test.expected).not.toBeNull();
      expect(hasOnlySafeIntegers(test.args)).toBe(true);
      expect(hasOnlySafeIntegers(test.expected)).toBe(true);
    }
    expect(problem.examples.length).toBeGreaterThanOrEqual(1);
    expect(() => describeProblem(problem)).not.toThrow();
  });

  it.each(languageSchema.options)(
    'accepts the %s reference solution on every test, and not the starter code',
    async (language) => {
      const expected = problem.tests.map((test) =>
        JSON.stringify(test.expected),
      );
      expect(
        await answers(problem, language, problem.solutions[language], problem.tests),
      ).toEqual(expected);

      const [starterAnswer] = await answers(
        problem,
        language,
        starterCode(problem, language),
        problem.tests.slice(0, 1),
      );
      expect(starterAnswer).not.toBe(expected[0]);
    },
  );
});
