import { Inject, Injectable } from '@nestjs/common';
import { DATABASE, type Database } from '../../platform/database/database.js';
import type { Language, ProblemDetail } from './problems.dto.js';
import type { JudgeSpec } from './problems.dto.js';
@Injectable()
export class ProblemsRepository {
  constructor(@Inject(DATABASE) private readonly sql: Database) {}

  // Selects public columns only, so reference_solution never leaves the database on this path.
  async findPublicBySlug(slug: string): Promise<ProblemDetail | undefined> {
    const [problem] = await this.sql<
      {
        id: number;
        slug: string;
        title: string;
        difficulty: 'easy' | 'medium' | 'hard';
        description: string;
      }[]
    >`
      SELECT id, slug, title, difficulty, description
      FROM problems
      WHERE slug = ${slug}
    `;
    if (!problem) {
      return undefined;
    }

    const languages = await this.sql<
      { language: 'javascript' | 'python'; starterCode: string }[]
    >`
      SELECT language, starter_code AS "starterCode"
      FROM problem_languages
      WHERE problem_id = ${problem.id}
      ORDER BY language
    `;

    return {
      slug: problem.slug,
      title: problem.title,
      difficulty: problem.difficulty,
      description: problem.description,
      languages,
    };
  }

  async findIdBySlugAndLanguage(
    slug: string,
    language: Language,
  ): Promise<number | undefined> {
    const [problem] = await this.sql<{ id: number }[]>`
    SELECT problems.id
    FROM problems
    JOIN problem_languages ON problem_languages.problem_id = problems.id
    WHERE problems.slug = ${slug} AND problem_languages.language = ${language}
    `;
    return problem?.id;
  }

  // For the judge only: test cases are secret, so no controller path may call this.
  async findJudgeSpec(problemId: number): Promise<JudgeSpec | undefined> {
    const [problem] = await this.sql<{ functionName: string }[]>`
      SELECT function_name AS "functionName"
      FROM problems
      WHERE id = ${problemId}
    `;
    if (!problem) {
      return undefined;
    }

    const tests = await this.sql<{ args: unknown; expected: unknown }[]>`
      SELECT args, expected
      FROM problem_test_cases
      WHERE problem_id = ${problemId}
      ORDER BY position
    `;

    return { functionName: problem.functionName, tests };
  }
}
