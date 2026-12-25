import { Inject, Injectable } from '@nestjs/common';
import { DATABASE, type Database } from '../../platform/database/database.js';
import type { Language } from '../problems/index.js';
import {
  type AcceptedCode,
  type FailedTest,
  failedTestSchema,
  type SubmissionDetail,
  type SubmissionStatus,
} from './submissions.dto.js';
import type { RunResult } from './code-runner/code-runner.js';

@Injectable()
export class SubmissionsRepository {
  constructor(@Inject(DATABASE) private readonly sql: Database) {}

  async create(submission: {
    userId: string;
    problemId: number;
    language: Language;
    code: string;
  }): Promise<{ id: string; status: SubmissionStatus }> {
    const [created] = await this.sql<
      { id: string; status: SubmissionStatus }[]
    >`
        INSERT INTO submissions (user_id, problem_id, language, code)
        VALUES (${submission.userId}::uuid, ${submission.problemId}, ${submission.language}::language, ${submission.code})
        RETURNING id, status
   `;
    return created;
  }

  // Takes 'running' too, so a retry or a crashed worker's job can pick the row up again.
  async markRunning(
    id: string,
  ): Promise<
    { problemId: number; language: Language; code: string } | undefined
  > {
    const [submission] = await this.sql<
      { problemId: number; language: Language; code: string }[]
    >`
      UPDATE submissions
      SET status = 'running', updated_at = now()
      WHERE id = ${id}::uuid AND status IN ('queued', 'running')
      RETURNING problem_id AS "problemId", language, code
    `;
    return submission;
  }

  // Only a running row takes a result, so a duplicate run can't overwrite a finished one.
  async markCompleted(
    id: string,
    result: RunResult,
    failedTest: FailedTest | null,
  ): Promise<void> {
    // ::text::jsonb: postgres.js would JSON-encode a jsonb parameter a second time, so Postgres parses the text.
    const failedTestJson =
      failedTest === null ? null : JSON.stringify(failedTest);
    await this.sql`
      UPDATE submissions
      SET status = 'completed',
          verdict = ${result.verdict}::verdict,
          passed_count = ${result.passedCount},
          total_count = ${result.totalCount},
          error_message = ${result.errorMessage},
          failed_test = ${failedTestJson}::text::jsonb,
          updated_at = now()
      WHERE id = ${id}::uuid AND status = 'running'
    `;
  }

  async markFailed(id: string): Promise<void> {
    await this.sql`
      UPDATE submissions
      SET status = 'failed', updated_at = now()
      WHERE id = ${id}::uuid AND status IN ('queued', 'running')
    `;
  }

  // The owner is part of the lookup, so another user's id finds nothing; there's no separate check to forget.
  async findById(
    id: string,
    userId: string,
  ): Promise<SubmissionDetail | undefined> {
    // failed_test comes back as text: SafeQL types jsonb as unknown, and this parses and checks it below.
    const [submission] = await this.sql<
      (Omit<SubmissionDetail, 'failedTest'> & { failedTest: string | null })[]
    >`
    SELECT id, status, verdict,
           passed_count AS "passedCount",
           total_count AS "totalCount",
           error_message AS "errorMessage",
           failed_test::text AS "failedTest"
    FROM submissions
    WHERE id = ${id}::uuid AND user_id = ${userId}::uuid
  `;
    if (!submission) {
      return undefined;
    }
    return {
      ...submission,
      failedTest:
        submission.failedTest === null
          ? null
          : failedTestSchema.parse(JSON.parse(submission.failedTest)),
    };
  }

  // Both reads below filter on verdict = 'accepted' and one user, which is exactly what the partial index holds.
  async findSolvedProblemIds(userId: string): Promise<number[]> {
    const rows = await this.sql<{ problemId: number }[]>`
      SELECT DISTINCT problem_id AS "problemId"
      FROM submissions
      WHERE user_id = ${userId}::uuid AND verdict = 'accepted'
    `;
    return rows.map((row) => row.problemId);
  }

  // DISTINCT ON keeps the first row of each language in ORDER BY order, which is the newest.
  async findLatestAcceptedCode(
    userId: string,
    problemId: number,
  ): Promise<AcceptedCode[]> {
    return this.sql<AcceptedCode[]>`
      SELECT DISTINCT ON (language) language, code
      FROM submissions
      WHERE user_id = ${userId}::uuid
        AND problem_id = ${problemId}
        AND verdict = 'accepted'
      ORDER BY language, created_at DESC
    `;
  }

  // Unfinished rows nothing has touched for a while; the reconciler asks BullMQ what became of their jobs.
  // Oldest first, so after an outage the submissions that have waited longest recover first.
  async findStuck(
    stuckAfterSeconds: number,
    limit: number,
  ): Promise<{ id: string }[]> {
    return this.sql<{ id: string }[]>`
      SELECT id
      FROM submissions
      WHERE status IN ('queued', 'running')
        AND updated_at < now() - make_interval(secs => ${stuckAfterSeconds})
      ORDER BY updated_at
      LIMIT ${limit}
    `;
  }
}
