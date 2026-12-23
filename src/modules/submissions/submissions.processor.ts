import {
  InjectQueue,
  OnWorkerEvent,
  Processor,
  WorkerHost,
} from '@nestjs/bullmq';
import { Inject, Logger } from '@nestjs/common';
import {
  type Job,
  type Queue,
  RateLimitError,
  UnrecoverableError,
} from 'bullmq';
import { ProblemsService } from '../problems/index.js';
import {
  CODE_RUNNER,
  type CodeRunner,
  type RunRequest,
  type RunResult,
  RunnerRateLimitedError,
  RunnerRejectedError,
} from './code-runner/code-runner.js';
import { snapshotFailedTest } from './failed-test.js';
import { type JudgeJobData, SUBMISSIONS_QUEUE } from './submissions.queue.js';
import { SubmissionsRepository } from './submissions.repository.js';

// One job at a time: a single submission's tests already fill all 4 of the provider's run slots.
@Processor(SUBMISSIONS_QUEUE, { concurrency: 1 })
export class SubmissionsProcessor extends WorkerHost {
  private readonly logger = new Logger(SubmissionsProcessor.name);

  constructor(
    private readonly submissionsRepository: SubmissionsRepository,
    private readonly problemsService: ProblemsService,
    @Inject(CODE_RUNNER) private readonly codeRunner: CodeRunner,
    @InjectQueue(SUBMISSIONS_QUEUE)
    private readonly submissionsQueue: Queue<JudgeJobData>,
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

    const spec = await this.problemsService.findJudgeSpec(submission.problemId);
    // Retrying can't add test cases, so fail now instead of three times.
    if (!spec || spec.tests.length === 0) {
      throw new UnrecoverableError(
        `Problem ${submission.problemId} has no test cases.`,
      );
    }

    const result = await this.runCode({
      submissionId,
      language: submission.language,
      code: submission.code,
      functionName: spec.functionName,
      tests: spec.tests,
    });
    await this.submissionsRepository.markCompleted(
      submissionId,
      result,
      snapshotFailedTest(spec, result.failedTest),
    );
  }

  // Turns the runner's errors into BullMQ's: wait out a rate limit without using up a retry, and never retry a rejection.
  private async runCode(request: RunRequest): Promise<RunResult> {
    try {
      return await this.codeRunner.run(request);
    } catch (error) {
      if (error instanceof RunnerRateLimitedError) {
        // The provider's limit is per account, so the whole queue waits; this job goes back to waiting.
        await this.submissionsQueue.rateLimit(error.retryAfterMs);
        throw new RateLimitError();
      }
      if (error instanceof RunnerRejectedError) {
        throw new UnrecoverableError(error.message);
      }
      throw error;
    }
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
