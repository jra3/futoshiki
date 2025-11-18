import { useGame } from '@/contexts/GameContext';
import type { Inequality } from '@/types/puzzle';
import { cn } from '@/lib/utils';

interface InequalitySymbolProps {
  inequality: Inequality;
}

export function InequalitySymbol({ inequality }: InequalitySymbolProps) {
  const { userGrid } = useGame();

  const { row, col, direction, type } = inequality;

  // Get the two values being compared
  let leftRow = row;
  let leftCol = col;
  let rightRow = row;
  let rightCol = col;

  if (direction === 'right') {
    rightCol = col + 1;
  } else {
    rightRow = row + 1;
  }

  const leftVal = userGrid[leftRow][leftCol];
  const rightVal = userGrid[rightRow][rightCol];

  // Check if constraint is violated
  const isViolated =
    leftVal !== 0 &&
    rightVal !== 0 &&
    ((type === '>' && leftVal <= rightVal) || (type === '<' && leftVal >= rightVal));

  // Check if constraint is satisfied (for showing green feedback)
  const isSatisfied =
    leftVal !== 0 &&
    rightVal !== 0 &&
    ((type === '>' && leftVal > rightVal) || (type === '<' && leftVal < rightVal));

  const symbol = type === '>' ? '>' : '<';

  return (
    <div
      className={cn(
        'flex items-center justify-center font-bold',
        'transition-all duration-200',
        // Horizontal inequality
        direction === 'right' && 'text-xl sm:text-2xl md:text-3xl mx-1',
        // Vertical inequality
        direction === 'down' && 'text-xl sm:text-2xl md:text-3xl my-1',
        // Normal state - vibrant purple/orange
        !isViolated && !isSatisfied && 'text-purple-500',
        // Violated state - bright red with pulse
        isViolated && 'text-red-500 animate-pulse',
        // Satisfied state - happy green
        isSatisfied && 'text-green-500'
      )}
      aria-label={`${type === '>' ? 'greater than' : 'less than'}`}
    >
      {symbol}
    </div>
  );
}
