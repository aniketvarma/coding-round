export const SUBMISSIONS_QUEUE = 'submissions';
export const JUDGE_JOB = 'judge';

// Only the id: the worker reads everything else from the row, so Postgres stays the one source of truth.
export type JudgeJobData = { submissionId: string };

// Redis answers in milliseconds. While it's down, BullMQ waits for it to come back instead of failing,
// so a caller that mustn't wait, such as a request or a reconciler sweep, gives up after this long.
const QUEUE_CALL_TIMEOUT_MS = 2_000;

export class QueueTimeoutError extends Error {
  constructor() {
    super(`Redis didn't answer within ${QUEUE_CALL_TIMEOUT_MS} ms`);
    this.name = 'QueueTimeoutError';
  }
}

// Turning off BullMQ's offline queue would make calls fail fast too, but the worker shares this
// connection and should keep waiting for Redis. The call isn't cancelled: if Redis comes back, it
// still completes, which is harmless because every job's id is its submission's id.
export async function withQueueTimeout<T>(call: Promise<T>): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new QueueTimeoutError()),
      QUEUE_CALL_TIMEOUT_MS,
    );
  });
  try {
    return await Promise.race([call, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
