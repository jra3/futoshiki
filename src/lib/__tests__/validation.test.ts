import { describe, it, expect } from 'vitest';
import {
  isValidInRow,
  isValidInColumn,
  isValidPlacement,
  isGridComplete,
  getPossibleValues,
} from '../validation';
import type { Inequality } from '@/types/puzzle';

describe('Validation Utilities', () => {
  describe('isValidInRow', () => {
    it('should return true when number is not in row', () => {
      const grid = [
        [1, 2, 3],
        [0, 0, 0],
        [0, 0, 0],
      ];
      expect(isValidInRow(grid, 1, 1)).toBe(true);
      expect(isValidInRow(grid, 1, 2)).toBe(true);
    });

    it('should return false when number is already in row', () => {
      const grid = [
        [1, 2, 3],
        [0, 0, 0],
        [0, 0, 0],
      ];
      expect(isValidInRow(grid, 0, 1)).toBe(false);
      expect(isValidInRow(grid, 0, 2)).toBe(false);
      expect(isValidInRow(grid, 0, 3)).toBe(false);
    });
  });

  describe('isValidInColumn', () => {
    it('should return true when number is not in column', () => {
      const grid = [
        [1, 0, 0],
        [2, 0, 0],
        [3, 0, 0],
      ];
      expect(isValidInColumn(grid, 0, 4)).toBe(true);
      expect(isValidInColumn(grid, 1, 1)).toBe(true);
    });

    it('should return false when number is already in column', () => {
      const grid = [
        [1, 0, 0],
        [2, 0, 0],
        [3, 0, 0],
      ];
      expect(isValidInColumn(grid, 0, 1)).toBe(false);
      expect(isValidInColumn(grid, 0, 2)).toBe(false);
      expect(isValidInColumn(grid, 0, 3)).toBe(false);
    });
  });

  describe('isValidPlacement with inequality constraints', () => {
    it('should allow placement when no constraints exist', () => {
      const grid = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [];

      expect(isValidPlacement(grid, inequalities, 0, 0, 1)).toBe(true);
      expect(isValidPlacement(grid, inequalities, 1, 1, 2)).toBe(true);
    });

    it('should enforce greater-than constraint', () => {
      const grid = [
        [3, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [
        { row: 0, col: 0, direction: 'right', type: '>' }
      ];

      // grid[0][0] = 3, so grid[0][1] must be < 3
      expect(isValidPlacement(grid, inequalities, 0, 1, 1)).toBe(true);
      expect(isValidPlacement(grid, inequalities, 0, 1, 2)).toBe(true);
      expect(isValidPlacement(grid, inequalities, 0, 1, 3)).toBe(false);
      expect(isValidPlacement(grid, inequalities, 0, 1, 4)).toBe(false);
    });

    it('should enforce less-than constraint', () => {
      const grid = [
        [2, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [
        { row: 0, col: 0, direction: 'right', type: '<' }
      ];

      // grid[0][0] = 2, so grid[0][1] must be > 2
      expect(isValidPlacement(grid, inequalities, 0, 1, 1)).toBe(false);
      expect(isValidPlacement(grid, inequalities, 0, 1, 2)).toBe(false);
      expect(isValidPlacement(grid, inequalities, 0, 1, 3)).toBe(true);
    });

    it('should enforce downward constraint', () => {
      const grid = [
        [4, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [
        { row: 0, col: 0, direction: 'down', type: '>' }
      ];

      // grid[0][0] = 4, so grid[1][0] must be < 4
      expect(isValidPlacement(grid, inequalities, 1, 0, 1)).toBe(true);
      expect(isValidPlacement(grid, inequalities, 1, 0, 3)).toBe(true);
      expect(isValidPlacement(grid, inequalities, 1, 0, 4)).toBe(false);
      expect(isValidPlacement(grid, inequalities, 1, 0, 5)).toBe(false);
    });

    it('should allow placement when one side of constraint is empty', () => {
      const grid = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [
        { row: 0, col: 0, direction: 'right', type: '>' }
      ];

      // Empty cells can't violate constraints yet
      expect(isValidPlacement(grid, inequalities, 0, 0, 3)).toBe(true);
      expect(isValidPlacement(grid, inequalities, 0, 1, 2)).toBe(true);
    });

    it('should handle multiple constraints', () => {
      const grid = [
        [3, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [
        { row: 0, col: 0, direction: 'right', type: '>' }, // 3 > grid[0][1]
        { row: 0, col: 0, direction: 'down', type: '<' }   // 3 < grid[1][0]
      ];

      // grid[0][1] must be < 3 (from first constraint)
      expect(isValidPlacement(grid, inequalities, 0, 1, 1)).toBe(true);
      expect(isValidPlacement(grid, inequalities, 0, 1, 3)).toBe(false);

      // grid[1][0] must be > 3 (from second constraint)
      expect(isValidPlacement(grid, inequalities, 1, 0, 4)).toBe(true);
      expect(isValidPlacement(grid, inequalities, 1, 0, 2)).toBe(false);
    });
  });

  describe('isGridComplete', () => {
    it('should return true for complete grid', () => {
      const grid = [
        [1, 2, 3],
        [2, 3, 1],
        [3, 1, 2],
      ];
      expect(isGridComplete(grid)).toBe(true);
    });

    it('should return false for incomplete grid', () => {
      const grid = [
        [1, 0, 3],
        [2, 3, 1],
        [3, 1, 2],
      ];
      expect(isGridComplete(grid)).toBe(false);
    });

    it('should return false for empty grid', () => {
      const grid = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      expect(isGridComplete(grid)).toBe(false);
    });
  });

  describe('getPossibleValues', () => {
    it('should return all values for empty grid with no constraints', () => {
      const grid = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [];

      const possible = getPossibleValues(grid, inequalities, 0, 0);
      expect(possible).toEqual([1, 2, 3]);
    });

    it('should exclude values present in same row', () => {
      const grid = [
        [1, 2, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [];

      const possible = getPossibleValues(grid, inequalities, 0, 2);
      expect(possible).toEqual([3]);
    });

    it('should exclude values present in same column', () => {
      const grid = [
        [1, 0, 0],
        [2, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [];

      const possible = getPossibleValues(grid, inequalities, 2, 0);
      expect(possible).toEqual([3]);
    });

    it('should respect inequality constraints', () => {
      const grid = [
        [4, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [
        { row: 0, col: 0, direction: 'right', type: '>' }
      ];

      // grid[0][1] must be < 4, so only 1, 2, 3 possible
      const possible = getPossibleValues(grid, inequalities, 0, 1);
      expect(possible).toEqual([1, 2, 3]);
    });

    it('should return empty array when no valid values exist', () => {
      const grid = [
        [1, 2, 3],
        [0, 0, 0],
        [0, 0, 0],
      ];
      const inequalities: Inequality[] = [];

      // Row already has 1, 2, 3
      const possible = getPossibleValues(grid, inequalities, 0, 0);
      expect(possible).toEqual([]);
    });
  });
});
