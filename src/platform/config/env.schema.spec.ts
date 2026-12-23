import { databaseEnvSchema, envSchema } from './env.schema.js';

const validEnv = {
  DATABASE_URL: 'postgres://postgres:postgres@localhost:5432/mock_interview',
  REDIS_URL: 'redis://localhost:6379',
  CODE_RUNNER: 'fake',
  GOOGLE_CLIENT_ID: 'test-client-id',
  GOOGLE_CLIENT_SECRET: 'test-client-secret',
  GOOGLE_REDIRECT_URI: 'http://localhost:5173/api/auth/google/callback',
  LOGIN_REDIRECT_URL: 'http://localhost:5173/',
};

function failingPaths(input: Record<string, string>): string[] {
  const result = envSchema.safeParse(input);
  return result.success
    ? []
    : result.error.issues.map((issue) => issue.path.join('.'));
}

describe('envSchema', () => {
  describe('rejects', () => {
    it('a missing DATABASE_URL', () => {
      expect(failingPaths({})).toContain('DATABASE_URL');
    });

    it('a DATABASE_URL that is not a Postgres URL', () => {
      expect(
        failingPaths({ DATABASE_URL: 'mysql://root@localhost:3306/app' }),
      ).toContain('DATABASE_URL');
    });

    it('a PORT outside 1-65535', () => {
      expect(failingPaths({ ...validEnv, PORT: '70000' })).toContain('PORT');
    });

    it('a missing REDIS_URL', () => {
      expect(failingPaths({ DATABASE_URL: validEnv.DATABASE_URL })).toContain(
        'REDIS_URL',
      );
    });

    it('a REDIS_URL that is not a Redis URL', () => {
      expect(
        failingPaths({ ...validEnv, REDIS_URL: 'http://localhost:6379' }),
      ).toContain('REDIS_URL');
    });

    it('a missing CODE_RUNNER', () => {
      const { CODE_RUNNER: _, ...withoutRunner } = validEnv;
      expect(failingPaths(withoutRunner)).toContain('CODE_RUNNER');
    });

    it('an unknown CODE_RUNNER', () => {
      expect(failingPaths({ ...validEnv, CODE_RUNNER: 'judge0' })).toContain(
        'CODE_RUNNER',
      );
    });

    it('the onlinecompiler runner without an API key', () => {
      expect(
        failingPaths({ ...validEnv, CODE_RUNNER: 'onlinecompiler' }),
      ).toContain('ONLINECOMPILER_API_KEY');
    });
  });

  describe('accepts', () => {
    it('a minimal environment and fills in the defaults', () => {
      expect(envSchema.parse(validEnv)).toEqual({
        ...validEnv,
        NODE_ENV: 'development',
        PORT: 3000,
        CORS_ORIGINS: ['http://localhost:5173'],
        FRONTEND_DIR: 'frontend/dist',
      });
    });

    it('a postgresql:// URL, a numeric PORT string and several CORS origins', () => {
      const env = envSchema.parse({
        ...validEnv,
        DATABASE_URL: 'postgresql://app:secret@db:5432/app',
        REDIS_URL: 'redis://redis:6379',
        PORT: '8080',
        CORS_ORIGINS: 'http://localhost:5173, https://app.example.com',
      });

      expect(env.PORT).toBe(8080);
      expect(env.CORS_ORIGINS).toEqual([
        'http://localhost:5173',
        'https://app.example.com',
      ]);
    });

    it('the onlinecompiler runner with an API key', () => {
      const env = envSchema.parse({
        ...validEnv,
        CODE_RUNNER: 'onlinecompiler',
        ONLINECOMPILER_API_KEY: 'test-key',
      });

      expect(env.CODE_RUNNER).toBe('onlinecompiler');
      expect(env.ONLINECOMPILER_API_KEY).toBe('test-key');
    });
  });
});

describe('databaseEnvSchema', () => {
  it('accepts DATABASE_URL alone, without the Google or Redis settings', () => {
    expect(
      databaseEnvSchema.parse({ DATABASE_URL: validEnv.DATABASE_URL }),
    ).toEqual({ DATABASE_URL: validEnv.DATABASE_URL });
  });

  it('still rejects a DATABASE_URL that is not a Postgres URL', () => {
    expect(
      databaseEnvSchema.safeParse({
        DATABASE_URL: 'mysql://root@localhost:3306/app',
      }).success,
    ).toBe(false);
  });
});
