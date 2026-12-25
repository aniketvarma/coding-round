import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/index.js';
import { ProblemsModule } from '../problems/index.js';
import { SubmissionsController } from './submissions.controller.js';
import { SubmissionsRepository } from './submissions.repository.js';
import { SubmissionsService } from './submissions.service.js';
import { BullModule } from '@nestjs/bullmq';
import { SUBMISSIONS_QUEUE } from './submissions.queue.js';
import { SubmissionsProcessor } from './submissions.processor.js';
import { SubmissionsReconciler } from './submissions.reconciler.js';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../../platform/config/env.schema.js';
import { FakeCodeRunner } from './code-runner/fake-code-runner.js';
import { CODE_RUNNER, type CodeRunner } from './code-runner/code-runner.js';
import { OnlineCompilerRunner } from './code-runner/online-compiler-runner.js';

@Module({
  imports: [
    // Provides AuthService, which the AuthGuard on the controller needs.
    AuthModule,
    ProblemsModule,
    BullModule.registerQueue({
      name: SUBMISSIONS_QUEUE,
      defaultJobOptions: {
        // 1 try + 2 retries, 1 s then 2 s apart: rides out a network blip or a provider 5xx.
        attempts: 3,
        backoff: { type: 'exponential', delay: 1_000 },
        // The row keeps the result, so Redis doesn't need to keep finished jobs.
        removeOnComplete: true,
        // Keep the latest 1,000 failures in Redis for debugging.
        removeOnFail: 1_000,
      },
    }),
  ],
  controllers: [SubmissionsController],
  providers: [
    SubmissionsService,
    SubmissionsRepository,
    SubmissionsProcessor,
    SubmissionsReconciler,
    {
      provide: CODE_RUNNER,
      inject: [ConfigService],
      // Chosen once at boot from CODE_RUNNER; the processor only ever sees the CodeRunner interface.
      useFactory: (config: ConfigService<Env, true>): CodeRunner =>
        config.get('CODE_RUNNER', { infer: true }) === 'onlinecompiler'
          ? new OnlineCompilerRunner(config)
          : new FakeCodeRunner(),
    },
  ],
})
export class SubmissionsModule {}
