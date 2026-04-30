import { useEffect, useState, useMemo } from 'react';

interface LevelCompleteProps {
  level: number;
  seedsGrown: number;
  totalSeeds: number;
  score: number;
  onNextLevel: () => void;
}

export function LevelComplete({ level, seedsGrown, totalSeeds, score, onNextLevel }: LevelCompleteProps) {
  const [visible, setVisible] = useState(false);
  const isPerfect = seedsGrown === totalSeeds;

  useEffect(() => {
    // Animate in
    const timer = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const sparkles = useMemo(() => Array.from({ length: 12 }).map((_, i) => ({
    left: `${10 + (i * 7) % 80}%`,
    top: `${10 + (i * 11) % 80}%`,
    delay: `${(i * 0.2) % 2}s`,
    duration: `${1 + (i % 3)}s`,
  })), []);

  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm transition-opacity duration-500 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className={`relative max-w-md w-full mx-4 p-8 rounded-3xl bg-gradient-to-br from-[#1a0a2a] to-[#0a0a1a] border border-white/10 shadow-2xl transform transition-all duration-500 ${
          visible ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
        }`}
      >
        {/* Sparkle effects */}
        {/* Sparkle effects */}
        <div className="absolute inset-0 overflow-hidden rounded-3xl">
          {sparkles.map((s, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full animate-ping"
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
          {/* Title */}
          <div className="mb-2">
            <span className="text-sm text-white/50 uppercase tracking-wider">Level {level}</span>
          </div>
          <h2 className="text-4xl font-bold mb-2 bg-gradient-to-r from-violet-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
            {isPerfect ? 'Perfect Garden!' : 'Level Complete!'}
          </h2>
          <p className="text-white/60 mb-6">
            {isPerfect
              ? 'All seeds bloomed in harmony'
              : `${seedsGrown} of ${totalSeeds} seeds grew`}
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

          {/* Perfect bonus */}
          {isPerfect && (
            <div className="mb-6 p-3 rounded-xl bg-violet-500/20 border border-violet-500/30">
              <span className="text-violet-300 font-semibold">+200 Perfect Bonus!</span>
            </div>
          )}

          {/* Next level button */}
          <button
            onClick={onNextLevel}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white font-semibold text-lg shadow-xl shadow-violet-600/30 hover:shadow-violet-500/50 transition-all duration-300 hover:scale-[1.02]"
          >
            Next Level →
          </button>
        </div>
      </div>
    </div>
  );
}
