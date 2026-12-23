import { describe, expect, it } from 'vitest';
import type { ProblemSummary } from '../api/types';
import { groupByTopic } from './group-by-topic';

const problem = (
  slug: string,
  topic: ProblemSummary['topic'],
): ProblemSummary => ({ slug, title: slug, difficulty: 'easy', topic });

describe('groupByTopic', () => {
  it('starts a new group each time the topic changes, keeping the order it was given', () => {
    expect(
      groupByTopic([
        problem('two-sum', 'arrays_hashing'),
        problem('contains-duplicate', 'arrays_hashing'),
        problem('valid-parentheses', 'stack'),
      ]),
    ).toEqual([
      {
        topic: 'arrays_hashing',
        problems: [
          problem('two-sum', 'arrays_hashing'),
          problem('contains-duplicate', 'arrays_hashing'),
        ],
      },
      { topic: 'stack', problems: [problem('valid-parentheses', 'stack')] },
    ]);
  });

  it('returns no groups for no problems', () => {
    expect(groupByTopic([])).toEqual([]);
  });
});
