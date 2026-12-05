import { Module } from '@nestjs/common';
import { ProblemsModule } from '../problems/index.js';
import { SubmissionsController } from './submissions.controller.js';
import { SubmissionsRepository } from './submissions.repository.js';
import { SubmissionsService } from './submissions.service.js';
import { BullModule } from '@nestjs/bullmq';
import { SUBMISSIONS_QUEUE } from './submissions.queue.js';
import { SubmissionsProcessor } from './submissions.processor.js';
import { FakeCodeRunner } from './code-runner/fake-code-runner.js';
import { CODE_RUNNER } from './code-runner/code-runner.js';

@Module({
  imports: [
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
    { provide: CODE_RUNNER, useClass: FakeCodeRunner },
  ],
})
export class SubmissionsModule {}
