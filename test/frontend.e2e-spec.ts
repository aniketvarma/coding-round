import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp } from './app.js';

// setup-env.ts points FRONTEND_DIR at test/fixtures/frontend: an index.html and one hashed asset.
const PAGE_MARKER = 'frontend-fixture';

describe('serving the frontend', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  function get(path: string): request.Test {
    return request(app.getHttpServer()).get(path);
  }

  it('serves index.html at / and makes browsers check for a newer one on every visit', async () => {
    const response = await get('/');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/html');
    expect(response.text).toContain(PAGE_MARKER);
    expect(response.headers['cache-control']).toBe('no-cache');
  });

  it('answers an app path such as /problems/two-sum with index.html, so a refresh still loads the app', async () => {
    const response = await get('/problems/two-sum');

    expect(response.status).toBe(200);
    expect(response.text).toContain(PAGE_MARKER);
    expect(response.headers['cache-control']).toBe('no-cache');
  });

  it('lets browsers keep a hashed asset for a year', async () => {
    const response = await get('/assets/app-3f9a1c.js');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('javascript');
    expect(response.headers['cache-control']).toBe(
      'public, max-age=31536000, immutable',
    );
  });

  it('answers 404, not the page, for an asset that does not exist', async () => {
    const response = await get('/assets/app-000000.js');

    expect(response.status).toBe(404);
    expect(response.text).not.toContain(PAGE_MARKER);
  });

  it('answers an unknown API path with a JSON 404, not the page', async () => {
    const response = await get('/api/no-such-route');

    expect(response.status).toBe(404);
    expect(response.headers['content-type']).toContain('application/json');
  });

  it('keeps /health outside /api, answering with JSON', async () => {
    const response = await get('/health');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('application/json');
  });
});
