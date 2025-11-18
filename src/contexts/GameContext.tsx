import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Difficulty, Inequality } from '@/types/puzzle';
import { generatePuzzle } from '@/lib/generator';
import { isValidPlacement } from '@/lib/validation';

interface GameState {
  size: number;
  difficulty: Difficulty;
  puzzle: number[][];
  solution: number[][];
  inequalities: Inequality[];
  userGrid: number[][];
  selectedCell: [number, number] | null;
  errors: Set<string>;
  isComplete: boolean;
  isCorrect: boolean;
  startTime: number | null;
  elapsedTime: number;
  isPaused: boolean;
  hintsUsed: number;
}

interface GameContextType extends GameState {
  newPuzzle: (size: number, difficulty: Difficulty) => void;
  setCell: (row: number, col: number, value: number) => void;
  selectCell: (row: number, col: number) => void;
  checkSolution: () => void;
  showSolution: () => void;
  clearUserInput: () => void;
  getHint: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [size, setSize] = useState(4);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [puzzle, setPuzzle] = useState<number[][]>([]);
  const [solution, setSolution] = useState<number[][]>([]);
  const [inequalities, setInequalities] = useState<Inequality[]>([]);
  const [userGrid, setUserGrid] = useState<number[][]>([]);
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [errors, setErrors] = useState<Set<string>>(new Set());
  const [isComplete, setIsComplete] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);

  // Timer effect
  useEffect(() => {
    if (!startTime || isPaused || isComplete) return;

    const interval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime, isPaused, isComplete]);

  const newPuzzle = useCallback((newSize: number, newDifficulty: Difficulty) => {
    const generated = generatePuzzle(newSize, newDifficulty);

    // Set all state in a batch, with size/difficulty last to prevent rendering issues
    setPuzzle(generated.puzzle);
    setSolution(generated.solution);
    setInequalities(generated.inequalities);
    setUserGrid(generated.puzzle.map(row => [...row]));
    setSelectedCell(null);
    setErrors(new Set());
    setIsComplete(false);
    setIsCorrect(false);
    setStartTime(null);
    setElapsedTime(0);
    setIsPaused(false);
    setHintsUsed(0);
    setSize(newSize);
    setDifficulty(newDifficulty);
  }, []);

  const validateGrid = useCallback((grid: number[][]): Set<string> => {
    const newErrors = new Set<string>();

    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        const value = grid[row][col];
        if (value === 0) continue;

        // Check row duplicates
        for (let c = 0; c < size; c++) {
          if (c !== col && grid[row][c] === value) {
            newErrors.add(`${row},${col}`);
            newErrors.add(`${row},${c}`);
          }
        }

        // Check column duplicates
        for (let r = 0; r < size; r++) {
          if (r !== row && grid[r][col] === value) {
            newErrors.add(`${row},${col}`);
            newErrors.add(`${r},${col}`);
          }
        }
      }
    }

    // Check inequality constraints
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

      // Only check if both cells are filled
      if (leftVal !== 0 && rightVal !== 0) {
        const isValid = constraint.type === '>'
          ? leftVal > rightVal
          : leftVal < rightVal;

        if (!isValid) {
          newErrors.add(`${leftRow},${leftCol}`);
          newErrors.add(`${rightRow},${rightCol}`);
        }
      }
    }

    return newErrors;
  }, [size, inequalities]);

  const checkCompletion = useCallback((grid: number[][]): boolean => {
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        if (grid[row][col] === 0) return false;
      }
    }
    return true;
  }, [size]);

  const setCell = useCallback((row: number, col: number, value: number) => {
    // Don't allow editing given clues
    if (puzzle[row][col] !== 0) return;

    // Start timer on first input
    if (!startTime && value !== 0) {
      setStartTime(Date.now());
    }

    const newGrid = userGrid.map((r, i) =>
      i === row ? r.map((c, j) => j === col ? value : c) : [...r]
    );

    setUserGrid(newGrid);

    // Validate
    const newErrors = validateGrid(newGrid);
    setErrors(newErrors);

    // Check if complete
    const complete = checkCompletion(newGrid);
    setIsComplete(complete);

    if (complete && newErrors.size === 0) {
      // Check if correct
      const correct = newGrid.every((row, i) =>
        row.every((cell, j) => cell === solution[i][j])
      );
      setIsCorrect(correct);
      if (correct) {
        setIsPaused(true);
      }
    } else {
      setIsCorrect(false);
    }
  }, [puzzle, userGrid, startTime, validateGrid, checkCompletion, solution]);

  const selectCell = useCallback((row: number, col: number) => {
    setSelectedCell([row, col]);
  }, []);

  const checkSolution = useCallback(() => {
    const newErrors = validateGrid(userGrid);
    setErrors(newErrors);
  }, [userGrid, validateGrid]);

  const showSolution = useCallback(() => {
    setUserGrid(solution.map(row => [...row]));
    setErrors(new Set());
    setIsComplete(true);
    setIsCorrect(true);
    setIsPaused(true);
  }, [solution]);

  const clearUserInput = useCallback(() => {
    setUserGrid(puzzle.map(row => [...row]));
    setErrors(new Set());
    setIsComplete(false);
    setIsCorrect(false);
    setStartTime(null);
    setElapsedTime(0);
    setSelectedCell(null);
  }, [puzzle]);

  const getHint = useCallback(() => {
    // Find all empty cells
    const emptyCells: Array<[number, number]> = [];
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        if (userGrid[row][col] === 0) {
          emptyCells.push([row, col]);
        }
      }
    }

    if (emptyCells.length === 0) return;

    // Pick a random empty cell
    const randomIndex = Math.floor(Math.random() * emptyCells.length);
    const [row, col] = emptyCells[randomIndex];

    // Fill it with the correct value
    setCell(row, col, solution[row][col]);
    setHintsUsed(prev => prev + 1);
  }, [size, userGrid, solution, setCell]);

  // Initialize with a puzzle
  useEffect(() => {
    newPuzzle(4, 'easy');
  }, []);

  const value: GameContextType = {
    size,
    difficulty,
    puzzle,
    solution,
    inequalities,
    userGrid,
    selectedCell,
    errors,
    isComplete,
    isCorrect,
    startTime,
    elapsedTime,
    isPaused,
    hintsUsed,
    newPuzzle,
    setCell,
    selectCell,
    checkSolution,
    showSolution,
    clearUserInput,
    getHint,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
