import { describe, it, expect } from 'vitest';
import {
  solve,
  countSolutions,
  hasUniqueSolution,
  isValidSolution,
} from '../solver';
import type { Inequality } from '@/types/puzzle';

describe('Solver', () => {
  describe('solve', () => {
    it('should solve a simple 3x3 puzzle with no inequalities', () => {
      const grid = [
        [1, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [];

      const result = solve(grid, inequalities);

      expect(result.solved).toBe(true);
      expect(result.grid).not.toBeNull();

      if (result.grid) {
        // Verify solution is valid
        expect(isValidSolution(result.grid, inequalities)).toBe(true);
      }
    });

    it('should solve a 3x3 puzzle with inequality constraints', () => {
      const grid = [
        [0, 0, 3],
        [0, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [
        { row: 0, col: 0, direction: 'right', type: '<' }, // grid[0][0] < grid[0][1]
        { row: 0, col: 1, direction: 'right', type: '<' }, // grid[0][1] < grid[0][2] (=3)
      ];

      const result = solve(grid, inequalities);

      expect(result.solved).toBe(true);
      expect(result.grid).not.toBeNull();

      if (result.grid) {
        // Verify constraints
        expect(result.grid[0][0]).toBeLessThan(result.grid[0][1]);
        expect(result.grid[0][1]).toBeLessThan(result.grid[0][2]);
        expect(result.grid[0][2]).toBe(3);
        expect(isValidSolution(result.grid, inequalities)).toBe(true);
      }
    });

    it('should fail to solve an impossible puzzle', () => {
      const grid = [
        [1, 2, 3],
        [2, 3, 1],
        [3, 1, 0],
      ];
      const inequalities: Inequality[] = [
        // Grid[2][2] must be 2 (only value left), but constraint says 1 > 2 which is false
        { row: 2, col: 1, direction: 'right', type: '>' }, // 1 > grid[2][2] (impossible)
      ];

      const result = solve(grid, inequalities);

      expect(result.solved).toBe(false);
      expect(result.grid).toBeNull();
    });

    it('should solve a complete valid puzzle', () => {
      const grid = [
        [1, 2, 3],
        [2, 3, 1],
        [3, 1, 2],
      ];
      const inequalities: Inequality[] = [];

      const result = solve(grid, inequalities);

      expect(result.solved).toBe(true);
      expect(result.grid).toEqual(grid);
    });
  });

  describe('countSolutions', () => {
    it('should count 1 for a puzzle with unique solution', () => {
      const grid = [
        [1, 2, 0],
        [2, 0, 1],
        [0, 1, 2],
      ];
      const inequalities: Inequality[] = [
        { row: 0, col: 2, direction: 'down', type: '>' }, // grid[0][2] > grid[1][2] (grid[1][2]=1)
        { row: 1, col: 1, direction: 'down', type: '>' }, // grid[1][1] > grid[2][1] (grid[2][1]=1)
      ];

      // This puzzle has exactly one solution:
      // [1, 2, 3]
      // [2, 3, 1]
      // [3, 1, 2]
      const count = countSolutions(grid, inequalities, 2);
      expect(count).toBe(1);
    });

    it('should count 2 when maxCount is reached', () => {
      const grid = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [];

      // Empty 3x3 has many solutions, should stop at 2
      const count = countSolutions(grid, inequalities, 2);
      expect(count).toBe(2);
    });

    it('should count 0 for impossible puzzle', () => {
      const grid = [
        [1, 1, 0], // Invalid: duplicate 1 in row
        [0, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [];

      const count = countSolutions(grid, inequalities, 2);
      expect(count).toBe(0);
    });

    it('should stop early when maxCount is reached', () => {
      const grid = [
        [1, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [];

      // Should find multiple solutions but stop at maxCount
      // With only one cell filled, there are actually only 4 valid Latin squares
      const count = countSolutions(grid, inequalities, 10);
      expect(count).toBeGreaterThanOrEqual(2);
      expect(count).toBeLessThanOrEqual(10);
    });
  });

  describe('hasUniqueSolution', () => {
    it('should return true for puzzle with unique solution', () => {
      const grid = [
        [1, 2, 0],
        [2, 0, 1],
        [0, 1, 2],
      ];
      const inequalities: Inequality[] = [
        { row: 0, col: 2, direction: 'down', type: '>' },
        { row: 1, col: 1, direction: 'down', type: '>' },
      ];

      expect(hasUniqueSolution(grid, inequalities)).toBe(true);
    });

    it('should return false for puzzle with multiple solutions', () => {
      const grid = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [];

      expect(hasUniqueSolution(grid, inequalities)).toBe(false);
    });

    it('should return false for impossible puzzle', () => {
      const grid = [
        [1, 2, 3],
        [2, 3, 1],
        [3, 1, 0],
      ];
      const inequalities: Inequality[] = [
        { row: 0, col: 0, direction: 'down', type: '>' }, // Makes it impossible
        { row: 1, col: 0, direction: 'down', type: '>' },
      ];

      expect(hasUniqueSolution(grid, inequalities)).toBe(false);
    });
  });

  describe('isValidSolution', () => {
    it('should return true for valid complete solution', () => {
      const grid = [
        [1, 2, 3],
        [2, 3, 1],
        [3, 1, 2],
      ];
      const inequalities: Inequality[] = [
        { row: 0, col: 0, direction: 'right', type: '<' }, // 1 < 2
        { row: 1, col: 1, direction: 'down', type: '>' },  // 3 > 1
      ];

      expect(isValidSolution(grid, inequalities)).toBe(true);
    });

    it('should return false for incomplete solution', () => {
      const grid = [
        [1, 2, 0],
        [2, 3, 1],
        [3, 1, 2],
      ];
      const inequalities: Inequality[] = [];

      expect(isValidSolution(grid, inequalities)).toBe(false);
    });

    it('should return false for solution with duplicate in row', () => {
      const grid = [
        [1, 2, 2],
        [2, 3, 1],
        [3, 1, 3],
      ];
      const inequalities: Inequality[] = [];

      expect(isValidSolution(grid, inequalities)).toBe(false);
    });

    it('should return false for solution with duplicate in column', () => {
      const grid = [
        [1, 2, 3],
        [1, 3, 2],
        [3, 1, 2],
      ];
      const inequalities: Inequality[] = [];

      expect(isValidSolution(grid, inequalities)).toBe(false);
    });

    it('should return false for solution violating inequality constraint', () => {
      const grid = [
        [1, 2, 3],
        [2, 3, 1],
        [3, 1, 2],
      ];
      const inequalities: Inequality[] = [
        { row: 0, col: 0, direction: 'right', type: '>' }, // 1 > 2 is FALSE
      ];

      expect(isValidSolution(grid, inequalities)).toBe(false);
    });

    it('should return true for valid 4x4 solution', () => {
      const grid = [
        [1, 2, 3, 4],
        [2, 3, 4, 1],
        [3, 4, 1, 2],
        [4, 1, 2, 3],
      ];
      const inequalities: Inequality[] = [
        { row: 0, col: 0, direction: 'down', type: '<' }, // 1 < 2
        { row: 2, col: 3, direction: 'down', type: '<' }, // 2 < 3
      ];

      expect(isValidSolution(grid, inequalities)).toBe(true);
    });
  });
});
