/**
 * Core type definitions for Futoshiki puzzle
 */

export type InequalityType = '>' | '<';
export type Direction = 'right' | 'down';
export type Difficulty = 'easy' | 'medium' | 'hard';

/**
 * Represents a single cell in the puzzle grid
 */
export interface Cell {
  value: number; // 0 = empty, 1-N = filled
  isGiven: boolean; // true if this is a starting clue
}

/**
 * Represents an inequality constraint between two adjacent cells
 */
export interface Inequality {
  row: number;
  col: number;
  direction: Direction;
  type: InequalityType;
}

/**
 * Complete puzzle definition
 */
export interface Puzzle {
  size: number; // NxN grid size
  grid: Cell[][];
  inequalities: Inequality[];
}

/**
 * Metadata about a generated puzzle
 */
export interface PuzzleMetadata {
  difficulty: Difficulty;
  givenCount: number;
  inequalityCount: number;
  generationTimeMs: number;
}

/**
 * Result from solver
 */
export interface SolverResult {
  solved: boolean;
  grid: number[][] | null;
  solutionCount?: number;
}
