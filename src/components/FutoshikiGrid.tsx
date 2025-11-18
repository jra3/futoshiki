import { useGame } from '@/contexts/GameContext';
import { Cell } from './Cell';
import { InequalitySymbol } from './InequalitySymbol';
import type { Inequality } from '@/types/puzzle';

export function FutoshikiGrid() {
  const { size, userGrid, inequalities } = useGame();

  // Helper to find inequality between two cells
  const findInequality = (row: number, col: number, direction: 'right' | 'down'): Inequality | null => {
    return inequalities.find(
      ineq => ineq.row === row && ineq.col === col && ineq.direction === direction
    ) || null;
  };

  return (
    <div className="inline-block p-4 sm:p-6 md:p-8 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl shadow-2xl">
      <div className="flex flex-col gap-0">
        {userGrid.map((row, rowIndex) => (
          <div key={rowIndex}>
            {/* Row of cells with horizontal inequalities */}
            <div className="flex items-center gap-0">
              {row.map((_, colIndex) => (
                <div key={colIndex} className="flex items-center">
                  <Cell row={rowIndex} col={colIndex} />
                  {/* Horizontal inequality (right) */}
                  {colIndex < size - 1 && (
                    <div className="w-6 sm:w-8 flex justify-center">
                      {findInequality(rowIndex, colIndex, 'right') ? (
                        <InequalitySymbol
                          inequality={findInequality(rowIndex, colIndex, 'right')!}
                        />
                      ) : (
                        <div className="w-4" />
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Row of vertical inequalities (down) */}
            {rowIndex < size - 1 && (
              <div className="flex items-center h-6 sm:h-8 gap-0">
                {row.map((_, colIndex) => (
                  <div key={colIndex} className="flex items-center">
                    <div className="w-14 h-6 sm:w-16 sm:h-8 md:w-20 flex justify-center items-center">
                      {findInequality(rowIndex, colIndex, 'down') ? (
                        <InequalitySymbol
                          inequality={findInequality(rowIndex, colIndex, 'down')!}
                        />
                      ) : (
                        <div className="h-4" />
                      )}
                    </div>
                    {/* Spacing for horizontal inequalities */}
                    {colIndex < size - 1 && <div className="w-6 sm:w-8" />}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
