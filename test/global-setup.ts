import { execFileSync } from 'node:child_process';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { ValkeyContainer } from '@testcontainers/valkey';
import type { TestProject } from 'vitest/node';

export default async function setup(project: TestProject) {
  // Both start at once; neither needs the other.
  const [postgres, redis] = await Promise.all([
    new PostgreSqlContainer('postgres:18-alpine').start(),
    new ValkeyContainer('valkey/valkey:8.1-alpine').start(),
  ]);
  // The container has no TLS, and dbmate requires it unless told otherwise.
  const databaseUrl = `${postgres.getConnectionUri()}?sslmode=disable`;

  // Reuses db:migrate so its list of migration folders stays the only one.
  execFileSync('npm', ['run', 'db:migrate'], {
    env: { ...process.env, DATABASE_URL: databaseUrl },
    stdio: 'inherit',
  });

  project.provide('databaseUrl', databaseUrl);
  project.provide('redisUrl', redis.getConnectionUrl());

  return async () => {
    await Promise.all([postgres.stop(), redis.stop()]);
  };
}

declare module 'vitest' {
  export interface ProvidedContext {
    databaseUrl: string;
    redisUrl: string;
  }
}
