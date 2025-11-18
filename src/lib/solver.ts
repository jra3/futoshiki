import type { Inequality, SolverResult } from '@/types/puzzle';
import {
  isValidPlacement,
  isGridComplete,
  getPossibleValues,
} from './validation';

/**
 * Find the next empty cell in the grid
 * Uses MRV (Minimum Remaining Values) heuristic for optimization
 */
function findEmptyCell(
  grid: number[][],
  inequalities: Inequality[]
): [number, number] | null {
  let minOptions = Infinity;
  let bestCell: [number, number] | null = null;

  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      if (grid[row][col] === 0) {
        const possible = getPossibleValues(grid, inequalities, row, col);

        // Early termination if no options (dead end)
        if (possible.length === 0) {
          return [row, col]; // Signal dead end with this cell
        }

        // Choose cell with fewest options (MRV heuristic)
        if (possible.length < minOptions) {
          minOptions = possible.length;
          bestCell = [row, col];
        }
      }
    }
  }

  return bestCell;
}

/**
 * Solve puzzle using backtracking
 */
export function solve(
  grid: number[][],
  inequalities: Inequality[]
): SolverResult {
  const workingGrid = grid.map(row => [...row]);
  const solved = solveRecursive(workingGrid, inequalities);

  return {
    solved,
    grid: solved ? workingGrid : null,
  };
}

/**
 * Recursive backtracking solver
 */
function solveRecursive(
  grid: number[][],
  inequalities: Inequality[]
): boolean {
  // Find next empty cell using MRV heuristic
  const emptyCell = findEmptyCell(grid, inequalities);

  // No empty cells means puzzle is solved
  if (!emptyCell) {
    return isGridComplete(grid);
  }

  const [row, col] = emptyCell;

  // Get possible values for this cell
  const possibleValues = getPossibleValues(grid, inequalities, row, col);

  // Dead end - no valid values
  if (possibleValues.length === 0) {
    return false;
  }

  // Try each possible value
  for (const num of possibleValues) {
    grid[row][col] = num;

    // Recursively solve
    if (solveRecursive(grid, inequalities)) {
      return true;
    }

    // Backtrack
    grid[row][col] = 0;
  }

  return false;
}

/**
 * Count the number of solutions (stops at maxCount for efficiency)
 * This is the CRITICAL function for puzzle generation
 */
export function countSolutions(
  grid: number[][],
  inequalities: Inequality[],
  maxCount: number = 2
): number {
  const workingGrid = grid.map(row => [...row]);
  let count = 0;

  function countRecursive(currentGrid: number[][]): boolean {
    // Find next empty cell
    const emptyCell = findEmptyCell(currentGrid, inequalities);

    // No empty cells means we found a solution
    if (!emptyCell) {
      if (isGridComplete(currentGrid)) {
        count++;
        // Stop early if we've found enough solutions
        return count >= maxCount;
      }
      return false;
    }

    const [row, col] = emptyCell;
    const possibleValues = getPossibleValues(currentGrid, inequalities, row, col);

    // Dead end
    if (possibleValues.length === 0) {
      return false;
    }

    // Try each possible value
    for (const num of possibleValues) {
      currentGrid[row][col] = num;

      // Recursively count solutions
      if (countRecursive(currentGrid)) {
        // Early termination if we've found enough
        currentGrid[row][col] = 0;
        return true;
      }

      // Backtrack
      currentGrid[row][col] = 0;
    }

    return false;
  }

  countRecursive(workingGrid);
  return count;
}

/**
 * Check if a puzzle has a unique solution
 */
export function hasUniqueSolution(
  grid: number[][],
  inequalities: Inequality[]
): boolean {
  return countSolutions(grid, inequalities, 2) === 1;
}

/**
 * Validate that a completed grid is a valid solution
 */
export function isValidSolution(
  grid: number[][],
  inequalities: Inequality[]
): boolean {
  const size = grid.length;

  // Check if grid is complete
  if (!isGridComplete(grid)) {
    return false;
  }

  // Check each row has unique values 1-N
  for (let row = 0; row < size; row++) {
    const values = new Set(grid[row]);
    if (values.size !== size || values.has(0)) {
      return false;
    }
    for (let i = 1; i <= size; i++) {
      if (!values.has(i)) {
        return false;
      }
    }
  }

  // Check each column has unique values 1-N
  for (let col = 0; col < size; col++) {
    const values = new Set<number>();
    for (let row = 0; row < size; row++) {
      values.add(grid[row][col]);
    }
    if (values.size !== size || values.has(0)) {
      return false;
    }
    for (let i = 1; i <= size; i++) {
      if (!values.has(i)) {
        return false;
      }
    }
  }

  // Check all inequality constraints are satisfied
  for (const constraint of inequalities) {
    let leftRow = constraint.row;
    let leftCol = constraint.col;
    let rightRow = constraint.row;
    let rightCol = constraint.col;

    if (constraint.direction === 'right') {
      rightCol++;
    } else {
      rightRow++;
    }

    const leftVal = grid[leftRow][leftCol];
    const rightVal = grid[rightRow][rightCol];

    if (constraint.type === '>') {
      if (leftVal <= rightVal) {
        return false;
      }
    } else {
      if (leftVal >= rightVal) {
        return false;
      }
    }
  }

  return true;
}
