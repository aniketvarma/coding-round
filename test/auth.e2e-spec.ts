import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import {
  GOOGLE_CLIENT,
  type GoogleClient,
  type GoogleProfile,
} from '../src/modules/auth/index.js';
import { DATABASE, type Database } from '../src/platform/database/database.js';
import { createTestApp } from './app.js';
import { truncateUsers } from './fixtures.js';

const GOOD_CODE = 'good-code';

// LOGIN_REDIRECT_URL, as setup-env.ts sets it.
const LOGIN_REDIRECT_URL = 'http://localhost:5173/';

const ada: GoogleProfile = {
  googleSub: 'google-sub-ada',
  email: 'ada@example.com',
  name: 'Ada Lovelace',
};

const fakeGoogle: GoogleClient = {
  // Any URL works: no test follows it to Google.
  signInUrl: (state) => `https://google.test/signin?state=${state}`,
  // Only GOOD_CODE works, so a test makes Google refuse a sign-in by sending any other code.
  exchangeCode: async (code) => (code === GOOD_CODE ? ada : undefined),
};

// The 'name=value' part of a cookie the response sets: exactly what a browser would send back.
function cookieFrom(response: request.Response, name: string): string {
  const cookie = response
    .get('Set-Cookie')
    ?.find((entry) => entry.startsWith(`${name}=`));
  // Fails here with a clear message, instead of a confusing 400 or 401 one request later.
  if (cookie === undefined) {
    throw new Error(`The response set no ${name} cookie`);
  }
  return cookie.split(';')[0];
}

describe('auth', () => {
  let app: INestApplication;
  let sql: Database;

  beforeAll(async () => {
    app = await createTestApp((builder) =>
      builder.overrideProvider(GOOGLE_CLIENT).useValue(fakeGoogle),
    );
    sql = app.get(DATABASE);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await truncateUsers(sql);
  });

  // The browser's first step: the server picks a state and keeps a copy in a cookie.
  async function startLogin(): Promise<{ state: string; stateCookie: string }> {
    const response = await request(app.getHttpServer()).get('/api/auth/google');
    const stateCookie = cookieFrom(response, 'oauth_state');
    return { state: stateCookie.slice('oauth_state='.length), stateCookie };
  }

  // Google's redirect back to us, carrying the code and the state.
  function callback(
    query: { code: string; state: string },
    stateCookie: string,
  ): request.Test {
    return request(app.getHttpServer())
      .get('/api/auth/google/callback')
      .query(query)
      .set('Cookie', stateCookie);
  }

  // A whole sign-in, for tests that only need to be signed in. Returns the session cookie.
  async function signIn(): Promise<string> {
    const { state, stateCookie } = await startLogin();
    const response = await callback({ code: GOOD_CODE, state }, stateCookie);
    return cookieFrom(response, 'session');
  }

  // The tests send cookies by hand, so only this check catches a Path the browser wouldn't send to the callback.
  it('scopes the state cookie to the Google routes under /api', async () => {
    const response = await request(app.getHttpServer()).get('/api/auth/google');

    const stateCookie = response
      .get('Set-Cookie')
      ?.find((entry) => entry.startsWith('oauth_state='));
    expect(stateCookie).toContain('Path=/api/auth/google;');
  });

  it('answers 401 on /api/auth/me without a session cookie', async () => {
    const response = await request(app.getHttpServer()).get('/api/auth/me');

    expect(response.status).toBe(401);
  });

  it('signs in with a good code, then /api/auth/me answers 200 with the user', async () => {
    const { state, stateCookie } = await startLogin();

    const response = await callback({ code: GOOD_CODE, state }, stateCookie);

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe(LOGIN_REDIRECT_URL);

    const me = await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', cookieFrom(response, 'session'));

    expect(me.status).toBe(200);
    // toEqual, not toMatchObject: any extra field, such as googleSub, fails the test.
    expect(me.body).toEqual({
      data: { id: expect.any(String), email: ada.email, name: ada.name },
    });
  });

  it('answers 400 when the state does not match the cookie', async () => {
    const { stateCookie } = await startLogin();

    // A good code, so only the state can be the reason for the 400.
    const response = await callback(
      { code: GOOD_CODE, state: 'some-other-state' },
      stateCookie,
    );

    expect(response.status).toBe(400);
  });

  it('answers 400 when Google refuses the code', async () => {
    const { state, stateCookie } = await startLogin();

    // The right state, so only the refused code can be the reason for the 400.
    const response = await callback(
      { code: 'refused-code', state },
      stateCookie,
    );

    expect(response.status).toBe(400);
  });

  it('logs out, after which the same cookie answers 401', async () => {
    const sessionCookie = await signIn();

    const logout = await request(app.getHttpServer())
      .post('/api/auth/logout')
      .set('Cookie', sessionCookie);

    expect(logout.status).toBe(204);

    const me = await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', sessionCookie);

    expect(me.status).toBe(401);
  });
});
