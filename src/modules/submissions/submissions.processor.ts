import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject, Logger } from '@nestjs/common';
import type { Job } from 'bullmq';
import { CODE_RUNNER, type CodeRunner } from './code-runner/code-runner.js';
import { type JudgeJobData, SUBMISSIONS_QUEUE } from './submissions.queue.js';
import { SubmissionsRepository } from './submissions.repository.js';

// One job at a time: a single submission's tests already fill all 4 of the provider's run slots.
@Processor(SUBMISSIONS_QUEUE, { concurrency: 1 })
export class SubmissionsProcessor extends WorkerHost {
  private readonly logger = new Logger(SubmissionsProcessor.name);

  constructor(
    private readonly submissionsRepository: SubmissionsRepository,
    @Inject(CODE_RUNNER) private readonly codeRunner: CodeRunner,
  ) {
    super();
  }

  async process(job: Job<JudgeJobData>): Promise<void> {
    const { submissionId } = job.data;

    const submission =
      await this.submissionsRepository.markRunning(submissionId);
    // Already completed or failed, so this is a duplicate job.
    if (!submission) {
      return;
    }

    const result = await this.codeRunner.run(submission);
    await this.submissionsRepository.markCompleted(submissionId, result);
  }

  // BullMQ emits this after every failed attempt; finishedOn is set only once it has given up.
  @OnWorkerEvent('failed')
  async onFailed(
    job: Job<JudgeJobData> | undefined,
    error: Error,
  ): Promise<void> {
    if (!job?.finishedOn) {
      return;
    }
    const { submissionId } = job.data;
    this.logger.error(`Submission ${submissionId} failed: ${error.message}`);
    // BullMQ doesn't await event handlers, so an error escaping here would be unhandled and crash the process.
    try {
      await this.submissionsRepository.markFailed(submissionId);
    } catch (markError) {
      this.logger.error(
        `Could not mark submission ${submissionId} failed`,
        markError,
      );
    }
  }
}
