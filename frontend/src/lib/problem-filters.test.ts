import { describe, expect, it } from 'vitest';
import type { ProblemSummary } from '../api/types';
import { filterProblems, readFilters, writeFilters } from './problem-filters';

const problems: ProblemSummary[] = [
  {
    slug: 'two-sum',
    title: 'Two Sum',
    difficulty: 'easy',
    topic: 'arrays_hashing',
  },
  {
    slug: 'three-sum',
    title: 'Three Sum',
    difficulty: 'medium',
    topic: 'two_pointers',
  },
  {
    slug: 'trapping-rain-water',
    title: 'Trapping Rain Water',
    difficulty: 'hard',
    topic: 'two_pointers',
  },
];
const all = { difficulty: 'all', unsolvedOnly: false, query: '' } as const;

describe('filterProblems', () => {
  it('keeps one difficulty', () => {
    expect(
      filterProblems(problems, new Set(), { ...all, difficulty: 'medium' }).map(
        (p) => p.slug,
      ),
    ).toEqual(['three-sum']);
  });

  it('drops solved problems when asked for unsolved ones', () => {
    expect(
      filterProblems(problems, new Set(['two-sum']), {
        ...all,
        unsolvedOnly: true,
      }).map((p) => p.slug),
    ).toEqual(['three-sum', 'trapping-rain-water']);
  });

  it('matches the title case-insensitively, ignoring surrounding spaces', () => {
    expect(
      filterProblems(problems, new Set(), { ...all, query: '  SUM ' }).map(
        (p) => p.slug,
      ),
    ).toEqual(['two-sum', 'three-sum']);
  });
});

describe('readFilters and writeFilters', () => {
  it('round-trip through the URL, leaving defaults out', () => {
    const filters = {
      difficulty: 'hard',
      unsolvedOnly: true,
      query: 'water',
    } as const;
    expect(writeFilters(filters).toString()).toBe(
      'difficulty=hard&unsolved=1&q=water',
    );
    expect(readFilters(writeFilters(filters))).toEqual(filters);
    expect(writeFilters(all).toString()).toBe('');
  });

  it('falls back to everything for a difficulty it does not know', () => {
    expect(
      readFilters(new URLSearchParams('difficulty=impossible')).difficulty,
    ).toBe('all');
  });
});
