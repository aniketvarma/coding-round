import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { envSchema } from './platform/config/env.schema.js';
import { APP_PIPE, APP_INTERCEPTOR } from '@nestjs/core';
import {
  StandardSchemaValidationPipe,
  StandardSchemaSerializerInterceptor,
} from '@nestjs/common';
import { DatabaseModule } from './platform/database/database.module.js';
import { FrontendModule } from './platform/frontend/frontend.module.js';
import { HealthModule } from './platform/health/health.module.js';
import { ProblemsModule } from './modules/problems/index.js';
import { SubmissionsModule } from './modules/submissions/index.js';
import { QueueConnectionModule } from './platform/queue/queue-connection.module.js';
import { AuthModule } from './modules/auth/index.js';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // Tests get their settings from the test setup, never from a developer's .env.
      ignoreEnvFile: process.env.NODE_ENV === 'test',
      validationSchema: envSchema,
    }),
    // Once, here: each extra forRoot() would run every @Interval in the app one more time.
    ScheduleModule.forRoot(),
    DatabaseModule,
    HealthModule,
    ProblemsModule,
    SubmissionsModule,
    AuthModule,
    QueueConnectionModule,
    // Its catch-all route is added after the controllers' routes, so it only ever sees paths no controller claims.
    FrontendModule,
  ],
  controllers: [],

  providers: [
    { provide: APP_PIPE, useClass: StandardSchemaValidationPipe },
    { provide: APP_INTERCEPTOR, useClass: StandardSchemaSerializerInterceptor },
  ],
})
export class AppModule {}
