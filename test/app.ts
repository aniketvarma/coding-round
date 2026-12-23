import type { INestApplication } from '@nestjs/common';
import { AbstractLoader, ExpressLoader } from '@nestjs/serve-static';
import { Test, type TestingModuleBuilder } from '@nestjs/testing';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';

// Lets a test swap one provider, such as the database, while keeping the rest of the production wiring.
export async function createTestApp(
  customize: (builder: TestingModuleBuilder) => TestingModuleBuilder = (
    builder,
  ) => builder,
): Promise<INestApplication> {
  const moduleRef = await customize(
    Test.createTestingModule({ imports: [AppModule] })
      // serve-static picks its loader when providers are created. A testing module creates them before the
      // app has an HTTP server, so it would pick the loader that serves nothing. NestFactory.create, in
      // main.ts, creates the server first and gets this Express loader on its own.
      .overrideProvider(AbstractLoader)
      .useClass(ExpressLoader),
  ).compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}
