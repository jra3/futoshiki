import type { Inequality } from '@/types/puzzle';

/**
 * Check if a number placement is valid in a row
 */
export function isValidInRow(grid: number[][], row: number, num: number): boolean {
  for (let col = 0; col < grid.length; col++) {
    if (grid[row][col] === num) {
      return false;
    }
  }
  return true;
}

/**
 * Check if a number placement is valid in a column
 */
export function isValidInColumn(grid: number[][], col: number, num: number): boolean {
  for (let row = 0; row < grid.length; row++) {
    if (grid[row][col] === num) {
      return false;
    }
  }
  return true;
}

/**
 * Check if placing a number at a specific position violates any inequality constraints
 */
export function checkInequalityConstraints(
  grid: number[][],
  inequalities: Inequality[],
  testRow: number,
  testCol: number,
  testNum: number
): boolean {
  for (const constraint of inequalities) {
    if (!checkSingleConstraint(grid, constraint, testRow, testCol, testNum)) {
      return false;
    }
  }
  return true;
}

/**
 * Check a single inequality constraint
 */
function checkSingleConstraint(
  grid: number[][],
  constraint: Inequality,
  testRow: number,
  testCol: number,
  testNum: number
): boolean {
  let leftRow = constraint.row;
  let leftCol = constraint.col;
  let rightRow = constraint.row;
  let rightCol = constraint.col;

  // Determine adjacent cell based on direction
  if (constraint.direction === 'right') {
    rightCol++;
  } else {
    rightRow++;
  }

  // Get values (use test value if this is the cell being tested)
  const leftVal = (leftRow === testRow && leftCol === testCol)
    ? testNum
    : grid[leftRow][leftCol];
  const rightVal = (rightRow === testRow && rightCol === testCol)
    ? testNum
    : grid[rightRow][rightCol];

  // If either cell is empty, constraint can't be violated yet
  if (leftVal === 0 || rightVal === 0) {
    return true;
  }

  // Check the constraint
  if (constraint.type === '>') {
    return leftVal > rightVal;
  } else {
    return leftVal < rightVal;
  }
}

/**
 * Check if a number can be placed at a specific position
 */
export function isValidPlacement(
  grid: number[][],
  inequalities: Inequality[],
  row: number,
  col: number,
  num: number
): boolean {
  return (
    isValidInRow(grid, row, num) &&
    isValidInColumn(grid, col, num) &&
    checkInequalityConstraints(grid, inequalities, row, col, num)
  );
}

/**
 * Check if the entire grid is complete (no empty cells)
 */
export function isGridComplete(grid: number[][]): boolean {
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      if (grid[row][col] === 0) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Get all possible values for a cell based on current grid state
 */
export function getPossibleValues(
  grid: number[][],
  inequalities: Inequality[],
  row: number,
  col: number
): number[] {
  const size = grid.length;
  const possible: number[] = [];

  for (let num = 1; num <= size; num++) {
    if (isValidPlacement(grid, inequalities, row, col, num)) {
      possible.push(num);
    }
  }

  return possible;
}
