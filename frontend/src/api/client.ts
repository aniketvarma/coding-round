import type {
  AcceptedCode,
  NewSubmission,
  ProblemDetail,
  ProblemSummary,
  Submission,
  SubmissionStatus,
  User,
} from './types';

export class ApiError extends Error {
  // 0 when the request never got an answer, such as when the network is down.
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const NETWORK_ERROR =
  "Couldn't reach the server. Check your connection and try again.";

// Nest's error body is { statusCode, message, error }. A failed validation sends message as a list of
// strings such as "code: Must be at most 50,000 characters.", one per problem.
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (typeof body === 'object' && body !== null && 'message' in body) {
      const { message } = body;
      if (typeof message === 'string') {
        return message;
      }
      if (Array.isArray(message) && message.length > 0) {
        return message.map(String).join(' ');
      }
    }
  } catch {
    // Not JSON, such as a proxy's HTML error page: fall back to the status below.
  }
  return `The server answered with an error (${response.status}). Try again in a moment.`;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init.body === undefined
          ? {}
          : { 'Content-Type': 'application/json' }),
      },
    });
  } catch {
    throw new ApiError(0, NETWORK_ERROR);
  }

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response));
  }
  // 204 No Content has no body to parse.
  return (response.status === 204 ? undefined : await response.json()) as T;
}

// Every success body is { data }.
type Body<T> = { data: T };

export const api = {
  async me(): Promise<User | null> {
    try {
      return (await request<Body<User>>('/auth/me')).data;
    } catch (error) {
      // 401 is the normal answer for someone who isn't signed in, not a failure.
      if (error instanceof ApiError && error.status === 401) {
        return null;
      }
      throw error;
    }
  },

  async signOut(): Promise<void> {
    await request<void>('/auth/logout', { method: 'POST' });
  },

  async problems(): Promise<ProblemSummary[]> {
    return (await request<Body<ProblemSummary[]>>('/problems')).data;
  },

  async problem(slug: string): Promise<ProblemDetail> {
    return (
      await request<Body<ProblemDetail>>(
        `/problems/${encodeURIComponent(slug)}`,
      )
    ).data;
  },

  async solvedSlugs(): Promise<string[]> {
    const solved = await request<Body<{ problemSlug: string }[]>>(
      '/submissions/solved',
    );
    return solved.data.map((row) => row.problemSlug);
  },

  async acceptedCode(slug: string): Promise<AcceptedCode[]> {
    const query = new URLSearchParams({ problemSlug: slug });
    return (
      await request<Body<AcceptedCode[]>>(`/submissions/accepted?${query}`)
    ).data;
  },

  async submit(
    submission: NewSubmission,
  ): Promise<{ id: string; status: SubmissionStatus }> {
    return (
      await request<Body<{ id: string; status: SubmissionStatus }>>(
        '/submissions',
        { method: 'POST', body: JSON.stringify(submission) },
      )
    ).data;
  },

  async submission(id: string): Promise<Submission> {
    return (
      await request<Body<Submission>>(`/submissions/${encodeURIComponent(id)}`)
    ).data;
  },
};
