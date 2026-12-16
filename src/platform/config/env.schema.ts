import { z } from 'zod';

export const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    DATABASE_URL: z.url({
      protocol: /^postgres(ql)?$/,
      error: 'Must be a postgres:// or postgresql:// URL.',
    }),
    REDIS_URL: z.url({
      protocol: /^rediss?$/,
      error: 'Must be a redis:// or rediss:// URL.',
    }),
    CORS_ORIGINS: z
      .string()
      .default('http://localhost:5173')
      .transform((value) =>
        value
          .split(',')
          .map((origin) => origin.trim())
          .filter((origin) => origin.length > 0),
      ),
    // No default: an environment that forgets it fails to boot, instead of quietly accepting every submission.
    CODE_RUNNER: z.enum(['fake', 'onlinecompiler']),
    ONLINECOMPILER_API_KEY: z.string().min(1).optional(),
    // From the OAuth client in the Google Console. No defaults: without them nobody can log in.
    GOOGLE_CLIENT_ID: z.string().min(1),
    GOOGLE_CLIENT_SECRET: z.string().min(1),
    // Google refuses the login unless this matches a redirect URI on the client exactly.
    GOOGLE_REDIRECT_URI: z.url({
      protocol: /^https?$/,
      error: 'Must be an http:// or https:// URL.',
    }),
    // Where the browser lands after logging in: the frontend, or /auth/me until there is one.
    LOGIN_REDIRECT_URL: z.url({
      protocol: /^https?$/,
      error: 'Must be an http:// or https:// URL.',
    }),
  })
  .superRefine((env, ctx) => {
    if (env.CODE_RUNNER === 'onlinecompiler' && !env.ONLINECOMPILER_API_KEY) {
      ctx.addIssue({
        code: 'custom',
        path: ['ONLINECOMPILER_API_KEY'],
        message: 'Required when CODE_RUNNER is onlinecompiler.',
      });
    }
  });

export type Env = z.infer<typeof envSchema>;
