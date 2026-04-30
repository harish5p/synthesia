interface GameHUDProps {
  level: number;
  seedsGrown: number;
  totalSeeds: number;
  score: number;
  timeRemaining: number | null;
  crystalsCollected: number;
  totalCrystals: number;
  firefliesCaught: number;
  totalFireflies: number;
}

export function GameHUD({ level, seedsGrown, totalSeeds, score, timeRemaining, crystalsCollected, totalCrystals, firefliesCaught, totalFireflies }: GameHUDProps) {
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercent = totalSeeds > 0 ? (seedsGrown / totalSeeds) * 100 : 0;

  return (
    <div className="absolute top-20 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100vw-2rem)]">
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 px-4 py-2 sm:px-6 sm:py-3 rounded-2xl bg-black/50 backdrop-blur-xl border border-white/10 shadow-2xl">
        {/* Level */}
        <div className="flex flex-col items-center">
          <span className="text-xs text-white/50 uppercase tracking-wider">Level</span>
          <span className="text-xl sm:text-2xl font-bold text-white">{level}</span>
        </div>

        {/* Divider */}
        <div className="w-px h-6 sm:h-10 bg-white/20" />

        {/* Seeds Progress */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/50 uppercase tracking-wider">Seeds</span>
            <span className="text-base sm:text-lg font-semibold text-white">
              {seedsGrown}/{totalSeeds}
            </span>
          </div>
          {/* Progress bar */}
          <div className="w-20 sm:w-32 h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-pink-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
        
        
        {/* Crystals */}
        {totalCrystals > 0 && (
          <>
            <div className="w-px h-6 sm:h-10 bg-white/20" />
            <div className="flex flex-col items-center">
              <span className="text-xs text-white/50 uppercase tracking-wider">Crystals</span>
              <span className="text-lg sm:text-2xl font-bold text-cyan-300">
                {'\u25C6'} {crystalsCollected}/{totalCrystals}
              </span>
            </div>
          </>
        )}
        
        {/* Fireflies */}
        {totalFireflies > 0 && (
          <>
            <div className="w-px h-6 sm:h-10 bg-white/20" />
            <div className="flex flex-col items-center">
              <span className="text-xs text-white/50 uppercase tracking-wider">Fireflies</span>
              <span className="text-lg sm:text-2xl font-bold text-yellow-300">
                {'\u2728'} {firefliesCaught}/{totalFireflies}
              </span>
            </div>
          </>
        )}

        {/* Divider */}
        <div className="w-px h-6 sm:h-10 bg-white/20" />

        {/* Score */}
        <div className="flex flex-col items-center">
          <span className="text-xs text-white/50 uppercase tracking-wider">Score</span>
          <span className="text-xl sm:text-2xl font-bold text-white">{score.toLocaleString()}</span>
        </div>

        {/* Timer (if applicable) */}
        {timeRemaining !== null && (
          <>
            <div className="w-px h-6 sm:h-10 bg-white/20" />
            <div className="flex flex-col items-center">
              <span className="text-xs text-white/50 uppercase tracking-wider">Time</span>
              <span
                className={`text-xl sm:text-2xl font-bold ${
                  timeRemaining < 10 ? 'text-red-400 animate-pulse' : 'text-white'
                }`}
              >
                {formatTime(timeRemaining)}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
