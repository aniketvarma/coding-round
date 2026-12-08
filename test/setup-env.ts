import { inject } from 'vitest';

// Runs before each test file's imports, because AppModule reads process.env the moment it's imported.
process.env.DATABASE_URL = inject('databaseUrl');
process.env.REDIS_URL = inject('redisUrl');
// Tests never call the real provider: no key, no quota, same result every run.
process.env.CODE_RUNNER = 'fake';
