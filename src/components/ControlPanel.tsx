import { useGame } from '@/contexts/GameContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Difficulty } from '@/types/puzzle';

export function ControlPanel() {
  const { size, difficulty, newPuzzle, checkSolution, showSolution, clearUserInput, getHint, hintsUsed } = useGame();

  const handleSizeChange = (value: string) => {
    const newSize = parseInt(value);
    newPuzzle(newSize, difficulty);
  };

  const handleDifficultyChange = (value: string) => {
    newPuzzle(size, value as Difficulty);
  };

  const handleNewPuzzle = () => {
    newPuzzle(size, difficulty);
  };

  const getDifficultyDisplay = (diff: Difficulty) => {
    switch (diff) {
      case 'easy':
        return '⭐ Easy';
      case 'medium':
        return '⭐⭐ Medium';
      case 'hard':
        return '⭐⭐⭐ Hard';
    }
  };

  return (
    <Card className="w-full bg-gradient-to-br from-pink-50 to-orange-50 border-4 border-purple-200 shadow-xl">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-purple-700">🎮 Controls</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Grid Size Selector */}
        <div>
          <label className="block text-sm font-semibold text-purple-700 mb-2">
            Grid Size
          </label>
          <Select value={size.toString()} onValueChange={handleSizeChange}>
            <SelectTrigger className="w-full h-12 text-lg font-semibold bg-white border-2 border-purple-300">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3" className="text-lg">3×3</SelectItem>
              <SelectItem value="4" className="text-lg">4×4</SelectItem>
              <SelectItem value="5" className="text-lg">5×5</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Difficulty Selector */}
        <div>
          <label className="block text-sm font-semibold text-purple-700 mb-2">
            Difficulty
          </label>
          <Select value={difficulty} onValueChange={handleDifficultyChange}>
            <SelectTrigger className="w-full h-12 text-lg font-semibold bg-white border-2 border-purple-300">
              <SelectValue>
                {getDifficultyDisplay(difficulty)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="easy" className="text-lg">⭐ Easy</SelectItem>
              <SelectItem value="medium" className="text-lg">⭐⭐ Medium</SelectItem>
              <SelectItem value="hard" className="text-lg">⭐⭐⭐ Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-4">
          <Button
            onClick={handleNewPuzzle}
            className="w-full h-14 text-lg font-bold bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg transform hover:scale-105 transition-all"
          >
            🎲 New Puzzle
          </Button>

          <Button
            onClick={checkSolution}
            variant="outline"
            className="w-full h-12 text-lg font-semibold border-2 border-green-400 text-green-700 hover:bg-green-50"
          >
            ✓ Check
          </Button>

          <Button
            onClick={getHint}
            variant="outline"
            className="w-full h-12 text-lg font-semibold border-2 border-yellow-400 text-yellow-700 hover:bg-yellow-50"
          >
            💡 Hint {hintsUsed > 0 && `(${hintsUsed})`}
          </Button>

          <Button
            onClick={showSolution}
            variant="outline"
            className="w-full h-12 text-lg font-semibold border-2 border-blue-400 text-blue-700 hover:bg-blue-50"
          >
            👁️ Show Solution
          </Button>

          <Button
            onClick={clearUserInput}
            variant="outline"
            className="w-full h-12 text-lg font-semibold border-2 border-red-400 text-red-700 hover:bg-red-50"
          >
            🗑️ Clear My Input
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
