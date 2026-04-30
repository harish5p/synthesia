import { useEffect, useState, useMemo } from 'react';

interface LevelFailedProps {
  level: number;
  seedsGrown: number;
  totalSeeds: number;
  score: number;
  onRetry: () => void;
}

export function LevelFailed({ level, seedsGrown, totalSeeds, score, onRetry }: LevelFailedProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const dimSpots = useMemo(() => Array.from({ length: 8 }).map((_, i) => ({
    left: `${10 + (i * 11) % 80}%`,
    top: `${10 + (i * 7) % 80}%`,
    delay: `${(i * 0.4) % 2}s`,
    duration: `${2 + (i % 3)}s`,
  })), []);

  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center bg-black/80 backdrop-blur-sm transition-opacity duration-700 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className={`relative max-w-md w-full mx-4 p-8 rounded-3xl bg-gradient-to-br from-[#1a0a15] to-[#0a0a1a] border border-white/10 shadow-2xl transform transition-all duration-500 ${
          visible ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
        }`}
      >
        {/* Dim floating spots */}
        <div className="absolute inset-0 overflow-hidden rounded-3xl">
          {dimSpots.map((s, i) => (
            <div
              key={i}
              className="absolute w-1.5 h-1.5 bg-white/20 rounded-full animate-pulse"
              style={{
                left: s.left,
                top: s.top,
                animationDelay: s.delay,
                animationDuration: s.duration,
              }}
            />
          ))}
        </div>

        {/* Content */}
        <div className="relative text-center">
          <div className="mb-2">
            <span className="text-sm text-white/40 uppercase tracking-wider">Level {level}</span>
          </div>
          <h2 className="text-4xl font-bold mb-2 bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
            The Garden Sleeps
          </h2>
          <p className="text-white/50 mb-6">
            {seedsGrown} of {totalSeeds} seeds grew before time ran out
          </p>

          {/* Stats */}
          <div className="flex justify-center gap-8 mb-8">
            <div className="flex flex-col items-center">
              <span className="text-3xl font-bold text-white">{seedsGrown}</span>
              <span className="text-xs text-white/50">Seeds Grown</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-3xl font-bold text-white">{score.toLocaleString()}</span>
              <span className="text-xs text-white/50">Score</span>
            </div>
          </div>

          {/* Encouragement */}
          <p className="text-white/30 mb-6 text-sm italic">
            Bring it back to song. The seeds remember your touch.
          </p>

          {/* Retry button */}
          <button
            onClick={onRetry}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-semibold text-lg shadow-xl shadow-amber-600/30 hover:shadow-amber-500/50 transition-all duration-300 hover:scale-[1.02]"
          >
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
}
