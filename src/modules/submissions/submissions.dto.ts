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

// The first test the code didn't pass, as it was when the submission was judged.
export const failedTestSchema = z.object({
  // 1-based, in the order the tests run.
  position: z.int().positive(),
  input: z.array(z.object({ name: z.string(), value: z.unknown() })),
  expected: z.unknown(),
  // What the function returned, as the judge printed it; null if it crashed or ran out of time first.
  output: z.string().nullable(),
  // What the user's code printed itself during that test.
  printed: z.string().nullable(),
});

// Polling needs only where the submission is and, once judged, how it went.
export const submissionDetailSchema = z.object({
  id: z.uuid(),
  status: submissionStatusSchema,
  verdict: verdictSchema.nullable(),
  passedCount: z.int().nullable(),
  totalCount: z.int().nullable(),
  errorMessage: z.string().nullable(),
  failedTest: failedTestSchema.nullable(),
});

export const submissionResponseSchema = z.object({
  data: submissionDetailSchema,
});

export const submissionIdSchema = z.uuid('Must be a UUID.');

// Solved means at least one accepted submission, in any language.
export const solvedProblemsResponseSchema = z.object({
  data: z.array(z.object({ problemSlug: z.string() })),
});

export const acceptedCodeQuerySchema = z.object({
  problemSlug: problemsSlugSchema,
});

// The newest accepted code in each language, so the editor can open on it. Empty if the problem isn't solved.
export const acceptedCodeResponseSchema = z.object({
  data: z.array(z.object({ language: languageSchema, code: z.string() })),
});

export type Verdict = z.infer<typeof verdictSchema>;

export type CreateSubmissionRequest = z.infer<
  typeof createSubmissionRequestSchema
>;
export type CreateSubmissionResponse = z.infer<
  typeof createSubmissionResponseSchema
>;
export type SubmissionStatus = z.infer<typeof submissionStatusSchema>;

export type SubmissionDetail = z.infer<typeof submissionDetailSchema>;
export type FailedTest = z.infer<typeof failedTestSchema>;
export type SubmissionResponse = z.infer<typeof submissionResponseSchema>;

export type SolvedProblemsResponse = z.infer<
  typeof solvedProblemsResponseSchema
>;
export type AcceptedCodeQuery = z.infer<typeof acceptedCodeQuerySchema>;
export type AcceptedCodeResponse = z.infer<typeof acceptedCodeResponseSchema>;
export type AcceptedCode = AcceptedCodeResponse['data'][number];
