import type { Difficulty, ProblemSummary } from '../api/types';

export type DifficultyFilter = 'all' | Difficulty;

export type ProblemFilters = {
  difficulty: DifficultyFilter;
  unsolvedOnly: boolean;
  query: string;
};

const DIFFICULTIES: readonly string[] = ['all', 'easy', 'medium', 'hard'];

// The filters live in the URL (?difficulty=easy&unsolved=1&q=sum), so going into a problem and coming back,
// or sharing the link, keeps them. Anything unrecognised falls back to showing everything.
export function readFilters(params: URLSearchParams): ProblemFilters {
  const difficulty = params.get('difficulty') ?? 'all';
  return {
    difficulty: DIFFICULTIES.includes(difficulty)
      ? (difficulty as DifficultyFilter)
      : 'all',
    unsolvedOnly: params.get('unsolved') === '1',
    query: params.get('q') ?? '',
  };
}

export function writeFilters(filters: ProblemFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.difficulty !== 'all')
    params.set('difficulty', filters.difficulty);
  if (filters.unsolvedOnly) params.set('unsolved', '1');
  if (filters.query !== '') params.set('q', filters.query);
  return params;
}

export function filterProblems(
  problems: ProblemSummary[],
  solved: ReadonlySet<string>,
  filters: ProblemFilters,
): ProblemSummary[] {
  const query = filters.query.trim().toLowerCase();
  return problems.filter(
    (problem) =>
      (filters.difficulty === 'all' ||
        problem.difficulty === filters.difficulty) &&
      (!filters.unsolvedOnly || !solved.has(problem.slug)) &&
      (query === '' || problem.title.toLowerCase().includes(query)),
  );
}
