import type { CSSProperties } from 'react';
import type { Submission } from '../../api/types';
import { formatInput, summarize, testDots } from '../../lib/verdict';
import type { JudgeState } from './use-judge';

// More dots than this would wrap into a block nobody counts; the sentence above them still gives the numbers.
const MAX_TEST_DOTS = 40;

type Props = {
  state: JudgeState;
  onCheckAgain: () => void;
  onSignIn: () => void;
};

export function ResultPanel({ state, onCheckAgain, onSignIn }: Props) {
  return (
    <section className="result" aria-labelledby="result-heading">
      <h2 id="result-heading" className="visually-hidden">
        Result
      </h2>
      {/* Announces each change, from "Waiting for the judge" to the verdict, to screen readers. */}
      <div aria-live="polite">
        <ResultContent
          state={state}
          onCheckAgain={onCheckAgain}
          onSignIn={onSignIn}
        />
      </div>
    </section>
  );
}

function ResultContent({ state, onCheckAgain, onSignIn }: Props) {
  switch (state.kind) {
    case 'idle':
      return (
        <p className="result-hint">
          Submit to run your code against the hidden tests.
        </p>
      );
    case 'sending':
      return <Judging>Sending your code</Judging>;
    case 'waiting':
      return (
        <Judging>
          {state.status === 'queued'
            ? 'Waiting for the judge'
            : 'Running the tests'}
        </Judging>
      );
    case 'slow':
      return (
        <div className="result-stack">
          <p className="result-hint">
            The judge is taking longer than usual. Your submission is saved and
            will still be judged.
          </p>
          <button
            type="button"
            className="button button--quiet"
            onClick={onCheckAgain}
          >
            Check again
          </button>
        </div>
      );
    case 'error':
      return state.error.status === 401 ? (
        <div className="result-stack">
          <p className="result-hint">
            Your session has ended. Sign in again to submit; your code stays in
            the editor.
          </p>
          <button
            type="button"
            className="button button--quiet"
            onClick={onSignIn}
          >
            Sign in with Google
          </button>
        </div>
      ) : (
        <p className="result-error" role="alert">
          {state.error.message}
        </p>
      );
    case 'done':
      // Keyed by id, so the bubbles fill in again for every new verdict.
      return (
        <Verdict key={state.submission.id} submission={state.submission} />
      );
  }
}

function Judging({ children }: { children: string }) {
  return (
    <p className="judging">
      <span className="judging-mark" aria-hidden="true" />
      {children}…
    </p>
  );
}

function Verdict({ submission }: { submission: Submission }) {
  const { title, detail, tone } = summarize(submission);
  const dots = testDots(submission, MAX_TEST_DOTS);
  const { failedTest } = submission;

  return (
    <div className={`verdict verdict--${tone}`}>
      <div className="verdict-head">
        <p className="verdict-title">{title}</p>
        {detail.length > 0 && <p className="verdict-detail">{detail}</p>}
      </div>
      {dots.length > 0 && (
        // Decoration: the sentence above says the same in words.
        <ol className="test-dots" aria-hidden="true">
          {dots.map((dot, index) => (
            <li
              key={index}
              className={`test-dot test-dot--${dot}`}
              style={{ '--index': index } as CSSProperties}
            />
          ))}
        </ol>
      )}
      {failedTest !== null && (
        <dl className="failed-test">
          <dt>Input</dt>
          <dd>
            <code>{formatInput(failedTest.input)}</code>
          </dd>
          <dt>Expected</dt>
          <dd>
            <code>{JSON.stringify(failedTest.expected)}</code>
          </dd>
          {/* A crash has no answer to show; its error is below. */}
          {submission.verdict !== 'runtime_error' && (
            <>
              <dt>Your output</dt>
              <dd className="failed-test-output">
                {failedTest.output === null ? (
                  <span className="failed-test-none">
                    Nothing: it was still running when time ran out.
                  </span>
                ) : (
                  <code>{failedTest.output}</code>
                )}
              </dd>
            </>
          )}
          {failedTest.printed !== null && (
            <>
              <dt>Printed</dt>
              <dd>
                <pre>{failedTest.printed}</pre>
              </dd>
            </>
          )}
        </dl>
      )}
      {submission.errorMessage !== null && (
        <pre className="verdict-error">{submission.errorMessage}</pre>
      )}
    </div>
  );
}
