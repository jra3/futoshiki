import type { Inequality, Difficulty } from '@/types/puzzle';
import { isValidInRow, isValidInColumn } from './validation';
import { shuffledNumbers } from './utils/shuffle';
import { countSolutions, hasUniqueSolution } from './solver';

/**
 * Generate a complete valid Latin square (filled grid)
 * Uses backtracking with randomization
 */
export function generateLatinSquare(size: number): number[][] {
  const grid: number[][] = Array(size)
    .fill(0)
    .map(() => Array(size).fill(0));

  function fillCell(row: number, col: number): boolean {
    // Move to next row if we've completed this one
    if (col === size) {
      return fillCell(row + 1, 0);
    }

    // Completed all rows - success!
    if (row === size) {
      return true;
    }

    // Try numbers in random order
    const numbers = shuffledNumbers(size);

    for (const num of numbers) {
      if (isValidInRow(grid, row, num) && isValidInColumn(grid, col, num)) {
        grid[row][col] = num;

        if (fillCell(row, col + 1)) {
          return true;
        }

        // Backtrack
        grid[row][col] = 0;
      }
    }

    return false;
  }

  fillCell(0, 0);
  return grid;
}

/**
 * Get target counts for inequality constraints based on grid size and difficulty
 */
function getInequalityTargetCount(size: number, difficulty: Difficulty): number {
  // Maximum possible inequalities = (size * (size - 1)) * 2
  // (Both horizontal and vertical)
  const maxInequalities = size * (size - 1) * 2;

  switch (difficulty) {
    case 'easy':
      return Math.floor(maxInequalities * 0.4);
    case 'medium':
      return Math.floor(maxInequalities * 0.25);
    case 'hard':
      return Math.floor(maxInequalities * 0.15);
  }
}

/**
 * Generate inequality constraints based on a solution grid
 */
export function generateInequalities(
  solution: number[][],
  targetCount: number
): Inequality[] {
  const size = solution.length;
  const inequalities: Inequality[] = [];
  const possiblePositions: Array<{
    row: number;
    col: number;
    direction: 'right' | 'down';
  }> = [];

  // Collect all possible inequality positions
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (col < size - 1) {
        possiblePositions.push({ row, col, direction: 'right' });
      }
      if (row < size - 1) {
        possiblePositions.push({ row, col, direction: 'down' });
      }
    }
  }

  // Shuffle and select random positions
  const shuffled = possiblePositions.sort(() => Math.random() - 0.5);
  const selectedCount = Math.min(targetCount, shuffled.length);

  for (let i = 0; i < selectedCount; i++) {
    const { row, col, direction } = shuffled[i];

    let compareRow = row;
    let compareCol = col;

    if (direction === 'right') {
      compareCol++;
    } else {
      compareRow++;
    }

    const leftVal = solution[row][col];
    const rightVal = solution[compareRow][compareCol];
    const type = leftVal > rightVal ? '>' : '<';

    inequalities.push({ row, col, direction, type });
  }

  return inequalities;
}

/**
 * Get target number of given clues based on grid size and difficulty
 */
function getTargetClueCount(size: number, difficulty: Difficulty): number {
  const totalCells = size * size;

  switch (difficulty) {
    case 'easy':
      return Math.floor(totalCells * 0.5); // 50% filled
    case 'medium':
      return Math.floor(totalCells * 0.35); // 35% filled
    case 'hard':
      return Math.floor(totalCells * 0.2); // 20% filled
  }
}

/**
 * Remove clues from a complete solution while maintaining unique solvability
 */
export function removeClues(
  solution: number[][],
  inequalities: Inequality[],
  difficulty: Difficulty,
  maxAttemptsPerCell: number = 3
): number[][] {
  const size = solution.length;
  const grid = solution.map(row => [...row]);

  // Create list of all cell positions
  const positions: Array<[number, number]> = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      positions.push([r, c]);
    }
  }

  // Shuffle for random removal order
  const shuffledPositions = positions.sort(() => Math.random() - 0.5);
  const targetClues = getTargetClueCount(size, difficulty);
  let currentClues = size * size;

  for (const [row, col] of shuffledPositions) {
    if (currentClues <= targetClues) {
      break;
    }

    // Try removing this clue
    const originalValue = grid[row][col];
    grid[row][col] = 0;

    // Check if puzzle still has unique solution
    if (hasUniqueSolution(grid, inequalities)) {
      // Safe to remove
      currentClues--;
    } else {
      // Multiple solutions or no solution - restore the clue
      grid[row][col] = originalValue;
    }
  }

  return grid;
}

/**
 * Generate a complete Futoshiki puzzle with specified difficulty
 */
export function generatePuzzle(
  size: number,
  difficulty: Difficulty
): {
  puzzle: number[][];
  solution: number[][];
  inequalities: Inequality[];
} {
  // Step 1: Generate complete solution
  const solution = generateLatinSquare(size);

  // Step 2: Add inequality constraints
  const targetInequalityCount = getInequalityTargetCount(size, difficulty);
  const inequalities = generateInequalities(solution, targetInequalityCount);

  // Step 3: Remove clues while maintaining uniqueness
  const puzzle = removeClues(solution, inequalities, difficulty);

  return {
    puzzle,
    solution,
    inequalities,
  };
}
