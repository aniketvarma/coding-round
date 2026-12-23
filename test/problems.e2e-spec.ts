import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DATABASE, type Database } from '../src/platform/database/database.js';
import { createTestApp } from './app.js';
import {
  insertProblem,
  type ProblemFixture,
  truncateProblems,
} from './fixtures.js';

// Python is stored first, so JavaScript can only come first in the response because of the query's ORDER BY.
const twoSum: ProblemFixture = {
  slug: 'two-sum',
  functionName: 'twoSum',
  title: 'Two Sum',
  difficulty: 'easy',
  topic: 'arrays_hashing',
  description: 'Find two numbers that add up to the target.',
  languages: [
    {
      language: 'python',
      starterCode: 'def two_sum(): pass',
      referenceSolution: 'SECRET-PY',
    },
    {
      language: 'javascript',
      starterCode: 'function twoSum() {}',
      referenceSolution: 'SECRET-JS',
    },
  ],
};

// A second problem, so a query that ignores the slug or problem_id returns rows that don't belong.
const validParentheses: ProblemFixture = {
  slug: 'valid-parentheses',
  functionName: 'isValid',
  title: 'Valid Parentheses',
  difficulty: 'medium',
  topic: 'stack',
  description: 'Check that every bracket is closed.',
  languages: [
    {
      language: 'python',
      starterCode: 'def is_valid(): pass',
      referenceSolution: 'SECRET-VP',
    },
  ],
};

// Same topic as Two Sum, so the list test can check the order inside a topic.
const containsDuplicate: ProblemFixture = {
  slug: 'contains-duplicate',
  functionName: 'containsDuplicate',
  title: 'Contains Duplicate',
  difficulty: 'easy',
  topic: 'arrays_hashing',
  description: 'Check whether any value repeats.',
  languages: [
    {
      language: 'python',
      starterCode: 'def contains_duplicate(): pass',
      referenceSolution: 'SECRET-CD',
    },
  ],
};

describe('GET /api/problems/:slug', () => {
  let app: INestApplication;
  let sql: Database;

  beforeAll(async () => {
    app = await createTestApp();
    sql = app.get(DATABASE);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await truncateProblems(sql);
  });

  it('returns the problem with only its own languages, JavaScript first', async () => {
    await insertProblem(sql, twoSum);
    await insertProblem(sql, validParentheses);

    const response = await request(app.getHttpServer()).get(
      '/api/problems/two-sum',
    );

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: {
        slug: 'two-sum',
        title: 'Two Sum',
        difficulty: 'easy',
        topic: 'arrays_hashing',
        description: 'Find two numbers that add up to the target.',
        languages: [
          { language: 'javascript', starterCode: 'function twoSum() {}' },
          { language: 'python', starterCode: 'def two_sum(): pass' },
        ],
      },
    });
    expect(response.text).not.toContain('SECRET');
  });

  it('returns 404 for a slug that is not in the database', async () => {
    await insertProblem(sql, validParentheses);

    const response = await request(app.getHttpServer()).get(
      '/api/problems/two-sum',
    );

    expect(response.status).toBe(404);
  });

  it('returns 400 for a malformed slug', async () => {
    const response = await request(app.getHttpServer()).get(
      '/api/problems/Two-Sum',
    );

    expect(response.status).toBe(400);
  });
});

describe('GET /api/problems', () => {
  let app: INestApplication;
  let sql: Database;

  beforeAll(async () => {
    app = await createTestApp();
    sql = app.get(DATABASE);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await truncateProblems(sql);
  });

  it('lists every problem by topic, then in the order added, with only slug, title, difficulty and topic', async () => {
    // Added in neither topic order nor alphabetical order: Valid Parentheses (stack) first, then two Arrays &
    // Hashing problems with Two Sum added before Contains Duplicate.
    await insertProblem(sql, validParentheses);
    await insertProblem(sql, twoSum);
    await insertProblem(sql, containsDuplicate);

    const response = await request(app.getHttpServer()).get('/api/problems');

    expect(response.status).toBe(200);
    // toEqual, not toMatchObject: a description, starter code or solution in a row fails the test.
    expect(response.body).toEqual({
      data: [
        {
          slug: 'two-sum',
          title: 'Two Sum',
          difficulty: 'easy',
          topic: 'arrays_hashing',
        },
        {
          slug: 'contains-duplicate',
          title: 'Contains Duplicate',
          difficulty: 'easy',
          topic: 'arrays_hashing',
        },
        {
          slug: 'valid-parentheses',
          title: 'Valid Parentheses',
          difficulty: 'medium',
          topic: 'stack',
        },
      ],
    });
  });

  it('returns an empty list when there are no problems', async () => {
    const response = await request(app.getHttpServer()).get('/api/problems');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: [] });
  });
});
