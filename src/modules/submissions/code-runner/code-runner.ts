import type { Language } from '../../problems/index.js';
import type { Verdict } from '../submissions.dto.js';

// Interfaces vanish at runtime, so Nest needs a real value as the injection key, like DATABASE.
export const CODE_RUNNER = Symbol('CODE_RUNNER');

export type RunRequest = {
  language: Language;
  code: string;
};

export type RunResult = {
  verdict: Verdict;
  passedCount: number;
  totalCount: number;
  errorMessage: string | null;
};

// All the worker knows about running code, so the provider can change without touching the worker.
export interface CodeRunner {
  run(request: RunRequest): Promise<RunResult>;
}
