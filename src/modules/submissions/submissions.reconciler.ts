import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import type { JobState, Queue } from 'bullmq';
import {
  JUDGE_JOB,
  type JudgeJobData,
  QueueTimeoutError,
  SUBMISSIONS_QUEUE,
  withQueueTimeout,
} from './submissions.queue.js';
import { SubmissionsRepository } from './submissions.repository.js';

const SWEEP_INTERVAL_MS = 30_000;
// Well past the normal insert-then-add, and short enough that a lost job waits about 90 s at most.
const STUCK_AFTER_SECONDS = 60;
// A long outage can strand thousands of rows, and the worker judges one at a time anyway.
const BATCH_SIZE = 100;

export type ReconcileAction =
  'requeue' | 'mark-failed' | 'leave' | 'leave-and-warn';

// The rules for a stuck row, from what BullMQ says about its job. Pure, so they can be tested without Redis.
export function decideReconcileAction(
  state: JobState | 'unknown' | undefined,
): ReconcileAction {
  switch (state) {
    // Never added (Redis was down during the POST), lost by Redis, or finished without its result saved.
    case undefined:
      return 'requeue';
    // BullMQ gave up, but the worker couldn't record that on the row.
    case 'failed':
      return 'mark-failed';
    // Alive, just slow: a busy queue, a retry wait, a rate-limit pause or a long run.
    case 'waiting':
    case 'delayed':
    case 'active':
    case 'prioritized':
      return 'leave';
    default:
      return 'leave-and-warn';
  }
}

// Compares unfinished rows with the queue's jobs and fixes any mismatch. The row records the work, so this can
// put back any job that Redis never got or lost. Re-adding is safe because every job's id is its submission's id.
@Injectable()
export class SubmissionsReconciler {
  private readonly logger = new Logger(SubmissionsReconciler.name);
  private sweeping = false;

  constructor(
    private readonly submissionsRepository: SubmissionsRepository,
    @InjectQueue(SUBMISSIONS_QUEUE)
    private readonly submissionsQueue: Queue<JudgeJobData>,
  ) {}

  @Interval(SWEEP_INTERVAL_MS)
  async sweep(): Promise<void> {
    // setInterval doesn't wait for the previous call, so a slow sweep would overlap the next one.
    if (this.sweeping) {
      return;
    }
    this.sweeping = true;
    try {
      await this.sweepOnce();
    } catch (error) {
      this.logger.error('Reconciler sweep failed', error);
    } finally {
      this.sweeping = false;
    }
  }

  private async sweepOnce(): Promise<void> {
    const stuck = await this.submissionsRepository.findStuck(
      STUCK_AFTER_SECONDS,
      BATCH_SIZE,
    );
    let failures = 0;
    let firstFailure: unknown;

    for (const { id } of stuck) {
      try {
        await this.reconcile(id);
      } catch (error) {
        // Redis isn't answering, so the other rows would only time out too; the next sweep tries again.
        if (error instanceof QueueTimeoutError) {
          this.logger.warn(`Reconciler stopped early: ${error.message}`);
          break;
        }
        // Caught per row, so one bad row can't block the ones behind it.
        failures += 1;
        firstFailure ??= error;
      }
    }

    if (failures > 0) {
      this.logger.error(
        `Reconciler couldn't check ${failures} of ${stuck.length} stuck submissions`,
        firstFailure,
      );
    }
  }

  private async reconcile(id: string): Promise<void> {
    const job = await withQueueTimeout(this.submissionsQueue.getJob(id));
    const state =
      job === undefined ? undefined : await withQueueTimeout(job.getState());

    switch (decideReconcileAction(state)) {
      case 'requeue':
        await withQueueTimeout(
          this.submissionsQueue.add(
            JUDGE_JOB,
            { submissionId: id },
            { jobId: id },
          ),
        );
        this.logger.warn(`Re-queued submission ${id}: Redis had no job for it`);
        return;
      case 'mark-failed':
        await this.submissionsRepository.markFailed(id);
        this.logger.warn(
          `Marked submission ${id} failed: BullMQ had given up on its job`,
        );
        return;
      case 'leave-and-warn':
        this.logger.warn(
          `Submission ${id} looks stuck, but its job is ${String(state)}`,
        );
        return;
      case 'leave':
        return;
    }
  }
}
