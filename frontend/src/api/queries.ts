import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './client';

// One place for cache keys, so code that refreshes a query names the same key the query used.
export const queryKeys = {
  me: ['me'] as const,
  problems: ['problems'] as const,
  problem: (slug: string) => ['problems', slug] as const,
  solved: ['solved'] as const,
  acceptedAll: ['accepted'] as const,
  accepted: (slug: string) => ['accepted', slug] as const,
  submission: (id: string) => ['submissions', id] as const,
};

export function useMe() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: api.me,
    // Sign-in and sign-out update this cache themselves, so there's no need to keep asking.
    staleTime: 5 * 60 * 1000,
  });
}

export function useProblems() {
  return useQuery({ queryKey: queryKeys.problems, queryFn: api.problems });
}

export function useProblem(slug: string) {
  return useQuery({
    queryKey: queryKeys.problem(slug),
    queryFn: () => api.problem(slug),
  });
}

// Both need a session, so they wait until we know someone is signed in.
export function useSolvedSlugs(signedIn: boolean) {
  return useQuery({
    queryKey: queryKeys.solved,
    queryFn: api.solvedSlugs,
    enabled: signedIn,
  });
}

export function useAcceptedCode(slug: string, signedIn: boolean) {
  return useQuery({
    queryKey: queryKeys.accepted(slug),
    queryFn: () => api.acceptedCode(slug),
    enabled: signedIn,
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.signOut,
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.me, null);
      // Another person may sign in next on this browser; none of this belongs to them.
      queryClient.removeQueries({ queryKey: queryKeys.solved });
      queryClient.removeQueries({ queryKey: queryKeys.acceptedAll });
      queryClient.removeQueries({ queryKey: ['submissions'] });
    },
  });
}
