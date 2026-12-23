import { hashToken, randomToken } from '../src/modules/auth/index.js';
import type { Topic } from '../src/modules/problems/index.js';
import type { Database } from '../src/platform/database/database.js';

export type ProblemFixture = {
  slug: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  // Defaults to the first topic, for tests that don't care which one.
  topic?: Topic;
  // Defaults to none, as for a problem the seed hasn't filled in.
  paramNames?: string[];
  description: string;
  functionName: string;
  languages: {
    language: 'javascript' | 'python';
    starterCode: string;
    referenceSolution: string;
  }[];
};

export async function truncateProblems(sql: Database): Promise<void> {
  // Postgres refuses to truncate a table another table references, even an empty one,
  // so CASCADE also empties those tables (submissions, problem_test_cases).
  await sql`TRUNCATE problems, problem_languages CASCADE`;
}

export async function truncateUsers(sql: Database): Promise<void> {
  // CASCADE also empties the tables that reference users: sessions and submissions.
  await sql`TRUNCATE users CASCADE`;
}

// Writes the same two rows a real login writes, so tests that only need someone signed in skip Google.
// Returns the cookie to send, e.g. 'session=XYZ'.
export async function insertSignedInUser(
  sql: Database,
  googleSub: string,
): Promise<string> {
  const [{ id }] = await sql<{ id: string }[]>`
    INSERT INTO users (google_sub, email)
    VALUES (${googleSub}, ${`${googleSub}@example.com`})
    RETURNING id
  `;
  const token = randomToken();
  await sql`
    INSERT INTO sessions (token_hash, user_id, expires_at)
    VALUES (${hashToken(token)}, ${id}, now() + interval '1 day')
  `;
  return `session=${token}`;
}

export async function insertProblem(
  sql: Database,
  problem: ProblemFixture,
): Promise<void> {
  const [{ id }] = await sql<{ id: number }[]>`
    INSERT INTO problems (slug, title, difficulty, topic, description, function_name, param_names)
    VALUES (${problem.slug}, ${problem.title}, ${problem.difficulty}, ${problem.topic ?? 'arrays_hashing'}, ${problem.description}, ${problem.functionName}, ${problem.paramNames ?? []}::text[])
    RETURNING id
  `;

  // One row at a time, in the given order, so a test controls the order rows are stored in.
  for (const language of problem.languages) {
    await sql`
      INSERT INTO problem_languages (problem_id, language, starter_code, reference_solution)
      VALUES (${id}, ${language.language}, ${language.starterCode}, ${language.referenceSolution})
    `;
  }
}

// An already-judged submission, written straight to the table, so a test sets its verdict and age without
// waiting for the worker.
export async function insertJudgedSubmission(
  sql: Database,
  submission: {
    googleSub: string;
    problemSlug: string;
    language: 'javascript' | 'python';
    code: string;
    verdict:
      'accepted' | 'wrong_answer' | 'runtime_error' | 'time_limit_exceeded';
    // How long ago it was sent, so a test can say which of two submissions is newer.
    minutesAgo: number;
    failedTest?: object;
  },
): Promise<string> {
  const failedTest =
    submission.failedTest === undefined
      ? null
      : JSON.stringify(submission.failedTest);
  const [{ id }] = await sql<{ id: string }[]>`
    INSERT INTO submissions (user_id, problem_id, language, code, status, verdict, created_at, failed_test)
    VALUES (
      (SELECT id FROM users WHERE google_sub = ${submission.googleSub}),
      (SELECT id FROM problems WHERE slug = ${submission.problemSlug}),
      ${submission.language},
      ${submission.code},
      'completed',
      ${submission.verdict},
      now() - make_interval(mins => ${submission.minutesAgo}),
      ${failedTest}::text::jsonb
    )
    RETURNING id
  `;
  return id;
}

// The hidden tests the worker sends to the code runner, in run order.
export async function insertTestCases(
  sql: Database,
  problemSlug: string,
  tests: { args: unknown[]; expected: unknown }[],
): Promise<void> {
  for (const [index, test] of tests.entries()) {
    await sql`
      INSERT INTO problem_test_cases (problem_id, position, args, expected)
      VALUES (
        (SELECT id FROM problems WHERE slug = ${problemSlug}),
        ${index + 1},
        ${JSON.stringify(test.args)}::text::jsonb,
        ${JSON.stringify(test.expected)}::text::jsonb
      )
    `;
  }
}
