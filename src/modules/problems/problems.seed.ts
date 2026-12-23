import { Logger } from '@nestjs/common';
import postgres from 'postgres';
import { databaseEnvSchema } from '../../platform/config/env.schema.js';
import { describeProblem, starterCode } from './bank/compose.js';
import { problemBank } from './bank/index.js';
import { languageSchema } from './problems.dto.js';

// Loads the problem bank. Safe to run again: each problem is updated in place by its slug, so ids, and the
// submissions that point at them, stay as they are.

const logger = new Logger('Seed');
// Only DATABASE_URL: seeding production mustn't need the app's secrets, such as the Google client secret.
const env = databaseEnvSchema.parse(process.env);
const sql = postgres(env.DATABASE_URL);

try {
  for (const problem of problemBank) {
    // One transaction per problem, so a failure can't leave a problem without its languages or tests.
    await sql.begin(async (sql) => {
      // The ::difficulty, ::topic and ::language casts are for SafeQL, which treats these parameters as text.
      const [row] = await sql<{ id: number }[]>`
        INSERT INTO problems (slug, title, difficulty, topic, description, function_name, param_names)
        VALUES (${problem.slug}, ${problem.title}, ${problem.difficulty}::difficulty, ${problem.topic}::topic, ${describeProblem(problem)}, ${problem.functionName}, ${problem.params.map((param) => param.name)}::text[])
        ON CONFLICT (slug) DO UPDATE
        SET title = EXCLUDED.title,
            difficulty = EXCLUDED.difficulty,
            topic = EXCLUDED.topic,
            description = EXCLUDED.description,
            function_name = EXCLUDED.function_name,
            param_names = EXCLUDED.param_names,
            updated_at = now()
        RETURNING id
      `;

      for (const language of languageSchema.options) {
        await sql`
          INSERT INTO problem_languages (problem_id, language, starter_code, reference_solution)
          VALUES (${row.id}, ${language}::language, ${starterCode(problem, language)}, ${problem.solutions[language]})
          ON CONFLICT (problem_id, language) DO UPDATE
          SET starter_code = EXCLUDED.starter_code,
              reference_solution = EXCLUDED.reference_solution
        `;
      }

      // Replace the whole list, so a test deleted from the bank also leaves the database.
      await sql`DELETE FROM problem_test_cases WHERE problem_id = ${row.id}`;
      for (const [index, test] of problem.tests.entries()) {
        // ::text::jsonb: postgres.js would JSON-encode a jsonb parameter a second time,
        // and SafeQL can't type sql.json(), so Postgres parses the text instead.
        await sql`
          INSERT INTO problem_test_cases (problem_id, position, args, expected)
          VALUES (${row.id}, ${index + 1}, ${JSON.stringify(test.args)}::text::jsonb, ${JSON.stringify(test.expected)}::text::jsonb)
        `;
      }
    });
  }
  logger.log(`Seeded ${problemBank.length} problems.`);
} finally {
  await sql.end();
}
