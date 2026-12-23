import { useEffect, useState } from 'react';
import Markdown from 'react-markdown';
import { Link, useLocation, useParams } from 'react-router';
import { ApiError } from '../../api/client';
import {
  useAcceptedCode,
  useMe,
  useProblem,
  useSolvedSlugs,
} from '../../api/queries';
import type {
  AcceptedCode,
  Language,
  ProblemDetail,
  User,
} from '../../api/types';
import { Loading, PageMessage } from '../../components/PageMessage';
import { pickLanguage, startingCode } from '../../lib/editor-code';
import {
  DIFFICULTY_NAMES,
  LANGUAGE_NAMES,
  TOPIC_NAMES,
} from '../../lib/labels';
import { signIn } from '../../lib/sign-in';
import {
  readSavedWork,
  readUsualLanguage,
  saveUsualLanguage,
  saveWork,
} from '../../lib/storage';
import { useDocumentTitle } from '../../lib/use-document-title';
import { CodeEditor } from './CodeEditor';
import { ResultPanel } from './ResultPanel';
import { useJudge } from './use-judge';

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);

export function ProblemPage() {
  const { slug = '' } = useParams();
  const me = useMe();
  const user = me.data ?? null;
  const problem = useProblem(slug);
  const accepted = useAcceptedCode(slug, user !== null);
  const solved = useSolvedSlugs(user !== null);
  useDocumentTitle(problem.data?.title);

  if (problem.isError) {
    const missing =
      problem.error instanceof ApiError &&
      (problem.error.status === 404 || problem.error.status === 400);
    return missing ? (
      <PageMessage
        title="Problem not found"
        action={<Link to="/">See all problems</Link>}
      >
        There's no problem at this address. Its name may have changed.
      </PageMessage>
    ) : (
      <PageMessage
        title="Couldn't load this problem"
        action={
          <button
            type="button"
            className="button button--quiet"
            onClick={() => void problem.refetch()}
          >
            Try again
          </button>
        }
      >
        {problem.error.message}
      </PageMessage>
    );
  }

  // Waits for the saved code as well, so the editor doesn't open on the starter code and then jump.
  if (
    problem.isPending ||
    me.isPending ||
    (user !== null && accepted.isPending)
  ) {
    return <Loading>Loading the problem…</Loading>;
  }

  return (
    <Workspace
      // A new problem starts with fresh editor state.
      key={problem.data.slug}
      problem={problem.data}
      accepted={accepted.data ?? []}
      solved={solved.data?.includes(problem.data.slug) ?? false}
      user={user}
    />
  );
}

type WorkspaceProps = {
  problem: ProblemDetail;
  accepted: AcceptedCode[];
  solved: boolean;
  user: User | null;
};

function Workspace({ problem, accepted, solved, user }: WorkspaceProps) {
  const location = useLocation();
  const offered = problem.languages.map((entry) => entry.language);

  // What this tab last typed here wins over saved code and starter code, so a refresh or a sign-in keeps it.
  const [saved] = useState(() => readSavedWork(problem.slug));
  const [language, setLanguage] = useState(() =>
    pickLanguage(offered, saved?.language, readUsualLanguage()),
  );
  const [edits, setEdits] = useState<Partial<Record<Language, string>>>(
    () => saved?.code ?? {},
  );
  const judge = useJudge();

  useEffect(() => {
    if (language !== undefined) {
      saveWork(problem.slug, { language, code: edits });
    }
  }, [problem.slug, language, edits]);

  const starterCode =
    problem.languages.find((entry) => entry.language === language)
      ?.starterCode ?? '';
  const code =
    language === undefined
      ? ''
      : (edits[language] ?? startingCode(language, starterCode, accepted));

  function changeLanguage(next: Language) {
    setLanguage(next);
    saveUsualLanguage(next);
  }

  function changeCode(value: string) {
    if (language !== undefined) {
      setEdits((current) => ({ ...current, [language]: value }));
    }
  }

  function submit() {
    if (language === undefined || judge.busy) {
      return;
    }
    if (user === null) {
      signIn(location.pathname);
      return;
    }
    judge.submit({ problemSlug: problem.slug, language, code });
  }

  return (
    <div className="workspace">
      <article className="statement" aria-labelledby="problem-title">
        <div className="statement-inner">
          <Link to="/" className="back-link">
            All problems
          </Link>
          <h1 id="problem-title" className="problem-heading">
            {problem.title}
          </h1>
          <p className="problem-meta">
            <span className={`difficulty difficulty--${problem.difficulty}`}>
              {DIFFICULTY_NAMES[problem.difficulty]}
            </span>
            <span className="problem-topic">{TOPIC_NAMES[problem.topic]}</span>
            {solved && (
              <span className="solved-mark">
                <span aria-hidden="true">✓ </span>Solved
              </span>
            )}
          </p>
          <div className="markdown">
            <Markdown>{problem.description}</Markdown>
          </div>
        </div>
      </article>

      <section className="solver" aria-label="Your solution">
        {language === undefined ? (
          <p className="result-hint solver-empty">
            This problem doesn't accept solutions in any language yet.
          </p>
        ) : (
          <>
            <div className="solver-toolbar">
              <label className="language-picker">
                <span className="visually-hidden">Language</span>
                <select
                  value={language}
                  onChange={(event) =>
                    changeLanguage(event.target.value as Language)
                  }
                >
                  {offered.map((option) => (
                    <option key={option} value={option}>
                      {LANGUAGE_NAMES[option]}
                    </option>
                  ))}
                </select>
              </label>
              <span className="shortcut-hint" aria-hidden="true">
                <kbd>{isMac ? '⌘' : 'Ctrl'}</kbd> <kbd>Enter</kbd>
              </span>
              <button
                type="button"
                className="button button--primary"
                onClick={submit}
                disabled={judge.busy}
                aria-keyshortcuts={isMac ? 'Meta+Enter' : 'Control+Enter'}
              >
                {judge.busy ? 'Judging…' : 'Submit'}
              </button>
            </div>
            <div className="solver-editor">
              <CodeEditor
                // A fresh editor per language, so undo never brings back the other language's code.
                key={language}
                language={language}
                value={code}
                onChange={changeCode}
                onSubmit={submit}
              />
            </div>
            <ResultPanel
              state={judge.state}
              onCheckAgain={judge.checkAgain}
              onSignIn={() => signIn(location.pathname)}
            />
          </>
        )}
      </section>
    </div>
  );
}
