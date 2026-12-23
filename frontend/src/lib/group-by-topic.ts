import type { ProblemSummary, Topic } from '../api/types';

export type TopicGroup = { topic: Topic; problems: ProblemSummary[] };

// The API already sorts problems by topic, so this keeps that order and starts a new group whenever the
// topic changes. It never reorders anything itself.
export function groupByTopic(problems: ProblemSummary[]): TopicGroup[] {
  const groups: TopicGroup[] = [];
  for (const problem of problems) {
    const last = groups[groups.length - 1];
    if (last !== undefined && last.topic === problem.topic) {
      last.problems.push(problem);
    } else {
      groups.push({ topic: problem.topic, problems: [problem] });
    }
  }
  return groups;
}
