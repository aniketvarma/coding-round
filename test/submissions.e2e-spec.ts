import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DATABASE, type Database } from '../src/platform/database/database.js';
import { createTestApp } from './app.js';
import {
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
  ],
};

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
    ada = await insertSignedInUser(sql, 'google-sub-ada');
    bob = await insertSignedInUser(sql, 'google-sub-bob');
  });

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

  it('answers 400 for an id that is not a UUID', async () => {
    const response = await read(ada, 'not-a-uuid');

    expect(response.status).toBe(400);
  });
});
