import { useGame } from '@/contexts/GameContext';

export function Timer() {
  const { elapsedTime, startTime } = useGame();

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!startTime) {
    return (
      <div className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-400">
        ⏱️ 00:00
      </div>
    );
  }

  return (
    <div className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-600 animate-pulse">
      ⏱️ {formatTime(elapsedTime)}
    </div>
  );
}
