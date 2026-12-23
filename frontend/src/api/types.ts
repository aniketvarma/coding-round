// The API's shapes, copied from the backend's Zod schemas in src/modules/*/*.dto.ts.
// When an endpoint's schema changes there, change it here too.

export type Language = 'javascript' | 'python';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type Topic =
  | 'arrays_hashing'
  | 'two_pointers'
  | 'sliding_window'
  | 'stack'
  | 'binary_search'
  | 'intervals'
  | 'greedy'
  | 'dp_1d'
  | 'dp_2d'
  | 'graphs'
  | 'backtracking'
  | 'heap'
  | 'math_bits';

export type ProblemSummary = {
  slug: string;
  title: string;
  difficulty: Difficulty;
  topic: Topic;
};

export type ProblemDetail = ProblemSummary & {
  // Markdown.
  description: string;
  languages: { language: Language; starterCode: string }[];
};

export type User = {
  id: string;
  email: string;
  name: string | null;
};

export type SubmissionStatus = 'queued' | 'running' | 'completed' | 'failed';

export type Verdict =
  'accepted' | 'wrong_answer' | 'runtime_error' | 'time_limit_exceeded';

// The first test the code didn't pass, as it was when the submission was judged.
export type FailedTest = {
  // 1-based, in run order.
  position: number;
  input: { name: string; value: unknown }[];
  expected: unknown;
  // What the function returned, as printed JSON; null if it crashed or ran out of time first.
  output: string | null;
  // What the code printed itself during that test.
  printed: string | null;
};

export type Submission = {
  id: string;
  status: SubmissionStatus;
  verdict: Verdict | null;
  passedCount: number | null;
  totalCount: number | null;
  errorMessage: string | null;
  failedTest: FailedTest | null;
};

export type AcceptedCode = { language: Language; code: string };

export type NewSubmission = {
  problemSlug: string;
  language: Language;
  code: string;
};
