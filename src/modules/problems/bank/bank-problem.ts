import type { Difficulty, Language, Topic } from '../problems.dto.js';

// What a parameter or an answer can be. All of them are plain JSON, so the judge's driver passes a test's
// arguments straight to the user's function and prints the answer back as JSON.
export type ValueType =
  'int' | 'bool' | 'string' | 'int[]' | 'int[][]' | 'string[]' | 'string[][]';

export type JsonValue =
  number | boolean | string | null | JsonValue[] | { [key: string]: JsonValue };

// One problem as the seed loads it. The statement shown to users is built from it by describeProblem, and
// the starter code by starterCode, so neither can disagree with the tests or the function the judge calls.
export type BankProblem = {
  slug: string;
  title: string;
  difficulty: Difficulty;
  topic: Topic;
  functionName: string;
  params: { name: string; type: ValueType }[];
  returns: ValueType;
  // Markdown; the examples and constraints follow it.
  statement: string;
  // Markdown, one list item each.
  constraints: string[];
  // Tests shown in the statement, by their position in tests. The others stay hidden.
  examples: { test: number; explanation?: string }[];
  // Each answer has exactly one correct form, because the judge compares the printed text.
  tests: { args: JsonValue[]; expected: JsonValue }[];
  // Never sent to users. The seed stores them, and npm run test:problems runs them against the tests.
  solutions: Record<Language, string>;
};

export const lines = (...text: string[]): string => text.join('\n');
