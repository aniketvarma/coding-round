import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DATABASE, type Database } from '../src/platform/database/database.js';
import { createTestApp } from './app.js';
import {
  insertJudgedSubmission,
  insertProblem,
  insertSignedInUser,
  type ProblemFixture,
  truncateProblems,
  truncateUsers,
} from './fixtures.js';

const twoSum: ProblemFixture = {
  slug: 'two-sum',
  title: 'Two Sum',
  difficulty: 'easy',
  description: 'Find two numbers that add up to the target.',
  functionName: 'twoSum',
  languages: [
    {
      language: 'javascript',
      starterCode: 'function twoSum() {}',
      referenceSolution: 'SECRET-JS',
    },
    {
      language: 'python',
      starterCode: 'def two_sum(): pass',
      referenceSolution: 'SECRET-PY',
    },
  ],
};

// A second problem, so the solved list has something to leave out.
const validParentheses: ProblemFixture = {
  slug: 'valid-parentheses',
  title: 'Valid Parentheses',
  difficulty: 'easy',
  description: 'Check that every bracket is closed.',
  functionName: 'isValid',
  languages: [
    {
      language: 'python',
      starterCode: 'def is_valid(): pass',
      referenceSolution: 'SECRET-VP',
    },
  ],
};

const ADA = 'google-sub-ada';
const BOB = 'google-sub-bob';

const validBody = {
  problemSlug: 'two-sum',
  language: 'javascript',
  code: 'function twoSum() { return [0, 1]; }',
};

describe('submissions', () => {
  let app: INestApplication;
  let sql: Database;
  // Session cookies for two different people, so a test can check one can't see the other's work.
  let ada: string;
  let bob: string;

  beforeAll(async () => {
    app = await createTestApp();
    sql = app.get(DATABASE);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await truncateProblems(sql);
    await truncateUsers(sql);
    await insertProblem(sql, twoSum);
    await insertProblem(sql, validParentheses);
    ada = await insertSignedInUser(sql, ADA);
    bob = await insertSignedInUser(sql, BOB);
  });

  // Defaults for the fields most tests don't care about. Returns the submission's id.
  function judged(submission: {
    googleSub: string;
    problemSlug: string;
    verdict: 'accepted' | 'wrong_answer';
    language?: 'javascript' | 'python';
    code?: string;
    minutesAgo?: number;
    failedTest?: object;
  }): Promise<string> {
    return insertJudgedSubmission(sql, {
      language: 'javascript',
      code: 'some code',
      minutesAgo: 0,
      ...submission,
    });
  }

  function submit(cookie: string, body: object = validBody): request.Test {
    return request(app.getHttpServer())
      .post('/api/submissions')
      .set('Cookie', cookie)
      .send(body);
  }

  function read(cookie: string, id: string): request.Test {
    return request(app.getHttpServer())
      .get(`/api/submissions/${id}`)
      .set('Cookie', cookie);
  }

  it('answers 401 to a POST without a session cookie', async () => {
    // A valid body, so only the missing session can be the reason for the 401.
    const response = await request(app.getHttpServer())
      .post('/api/submissions')
      .send(validBody);

    expect(response.status).toBe(401);
  });

  it('accepts a submission with 202 and a Location, and its owner can read it', async () => {
    const response = await submit(ada);

    expect(response.status).toBe(202);
    expect(response.body).toEqual({
      data: { id: expect.any(String), status: 'queued' },
    });
    const { id } = response.body.data;
    expect(response.headers.location).toBe(`/api/submissions/${id}`);

    const own = await read(ada, id);

    expect(own.status).toBe(200);
    // Only the id: the worker is judging it right now, so the status can be any step.
    expect(own.body).toMatchObject({ data: { id } });
  });

  it('answers 422 for a problem that does not exist', async () => {
    const response = await submit(ada, {
      ...validBody,
      problemSlug: 'no-such-problem',
    });

    expect(response.status).toBe(422);
  });

  it("answers 404 when someone reads another user's submission", async () => {
    const { id } = (await submit(ada)).body.data;

    // Ada can read it, so Bob's 404 can only come from the owner check, not a missing row.
    expect((await read(ada, id)).status).toBe(200);
    expect((await read(bob, id)).status).toBe(404);
  });

  it('shows the first failing test of a judged submission, as stored when it was judged', async () => {
    const failedTest = {
      position: 2,
      input: [
        { name: 'nums', value: [3, 2, 4] },
        { name: 'target', value: 6 },
      ],
      expected: [1, 2],
      output: '[2,1]',
      printed: 'checking 3',
    };
    const id = await judged({
      googleSub: ADA,
      problemSlug: 'two-sum',
      verdict: 'wrong_answer',
      failedTest,
    });

    const response = await read(ada, id);

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      status: 'completed',
      verdict: 'wrong_answer',
      failedTest,
    });
  });

  it('has no failing test for an accepted submission', async () => {
    const id = await judged({
      googleSub: ADA,
      problemSlug: 'two-sum',
      verdict: 'accepted',
    });

    const response = await read(ada, id);

    expect(response.status).toBe(200);
    expect(response.body.data.failedTest).toBeNull();
  });

  it('answers 400 for an id that is not a UUID', async () => {
    const response = await read(ada, 'not-a-uuid');

    expect(response.status).toBe(400);
  });

  describe('GET /api/submissions/solved', () => {
    function solved(cookie: string): request.Test {
      return request(app.getHttpServer())
        .get('/api/submissions/solved')
        .set('Cookie', cookie);
    }

    it('answers 401 without a session cookie', async () => {
      const response = await request(app.getHttpServer()).get(
        '/api/submissions/solved',
      );

      expect(response.status).toBe(401);
    });

    it('lists each problem with an accepted submission once, ignoring failed attempts and other people', async () => {
      // Accepted twice, so a missing DISTINCT would list two-sum twice.
      await judged({
        googleSub: ADA,
        problemSlug: 'two-sum',
        verdict: 'accepted',
      });
      await judged({
        googleSub: ADA,
        problemSlug: 'two-sum',
        verdict: 'accepted',
        language: 'python',
      });
      // Attempted but never accepted: not solved.
      await judged({
        googleSub: ADA,
        problemSlug: 'valid-parentheses',
        verdict: 'wrong_answer',
        language: 'python',
      });
      // Bob solved it, which must not count for Ada.
      await judged({
        googleSub: BOB,
        problemSlug: 'valid-parentheses',
        verdict: 'accepted',
        language: 'python',
      });

      const response = await solved(ada);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: [{ problemSlug: 'two-sum' }] });
    });

    it('returns an empty list for someone who has solved nothing', async () => {
      const response = await solved(bob);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: [] });
    });
  });

  describe('GET /api/submissions/accepted', () => {
    function accepted(cookie: string, problemSlug: string): request.Test {
      return request(app.getHttpServer())
        .get('/api/submissions/accepted')
        .query({ problemSlug })
        .set('Cookie', cookie);
    }

    it('answers 401 without a session cookie', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/submissions/accepted')
        .query({ problemSlug: 'two-sum' });

      expect(response.status).toBe(401);
    });

    it('returns the newest accepted code in each language, skipping newer failures and other people', async () => {
      await judged({
        googleSub: ADA,
        problemSlug: 'two-sum',
        verdict: 'accepted',
        code: 'old-js',
        minutesAgo: 30,
      });
      await judged({
        googleSub: ADA,
        problemSlug: 'two-sum',
        verdict: 'accepted',
        code: 'new-js',
        minutesAgo: 20,
      });
      // Newer than new-js but wrong, so the editor must not open on it.
      await judged({
        googleSub: ADA,
        problemSlug: 'two-sum',
        verdict: 'wrong_answer',
        code: 'broken-js',
        minutesAgo: 10,
      });
      await judged({
        googleSub: ADA,
        problemSlug: 'two-sum',
        verdict: 'accepted',
        language: 'python',
        code: 'ada-py',
        minutesAgo: 40,
      });
      // The newest accepted code of all, but Bob's, so it must never reach Ada.
      await judged({
        googleSub: BOB,
        problemSlug: 'two-sum',
        verdict: 'accepted',
        code: 'bob-js',
        minutesAgo: 1,
      });

      const response = await accepted(ada, 'two-sum');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        data: [
          { language: 'javascript', code: 'new-js' },
          { language: 'python', code: 'ada-py' },
        ],
      });
    });

    it('returns an empty list for a problem the person has not solved', async () => {
      await judged({
        googleSub: ADA,
        problemSlug: 'two-sum',
        verdict: 'wrong_answer',
      });

      const response = await accepted(ada, 'two-sum');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: [] });
    });

    it('answers 404 for a problem that does not exist', async () => {
      const response = await accepted(ada, 'no-such-problem');

      expect(response.status).toBe(404);
    });

    it('answers 400 for a malformed or missing problemSlug', async () => {
      expect((await accepted(ada, 'Two-Sum')).status).toBe(400);

      const missing = await request(app.getHttpServer())
        .get('/api/submissions/accepted')
        .set('Cookie', ada);

      expect(missing.status).toBe(400);
    });
  });
});
