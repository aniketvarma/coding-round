import { type CSSProperties, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { useMe, useProblems, useSolvedSlugs } from '../api/queries';
import type { Difficulty, ProblemSummary, Topic } from '../api/types';
import { Loading, PageMessage } from '../components/PageMessage';
import { groupByTopic } from '../lib/group-by-topic';
import { DIFFICULTY_NAMES, TOPIC_NAMES } from '../lib/labels';
import {
  type DifficultyFilter,
  filterProblems,
  type ProblemFilters,
  readFilters,
  writeFilters,
} from '../lib/problem-filters';
import { SIGN_IN_URL, signIn } from '../lib/sign-in';
import { useDocumentTitle } from '../lib/use-document-title';

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];
const DIFFICULTY_CHIPS: DifficultyFilter[] = ['all', ...DIFFICULTIES];

type Progress = { solved: number; total: number };

function progressOf(
  problems: ProblemSummary[],
  solved: ReadonlySet<string>,
): Progress {
  return {
    solved: problems.filter((problem) => solved.has(problem.slug)).length,
    total: problems.length,
  };
}

// Decoration: the numbers next to it say the same thing in words.
function Meter({ progress, tone }: { progress: Progress; tone: string }) {
  const share = progress.total === 0 ? 0 : progress.solved / progress.total;
  return (
    <span className={`meter meter--${tone}`} aria-hidden="true">
      <span style={{ '--share': share } as CSSProperties} />
    </span>
  );
}

export function ProblemListPage() {
  const me = useMe();
  const signedIn = me.data != null;
  const problems = useProblems();
  const solved = useSolvedSlugs(signedIn);
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  // The search box keeps its own text so typing is never held up by a URL update; the URL follows it.
  const [query, setQuery] = useState(() => readFilters(searchParams).query);
  useDocumentTitle('Problems');

  if (problems.isPending) {
    return <Loading>Loading the problems…</Loading>;
  }
  if (problems.isError) {
    return (
      <PageMessage
        title="Couldn't load the problems"
        action={
          <button
            type="button"
            className="button button--quiet"
            onClick={() => void problems.refetch()}
          >
            Try again
          </button>
        }
      >
        {problems.error.message}
      </PageMessage>
    );
  }

  const all = problems.data;
  const solvedSlugs: ReadonlySet<string> = new Set(solved.data ?? []);
  // Progress only once the solved list is in, so "0 solved" never means "we don't know yet".
  const showProgress = signedIn && solved.isSuccess;
  const filters = { ...readFilters(searchParams), query };
  // Replace, not push: typing a search shouldn't fill the back button with one entry per letter.
  const setFilters = (next: Partial<ProblemFilters>) =>
    setSearchParams(writeFilters({ ...filters, ...next }), { replace: true });

  // Per topic over all problems, so a filter never changes how far along a topic looks.
  const topicProgress = new Map<Topic, Progress>(
    groupByTopic(all).map((group) => [
      group.topic,
      progressOf(group.problems, solvedSlugs),
    ]),
  );
  const shown = filterProblems(all, solvedSlugs, {
    ...filters,
    // The Unsolved chip only exists for someone signed in.
    unsolvedOnly: filters.unsolvedOnly && showProgress,
  });
  const overall = progressOf(all, solvedSlugs);

  return (
    <div className="list-page">
      <header className="list-header">
        <h1 className="page-title">Problems</h1>
        <p className="lede">
          {all.length} problems in {topicProgress.size} topics, picked for
          coding interviews. Write a solution in JavaScript or Python, and a
          judge runs it against hidden tests.
          {!me.isPending && !signedIn && (
            <>
              {' '}
              <a
                href={SIGN_IN_URL}
                onClick={(event) => {
                  event.preventDefault();
                  signIn(location.pathname + location.search);
                }}
              >
                Sign in
              </a>{' '}
              to track what you've solved.
            </>
          )}
        </p>
      </header>

      {showProgress && (
        <dl className="stats">
          <div className="stat">
            <dt>Solved</dt>
            <dd>
              {overall.solved} / {overall.total}
            </dd>
            <Meter progress={overall} tone="all" />
          </div>
          {DIFFICULTIES.map((difficulty) => {
            const progress = progressOf(
              all.filter((problem) => problem.difficulty === difficulty),
              solvedSlugs,
            );
            return (
              <div className="stat" key={difficulty}>
                <dt>{DIFFICULTY_NAMES[difficulty]}</dt>
                <dd>
                  {progress.solved} / {progress.total}
                </dd>
                <Meter progress={progress} tone={difficulty} />
              </div>
            );
          })}
        </dl>
      )}

      <div className="filters" role="group" aria-label="Filter problems">
        <div className="chips">
          {DIFFICULTY_CHIPS.map((difficulty) => (
            <button
              key={difficulty}
              type="button"
              className="chip"
              aria-pressed={filters.difficulty === difficulty}
              onClick={() => setFilters({ difficulty })}
            >
              {difficulty === 'all' ? 'All' : DIFFICULTY_NAMES[difficulty]}
            </button>
          ))}
          {showProgress && (
            <button
              type="button"
              className="chip"
              aria-pressed={filters.unsolvedOnly}
              onClick={() =>
                setFilters({ unsolvedOnly: !filters.unsolvedOnly })
              }
            >
              Unsolved
            </button>
          )}
        </div>
        <label className="search">
          <span className="visually-hidden">Search problems</span>
          <input
            type="search"
            placeholder="Search problems"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setFilters({ query: event.target.value });
            }}
          />
        </label>
      </div>

      {all.length === 0 ? (
        <p className="empty">There are no problems yet.</p>
      ) : shown.length === 0 ? (
        <div className="empty">
          <p>No problems match these filters.</p>
          <button
            type="button"
            className="button button--quiet"
            onClick={() => {
              setQuery('');
              setSearchParams(new URLSearchParams(), { replace: true });
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        groupByTopic(shown).map(({ topic, problems: inTopic }) => {
          const progress = topicProgress.get(topic);
          return (
            <section
              key={topic}
              className="topic"
              aria-labelledby={`topic-${topic}`}
            >
              <h2 id={`topic-${topic}`} className="topic-heading">
                <span>{TOPIC_NAMES[topic]}</span>
                {showProgress && progress && (
                  <span className="topic-progress">
                    {progress.solved} of {progress.total} solved
                    <Meter progress={progress} tone="easy" />
                  </span>
                )}
              </h2>
              <ul className="problem-list">
                {inTopic.map((problem) => {
                  const isSolved =
                    showProgress && solvedSlugs.has(problem.slug);
                  return (
                    <li key={problem.slug}>
                      <Link
                        to={`/problems/${problem.slug}`}
                        className="problem-row"
                      >
                        <span className="problem-status">
                          {isSolved && (
                            <>
                              <span aria-hidden="true">✓</span>
                              <span className="visually-hidden">Solved:</span>
                            </>
                          )}
                        </span>
                        <span className="problem-name">{problem.title}</span>
                        <span
                          className={`difficulty difficulty--${problem.difficulty}`}
                        >
                          {DIFFICULTY_NAMES[problem.difficulty]}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}
