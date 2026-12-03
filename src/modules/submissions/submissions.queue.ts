export const SUBMISSIONS_QUEUE = 'submissions';
export const JUDGE_JOB = 'judge';

// Only the id: the worker reads everything else from the row, so Postgres stays the one source of truth.
export type JudgeJobData = { submissionId: string };
