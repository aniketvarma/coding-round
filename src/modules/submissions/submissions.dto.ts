import { z } from 'zod';
import { languageSchema, problemsSlugSchema } from '../problems/index.js';

// Must list the same values as the submission_status enum in the create_submissions migration.
const submissionStatusSchema = z.enum([
  'queued',
  'running',
  'completed',
  'failed',
]);

export const createSubmissionRequestSchema = z.object({
  problemSlug: problemsSlugSchema,
  language: languageSchema,
  code: z
    .string()
    .min(1, 'Code cannot be empty.')
    .max(50_000, 'Must be at most 50,000 characters.'),
});

export const createSubmissionResponseSchema = z.object({
  data: z.object({
    id: z.uuid(),
    status: submissionStatusSchema,
  }),
});

// Must list the same values as the verdict enum in the create_submissions migration.
const verdictSchema = z.enum([
  'accepted',
  'wrong_answer',
  'runtime_error',
  'time_limit_exceeded',
]);

// Polling needs only where the submission is and, once judged, how it went.
export const submissionDetailSchema = z.object({
  id: z.uuid(),
  status: submissionStatusSchema,
  verdict: verdictSchema.nullable(),
  passedCount: z.int().nullable(),
  totalCount: z.int().nullable(),
  errorMessage: z.string().nullable(),
});

export const submissionResponseSchema = z.object({
  data: submissionDetailSchema,
});

export const submissionIdSchema = z.uuid('Must be a UUID.');

export type Verdict = z.infer<typeof verdictSchema>;

export type CreateSubmissionRequest = z.infer<
  typeof createSubmissionRequestSchema
>;
export type CreateSubmissionResponse = z.infer<
  typeof createSubmissionResponseSchema
>;
export type SubmissionStatus = z.infer<typeof submissionStatusSchema>;

export type SubmissionDetail = z.infer<typeof submissionDetailSchema>;
export type SubmissionResponse = z.infer<typeof submissionResponseSchema>;
