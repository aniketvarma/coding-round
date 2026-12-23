import { inject } from 'vitest';

// Runs before each test file's imports, because AppModule reads process.env the moment it's imported.
process.env.DATABASE_URL = inject('databaseUrl');
process.env.REDIS_URL = inject('redisUrl');
// Tests never call the real provider: no key, no quota, same result every run.
process.env.CODE_RUNNER = 'fake';
// Tests never sign in through the real Google, so these only have to pass validation.
process.env.GOOGLE_CLIENT_ID = 'test-client-id';
process.env.GOOGLE_CLIENT_SECRET = 'test-client-secret';
process.env.GOOGLE_REDIRECT_URI =
  'http://localhost:5173/api/auth/google/callback';
process.env.LOGIN_REDIRECT_URL = 'http://localhost:5173/';
// A tiny stand-in for the built frontend, so tests check how Nest serves one without building the real thing.
process.env.FRONTEND_DIR = 'test/fixtures/frontend';
