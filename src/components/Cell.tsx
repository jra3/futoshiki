import { useGame } from '@/contexts/GameContext';
import { cn } from '@/lib/utils';

interface CellProps {
  row: number;
  col: number;
}

export function Cell({ row, col }: CellProps) {
  const { userGrid, puzzle, selectedCell, errors, setCell, selectCell } = useGame();

  const value = userGrid[row][col];
  const isGiven = puzzle[row][col] !== 0;
  const isSelected = selectedCell?.[0] === row && selectedCell?.[1] === col;
  const hasError = errors.has(`${row},${col}`);

  const handleClick = () => {
    if (!isGiven) {
      selectCell(row, col);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (isGiven) return;

    const key = e.key;

    // Number input
    if (key >= '1' && key <= '9') {
      const num = parseInt(key);
      const size = userGrid.length;
      if (num >= 1 && num <= size) {
        setCell(row, col, num);
      }
    }

    // Clear cell
    if (key === 'Backspace' || key === 'Delete' || key === '0') {
      setCell(row, col, 0);
    }

    // Arrow key navigation
    if (key.startsWith('Arrow')) {
      e.preventDefault();
      let newRow = row;
      let newCol = col;
      const size = userGrid.length;

      switch (key) {
        case 'ArrowUp':
          newRow = Math.max(0, row - 1);
          break;
        case 'ArrowDown':
          newRow = Math.min(size - 1, row + 1);
          break;
        case 'ArrowLeft':
          newCol = Math.max(0, col - 1);
          break;
        case 'ArrowRight':
          newCol = Math.min(size - 1, col + 1);
          break;
      }

      selectCell(newRow, newCol);
    }
  };

  return (
    <div
      className={cn(
        'flex items-center justify-center',
        'w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20',
        'rounded-lg transition-all duration-200',
        'cursor-pointer select-none',
        'text-2xl sm:text-3xl md:text-4xl font-semibold',
        // Given clue styling
        isGiven && 'bg-gradient-to-br from-blue-100 to-blue-200 text-blue-900 font-bold cursor-default',
        // User input styling
        !isGiven && value === 0 && 'bg-white border-2 border-dashed border-gray-300 text-gray-700 hover:border-blue-300',
        !isGiven && value !== 0 && 'bg-white border-2 border-gray-400 text-gray-800',
        // Selected state
        isSelected && !isGiven && 'ring-4 ring-blue-400 ring-offset-2 scale-105 shadow-lg',
        // Error state
        hasError && 'bg-red-100 border-red-400 text-red-700 animate-shake',
        // Focus styles
        !isGiven && 'focus:outline-none focus:ring-4 focus:ring-blue-400 focus:ring-offset-2'
      )}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={isGiven ? -1 : 0}
      role="button"
      aria-label={`Cell ${row + 1}, ${col + 1}${isGiven ? ' (given)' : ''}`}
    >
      {value !== 0 ? value : ''}
    </div>
  );
}
