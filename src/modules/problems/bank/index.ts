import type { BankProblem } from './bank-problem.js';
import { twoSum } from './problems/two-sum.js';
import { containsDuplicate } from './problems/contains-duplicate.js';
import { validAnagram } from './problems/valid-anagram.js';
import { groupAnagrams } from './problems/group-anagrams.js';
import { topKFrequentElements } from './problems/top-k-frequent-elements.js';
import { productOfArrayExceptSelf } from './problems/product-of-array-except-self.js';
import { validPalindrome } from './problems/valid-palindrome.js';
import { threeSum } from './problems/three-sum.js';
import { containerWithMostWater } from './problems/container-with-most-water.js';
import { trappingRainWater } from './problems/trapping-rain-water.js';
import { bestTimeToBuyAndSellStock } from './problems/best-time-to-buy-and-sell-stock.js';
import { longestSubstringWithoutRepeatingCharacters } from './problems/longest-substring-without-repeating-characters.js';
import { longestRepeatingCharacterReplacement } from './problems/longest-repeating-character-replacement.js';
import { minimumWindowSubstring } from './problems/minimum-window-substring.js';
import { validParentheses } from './problems/valid-parentheses.js';
import { evaluateReversePolishNotation } from './problems/evaluate-reverse-polish-notation.js';
import { dailyTemperatures } from './problems/daily-temperatures.js';
import { largestRectangleInHistogram } from './problems/largest-rectangle-in-histogram.js';
import { binarySearch } from './problems/binary-search.js';
import { searchInRotatedSortedArray } from './problems/search-in-rotated-sorted-array.js';
import { findMinimumInRotatedSortedArray } from './problems/find-minimum-in-rotated-sorted-array.js';
import { minimumReadingSpeed } from './problems/minimum-reading-speed.js';
import { mergeIntervals } from './problems/merge-intervals.js';
import { insertInterval } from './problems/insert-interval.js';
import { nonOverlappingIntervals } from './problems/non-overlapping-intervals.js';
import { maximumSubarray } from './problems/maximum-subarray.js';
import { jumpGame } from './problems/jump-game.js';
import { gasStation } from './problems/gas-station.js';
import { climbingStairs } from './problems/climbing-stairs.js';
import { houseRobber } from './problems/house-robber.js';
import { coinChange } from './problems/coin-change.js';
import { longestIncreasingSubsequence } from './problems/longest-increasing-subsequence.js';
import { wordBreak } from './problems/word-break.js';
import { uniquePaths } from './problems/unique-paths.js';
import { longestCommonSubsequence } from './problems/longest-common-subsequence.js';
import { longestPalindromicSubstring } from './problems/longest-palindromic-substring.js';
import { editDistance } from './problems/edit-distance.js';
import { floodFill } from './problems/flood-fill.js';
import { numberOfIslands } from './problems/number-of-islands.js';
import { rottingOranges } from './problems/rotting-oranges.js';
import { courseSchedule } from './problems/course-schedule.js';
import { wordLadder } from './problems/word-ladder.js';
import { subsets } from './problems/subsets.js';
import { permutations } from './problems/permutations.js';
import { nQueensCount } from './problems/n-queens-count.js';
import { lastStoneWeight } from './problems/last-stone-weight.js';
import { kthLargestElementInAnArray } from './problems/kth-largest-element-in-an-array.js';
import { singleNumber } from './problems/single-number.js';
import { missingNumber } from './problems/missing-number.js';
import { countingBits } from './problems/counting-bits.js';

// In list order: grouped by topic, in the order the topic enum declares them. The seed adds new problems in
// this order, so ids, and with them the order inside each topic, follow it too.
export const problemBank: BankProblem[] = [
  twoSum,
  containsDuplicate,
  validAnagram,
  groupAnagrams,
  topKFrequentElements,
  productOfArrayExceptSelf,
  validPalindrome,
  threeSum,
  containerWithMostWater,
  trappingRainWater,
  bestTimeToBuyAndSellStock,
  longestSubstringWithoutRepeatingCharacters,
  longestRepeatingCharacterReplacement,
  minimumWindowSubstring,
  validParentheses,
  evaluateReversePolishNotation,
  dailyTemperatures,
  largestRectangleInHistogram,
  binarySearch,
  searchInRotatedSortedArray,
  findMinimumInRotatedSortedArray,
  minimumReadingSpeed,
  mergeIntervals,
  insertInterval,
  nonOverlappingIntervals,
  maximumSubarray,
  jumpGame,
  gasStation,
  climbingStairs,
  houseRobber,
  coinChange,
  longestIncreasingSubsequence,
  wordBreak,
  uniquePaths,
  longestCommonSubsequence,
  longestPalindromicSubstring,
  editDistance,
  floodFill,
  numberOfIslands,
  rottingOranges,
  courseSchedule,
  wordLadder,
  subsets,
  permutations,
  nQueensCount,
  lastStoneWeight,
  kthLargestElementInAnArray,
  singleNumber,
  missingNumber,
  countingBits,
];
