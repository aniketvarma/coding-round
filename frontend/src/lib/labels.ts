import type { Difficulty, Language, Topic } from '../api/types';

export const LANGUAGE_NAMES: Record<Language, string> = {
  javascript: 'JavaScript',
  python: 'Python',
};

export const DIFFICULTY_NAMES: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

export const TOPIC_NAMES: Record<Topic, string> = {
  arrays_hashing: 'Arrays & Hashing',
  two_pointers: 'Two Pointers',
  sliding_window: 'Sliding Window',
  stack: 'Stack',
  binary_search: 'Binary Search',
  intervals: 'Intervals',
  greedy: 'Greedy',
  dp_1d: '1-D Dynamic Programming',
  dp_2d: '2-D Dynamic Programming',
  graphs: 'Graphs',
  backtracking: 'Backtracking',
  heap: 'Heap',
  math_bits: 'Math & Bits',
};
