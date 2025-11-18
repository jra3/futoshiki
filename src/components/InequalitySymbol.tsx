import type { Inequality } from '@/types/puzzle';
import { cn } from '@/lib/utils';

interface InequalitySymbolProps {
  inequality: Inequality;
}

export function InequalitySymbol({ inequality }: InequalitySymbolProps) {
  const { direction, type } = inequality;

  const symbol = type === '>' ? '>' : '<';

  return (
    <div
      className={cn(
        'flex items-center justify-center font-bold text-purple-500',
        'transition-all duration-200',
        // Horizontal inequality
        direction === 'right' && 'text-xl sm:text-2xl md:text-3xl mx-1',
        // Vertical inequality - rotated 90 degrees
        direction === 'down' && 'text-xl sm:text-2xl md:text-3xl my-1 rotate-90'
      )}
      aria-label={`${type === '>' ? 'greater than' : 'less than'}`}
    >
      {symbol}
    </div>
  );
}
