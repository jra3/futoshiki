/**
 * Fisher-Yates shuffle algorithm for randomizing arrays
 */
export function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Generate a shuffled array of numbers from 1 to n
 */
export function shuffledNumbers(n: number): number[] {
  return shuffle(Array.from({ length: n }, (_, i) => i + 1));
}
