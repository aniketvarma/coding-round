import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import {
  CODE_RUNNER,
  type CodeRunner,
} from '../src/modules/submissions/index.js';
import { DATABASE, type Database } from '../src/platform/database/database.js';
import { createTestApp } from './app.js';
import {
  insertProblem,
  insertSignedInUser,
  insertTestCases,
  truncateProblems,
  truncateUsers,
} from './fixtures.js';

// Stands in for OnlineCompiler and reports a wrong answer on the second test, so the whole path runs:
// POST, the queue, the worker, the copy of the failing test, the database, and GET.
const wrongOnSecondTest: CodeRunner = {
  run: async (run) => ({
    verdict: 'wrong_answer',
    passedCount: 1,
    totalCount: run.tests.length,
    errorMessage: null,
    failedTest: { position: 2, output: '[2,1]', printed: 'checking 3' },
  }),
};

describe('judging a submission', () => {
  let app: INestApplication;
  let sql: Database;
  let ada: string;

  beforeAll(async () => {
    app = await createTestApp((builder) =>
      builder.overrideProvider(CODE_RUNNER).useValue(wrongOnSecondTest),
    );
    sql = app.get(DATABASE);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await truncateProblems(sql);
    await truncateUsers(sql);
    await insertProblem(sql, {
      slug: 'two-sum',
      title: 'Two Sum',
      difficulty: 'easy',
      paramNames: ['nums', 'target'],
      description: 'Find two numbers that add up to the target.',
      functionName: 'twoSum',
      languages: [
        {
          language: 'javascript',
          starterCode: 'function twoSum() {}',
          referenceSolution: 'SECRET-JS',
        },
      ],
    });
    await insertTestCases(sql, 'two-sum', [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
    ]);
    ada = await insertSignedInUser(sql, 'google-sub-ada');
  });

  // Polls the way the frontend does, until the worker has finished.
  async function waitUntilJudged(id: string): Promise<Record<string, unknown>> {
    for (let attempt = 0; attempt < 100; attempt++) {
      const response = await request(app.getHttpServer())
        .get(`/api/submissions/${id}`)
        .set('Cookie', ada);
      const submission = response.body.data;
      if (submission.status === 'completed' || submission.status === 'failed') {
        return submission;
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    throw new Error(`Submission ${id} wasn't judged within 10 seconds.`);
  }

  it("stores the first failing test with the problem's parameter names and expected answer", async () => {
    const created = await request(app.getHttpServer())
      .post('/api/submissions')
      .set('Cookie', ada)
      .send({
        problemSlug: 'two-sum',
        language: 'javascript',
        code: 'function twoSum(nums, target) { return [2, 1]; }',
      });

    expect(created.status).toBe(202);

    expect(await waitUntilJudged(created.body.data.id)).toEqual({
      id: created.body.data.id,
      status: 'completed',
      verdict: 'wrong_answer',
      passedCount: 1,
      totalCount: 2,
      errorMessage: null,
      failedTest: {
        position: 2,
        input: [
          { name: 'nums', value: [3, 2, 4] },
          { name: 'target', value: 6 },
        ],
        expected: [1, 2],
        output: '[2,1]',
        printed: 'checking 3',
      },
    });
  });
});
