import { describe, it, expect } from 'vitest';
import {
  generateLatinSquare,
  generateInequalities,
  removeClues,
  generatePuzzle,
} from '../generator';
import { isValidSolution, hasUniqueSolution } from '../solver';

describe('Generator', () => {
  describe('generateLatinSquare', () => {
    it('should generate a valid 3x3 Latin square', () => {
      const grid = generateLatinSquare(3);

      expect(grid).toHaveLength(3);
      expect(grid[0]).toHaveLength(3);

      // Verify it's a valid Latin square
      const inequalities: any[] = [];
      expect(isValidSolution(grid, inequalities)).toBe(true);
    });

    it('should generate a valid 4x4 Latin square', () => {
      const grid = generateLatinSquare(4);

      expect(grid).toHaveLength(4);
      expect(grid[0]).toHaveLength(4);

      const inequalities: any[] = [];
      expect(isValidSolution(grid, inequalities)).toBe(true);
    });

    it('should generate a valid 5x5 Latin square', () => {
      const grid = generateLatinSquare(5);

      expect(grid).toHaveLength(5);
      expect(grid[0]).toHaveLength(5);

      const inequalities: any[] = [];
      expect(isValidSolution(grid, inequalities)).toBe(true);
    });

    it('should generate different Latin squares on multiple calls', () => {
      const grid1 = generateLatinSquare(3);
      const grid2 = generateLatinSquare(3);

      // With randomization, should be very unlikely to get same grid
      // (Check at least one cell is different)
      let hasDifference = false;
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          if (grid1[i][j] !== grid2[i][j]) {
            hasDifference = true;
            break;
          }
        }
      }

      expect(hasDifference).toBe(true);
    });

    it('should fill all cells with valid numbers', () => {
      const grid = generateLatinSquare(4);

      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
          expect(grid[row][col]).toBeGreaterThanOrEqual(1);
          expect(grid[row][col]).toBeLessThanOrEqual(4);
        }
      }
    });
  });

  describe('generateInequalities', () => {
    it('should generate specified number of inequalities', () => {
      const solution = [
        [1, 2, 3],
        [2, 3, 1],
        [3, 1, 2],
      ];

      const inequalities = generateInequalities(solution, 5);
      expect(inequalities).toHaveLength(5);
    });

    it('should generate inequalities that match the solution', () => {
      const solution = [
        [1, 2, 3],
        [2, 3, 1],
        [3, 1, 2],
      ];

      const inequalities = generateInequalities(solution, 10);

      // Verify each inequality is satisfied by the solution
      for (const ineq of inequalities) {
        let leftVal = solution[ineq.row][ineq.col];
        let rightVal;

        if (ineq.direction === 'right') {
          rightVal = solution[ineq.row][ineq.col + 1];
        } else {
          rightVal = solution[ineq.row + 1][ineq.col];
        }

        if (ineq.type === '>') {
          expect(leftVal).toBeGreaterThan(rightVal);
        } else {
          expect(leftVal).toBeLessThan(rightVal);
        }
      }
    });

    it('should limit inequalities to maximum possible', () => {
      const solution = [
        [1, 2],
        [2, 1],
      ];

      // 2x2 has max 4 possible inequality positions (2 horizontal + 2 vertical)
      const inequalities = generateInequalities(solution, 100);
      expect(inequalities.length).toBeLessThanOrEqual(4);
    });

    it('should generate both horizontal and vertical inequalities', () => {
      const solution = generateLatinSquare(4);
      const inequalities = generateInequalities(solution, 20);

      const hasRight = inequalities.some(ineq => ineq.direction === 'right');
      const hasDown = inequalities.some(ineq => ineq.direction === 'down');

      expect(hasRight).toBe(true);
      expect(hasDown).toBe(true);
    });
  });

  describe('removeClues', () => {
    it('should remove clues from a complete grid', () => {
      const solution = generateLatinSquare(3);
      const inequalities = generateInequalities(solution, 5);

      const puzzle = removeClues(solution, inequalities, 'easy');

      // Count empty cells
      let emptyCount = 0;
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
          if (puzzle[row][col] === 0) {
            emptyCount++;
          }
        }
      }

      // Should have removed some clues
      expect(emptyCount).toBeGreaterThan(0);
    });

    it('should maintain unique solution after removing clues', () => {
      const solution = generateLatinSquare(4);
      const inequalities = generateInequalities(solution, 8);

      const puzzle = removeClues(solution, inequalities, 'medium');

      expect(hasUniqueSolution(puzzle, inequalities)).toBe(true);
    });

    it('should remove more clues for harder difficulties', () => {
      const solution = generateLatinSquare(5);
      const inequalities = generateInequalities(solution, 10);

      const easyPuzzle = removeClues([...solution.map(r => [...r])], inequalities, 'easy');
      const hardPuzzle = removeClues([...solution.map(r => [...r])], inequalities, 'hard');

      const countEmpty = (grid: number[][]) => {
        let count = 0;
        for (const row of grid) {
          for (const cell of row) {
            if (cell === 0) count++;
          }
        }
        return count;
      };

      const easyEmpty = countEmpty(easyPuzzle);
      const hardEmpty = countEmpty(hardPuzzle);

      // Hard should have more empty cells than easy
      expect(hardEmpty).toBeGreaterThanOrEqual(easyEmpty);
    });

    it('should not modify the original solution', () => {
      const solution = generateLatinSquare(3);
      const originalCopy = solution.map(row => [...row]);
      const inequalities = generateInequalities(solution, 5);

      removeClues(solution, inequalities, 'medium');

      // Original should be unchanged
      expect(solution).toEqual(originalCopy);
    });
  });

  describe('generatePuzzle', () => {
    it('should generate a complete valid puzzle for size 3', () => {
      const result = generatePuzzle(3, 'easy');

      expect(result.puzzle).toHaveLength(3);
      expect(result.solution).toHaveLength(3);
      expect(result.inequalities).toBeInstanceOf(Array);

      // Solution should be valid
      expect(isValidSolution(result.solution, result.inequalities)).toBe(true);

      // Puzzle should have unique solution
      expect(hasUniqueSolution(result.puzzle, result.inequalities)).toBe(true);
    });

    it('should generate valid puzzles for all difficulty levels', () => {
      const difficulties: Array<'easy' | 'medium' | 'hard'> = ['easy', 'medium', 'hard'];

      for (const difficulty of difficulties) {
        const result = generatePuzzle(4, difficulty);

        expect(isValidSolution(result.solution, result.inequalities)).toBe(true);
        expect(hasUniqueSolution(result.puzzle, result.inequalities)).toBe(true);
      }
    });

    it('should generate puzzle with fewer clues for higher difficulty', () => {
      const easy = generatePuzzle(5, 'easy');
      const hard = generatePuzzle(5, 'hard');

      const countClues = (grid: number[][]) => {
        let count = 0;
        for (const row of grid) {
          for (const cell of row) {
            if (cell !== 0) count++;
          }
        }
        return count;
      };

      const easyClues = countClues(easy.puzzle);
      const hardClues = countClues(hard.puzzle);

      expect(hardClues).toBeLessThanOrEqual(easyClues);
    });

    it('should generate puzzle where solution solves the puzzle', () => {
      const result = generatePuzzle(4, 'medium');

      // Every given clue in puzzle should match solution
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
          if (result.puzzle[row][col] !== 0) {
            expect(result.puzzle[row][col]).toBe(result.solution[row][col]);
          }
        }
      }
    });

    it('should generate different puzzles on multiple calls', () => {
      const puzzle1 = generatePuzzle(3, 'easy');
      const puzzle2 = generatePuzzle(3, 'easy');

      // Solutions should be different (very high probability with randomization)
      expect(puzzle1.solution).not.toEqual(puzzle2.solution);
    });
  });
});
