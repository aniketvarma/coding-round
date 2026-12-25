import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { ApiError, api } from '../../api/client';
import { queryKeys } from '../../api/queries';
import type { NewSubmission, Submission } from '../../api/types';
import { isFinished } from '../../lib/verdict';

const POLL_EVERY_MS = 1000;

// The backend's reconciler puts a lost judge job back within about 90 seconds. Past that, stop asking
// every second and let the person check again when they choose.
const GIVE_UP_AFTER_MS = 2 * 60 * 1000;

// Everything the result panel can show, one case at a time.
export type JudgeState =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'waiting'; status: 'queued' | 'running' }
  | { kind: 'slow' }
  | { kind: 'done'; submission: Submission }
  | { kind: 'error'; error: ApiError };

function asApiError(error: unknown): ApiError {
  return error instanceof ApiError
    ? error
    : new ApiError(0, 'Something went wrong. Try again.');
}

export function useJudge() {
  const queryClient = useQueryClient();
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [gaveUp, setGaveUp] = useState(false);
  // Bumped by checkAgain, which restarts the give-up timer.
  const [round, setRound] = useState(0);

  const send = useMutation({
    mutationFn: api.submit,
    onSuccess: (created) => {
      setSubmissionId(created.id);
      setGaveUp(false);
    },
  });

  const poll = useQuery({
    queryKey: queryKeys.submission(submissionId ?? ''),
    queryFn: () => api.submission(submissionId ?? ''),
    enabled: submissionId !== null,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return gaveUp || (status !== undefined && isFinished(status))
        ? false
        : POLL_EVERY_MS;
    },
  });

  const finished = poll.data !== undefined && isFinished(poll.data.status);

  useEffect(() => {
    if (submissionId === null || finished) {
      return;
    }
    const timer = setTimeout(() => setGaveUp(true), GIVE_UP_AFTER_MS);
    return () => clearTimeout(timer);
  }, [submissionId, finished, round]);

  const accepted = poll.data?.verdict === 'accepted';
  useEffect(() => {
    if (accepted) {
      // A new accepted solution changes the solved marks and the code each problem opens on.
      void queryClient.invalidateQueries({ queryKey: queryKeys.solved });
      void queryClient.invalidateQueries({ queryKey: queryKeys.acceptedAll });
    }
  }, [accepted, queryClient]);

  // A 401 means the session ended while the page was open: refresh who's signed in, so the header and the
  // Submit button both switch to signing in.
  const sessionEnded =
    (send.error instanceof ApiError && send.error.status === 401) ||
    (poll.error instanceof ApiError && poll.error.status === 401);
  useEffect(() => {
    if (sessionEnded) {
      void queryClient.invalidateQueries({ queryKey: queryKeys.me });
    }
  }, [sessionEnded, queryClient]);

  let state: JudgeState;
  if (send.isPending) {
    state = { kind: 'sending' };
  } else if (send.isError) {
    state = { kind: 'error', error: asApiError(send.error) };
  } else if (submissionId === null) {
    state = { kind: 'idle' };
  } else if (poll.data !== undefined && isFinished(poll.data.status)) {
    state = { kind: 'done', submission: poll.data };
  } else if (poll.isError) {
    state = { kind: 'error', error: asApiError(poll.error) };
  } else if (gaveUp) {
    state = { kind: 'slow' };
  } else {
    state = {
      kind: 'waiting',
      status: poll.data?.status === 'running' ? 'running' : 'queued',
    };
  }

  return {
    state,
    // Until this submission has a result, another one would only queue up behind it.
    busy: state.kind === 'sending' || state.kind === 'waiting',
    submit: (submission: NewSubmission) => send.mutate(submission),
    checkAgain: () => {
      setGaveUp(false);
      setRound((value) => value + 1);
      void poll.refetch();
    },
  };
}
