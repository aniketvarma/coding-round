import { z } from 'zod';

export const problemsSlugSchema = z
  .string()
  .max(100, 'Must be at most 100 characters.')
  .regex(
    /^[a-z0-9]+(-[a-z0-9]+)*$/,
    'Use lowercase letters, digits, and single hyphens.',
  );

// Must list the same values as the difficulty and language enums in the create_problems migration.
const difficultySchema = z.enum(['easy', 'medium', 'hard']);
export const languageSchema = z.enum(['javascript', 'python']);

// Must list the same values, in the same order, as the topic enum in the add_problem_topics migration.
export const topicSchema = z.enum([
  'arrays_hashing',
  'two_pointers',
  'sliding_window',
  'stack',
  'binary_search',
  'intervals',
  'greedy',
  'dp_1d',
  'dp_2d',
  'graphs',
  'backtracking',
  'heap',
  'math_bits',
]);
export const problemDetailSchema = z.object({
  slug: z.string(),
  title: z.string(),
  difficulty: difficultySchema,
  topic: topicSchema,
  description: z.string(),
  languages: z.array(
    z.object({
      language: languageSchema,
      starterCode: z.string(),
    }),
  ),
});

// One row of the problem list: enough to show and link to it, nothing a list doesn't need.
export const problemSummarySchema = z.object({
  slug: z.string(),
  title: z.string(),
  difficulty: difficultySchema,
  topic: topicSchema,
});

export const problemListResponseSchema = z.object({
  data: z.array(problemSummarySchema),
});

// What the judge needs, shared with the submissions module only. Never part of an HTTP response.
export type JudgeSpec = {
  functionName: string;
  // In order; labels a failing test's arguments. Empty for a problem the seed hasn't filled in.
  paramNames: string[];
  // In run order; args is always a JSON array (a CHECK in the migration guarantees it).
  tests: { args: unknown; expected: unknown }[];
};

// Success bodies are { data, meta? }; this endpoint has nothing for meta.
export const problemResponseSchema = z.object({ data: problemDetailSchema });

export type Difficulty = z.infer<typeof difficultySchema>;
export type Language = z.infer<typeof languageSchema>;
export type Topic = z.infer<typeof topicSchema>;
export type ProblemDetail = z.infer<typeof problemDetailSchema>;
export type ProblemResponse = z.infer<typeof problemResponseSchema>;
export type ProblemSummary = z.infer<typeof problemSummarySchema>;
export type ProblemListResponse = z.infer<typeof problemListResponseSchema>;
