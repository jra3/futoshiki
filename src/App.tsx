import { GameProvider } from './contexts/GameContext';
import { FutoshikiGrid } from './components/FutoshikiGrid';
import { ControlPanel } from './components/ControlPanel';
import { Timer } from './components/Timer';
import { StatusBar } from './components/StatusBar';

function App() {
  return (
    <GameProvider>
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-pink-50 to-blue-50 p-4 sm:p-6 md:p-8">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            🎮 Futoshiki Puzzle Fun! 🎮
          </h1>
          <Timer />
        </div>

        {/* Main Layout */}
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-row gap-6 lg:gap-8 items-start justify-center">
            {/* Left: Control Panel */}
            <div className="w-80 flex-shrink-0">
              <ControlPanel />

              {/* Status Bar - below controls */}
              <div className="mt-6">
                <StatusBar />
              </div>
            </div>

            {/* Right: Puzzle Grid */}
            <div className="flex justify-center">
              <FutoshikiGrid />
            </div>
          </div>
        </div>
      </div>
    </GameProvider>
  );
}

export default App;
