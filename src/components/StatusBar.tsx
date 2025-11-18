import { useGame } from '@/contexts/GameContext';

export function StatusBar() {
  const { errors, isComplete, isCorrect, elapsedTime } = useGame();

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isComplete && isCorrect) {
    return (
      <div className="text-center py-6 px-4 bg-gradient-to-r from-green-100 to-emerald-100 rounded-2xl border-4 border-green-400 shadow-lg animate-bounce">
        <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-green-700 mb-2">
          🎉 Amazing! You did it! 🎉
        </div>
        <div className="text-xl sm:text-2xl text-green-600">
          Time: {formatTime(elapsedTime)}
        </div>
      </div>
    );
  }

  if (errors.size > 0) {
    return (
      <div className="text-center py-4 px-4 bg-red-50 rounded-xl border-2 border-red-300">
        <div className="text-xl sm:text-2xl md:text-3xl font-bold text-red-600">
          Oops! Check the red cells 🔴
        </div>
      </div>
    );
  }

  if (isComplete && !isCorrect) {
    return (
      <div className="text-center py-4 px-4 bg-orange-50 rounded-xl border-2 border-orange-300">
        <div className="text-xl sm:text-2xl md:text-3xl font-bold text-orange-600">
          Almost! Check your work 🤔
        </div>
      </div>
    );
  }

  return (
    <div className="text-center py-4 px-4 bg-blue-50 rounded-xl border-2 border-blue-300">
      <div className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-600">
        Fill the grid! 🎯
      </div>
    </div>
  );
}
