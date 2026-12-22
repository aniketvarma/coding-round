import { hashToken, randomToken } from '../src/modules/auth/index.js';
import type { Database } from '../src/platform/database/database.js';

export type ProblemFixture = {
  slug: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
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
    INSERT INTO problems (slug, title, difficulty, description, function_name)
    VALUES (${problem.slug}, ${problem.title}, ${problem.difficulty}, ${problem.description}, ${problem.functionName})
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
