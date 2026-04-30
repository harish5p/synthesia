import { useEffect, useState, useMemo, useCallback } from 'react';

interface GameCompleteProps {
  totalScore: number;
  totalPlants: number;
  onRestart: () => void;
}

export function GameComplete({ totalScore, totalPlants, onRestart }: GameCompleteProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const particles = useMemo(() => Array.from({ length: 20 }).map((_, i) => ({
    left: `${(i * 5 + 3) % 100}%`,
    top: `${(i * 7 + 11) % 100}%`,
    size: `${2 + (i % 4)}px`,
    color: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'][i % 8],
    duration: 3 + (i % 5),
    delay: `${(i * 0.3) % 2}s`,
  })), []);

  const handleShare = useCallback(async () => {
    const shareData = {
      title: 'Sound Garden',
      text: `I grew a musical garden with ${totalPlants} plants and scored ${totalScore.toLocaleString()} points! Play Sound Garden — grow a symphony by painting.`,
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        alert('Link copied to clipboard!');
      }
    } catch {
      // User cancelled or API unavailable
    }
  }, [totalScore, totalPlants]);

  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center bg-black/80 backdrop-blur-md transition-opacity duration-700 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className={`relative max-w-lg w-full mx-4 p-10 rounded-3xl bg-gradient-to-br from-[#1a0a2a] to-[#0a0a1a] border border-white/10 shadow-2xl transform transition-all duration-700 ${
          visible ? 'scale-100 translate-y-0' : 'scale-90 translate-y-8'
        }`}
      >
        {/* Celebration particles */}
        <div className="absolute inset-0 overflow-hidden rounded-3xl">
          {particles.map((p, i) => (
            <div
              key={i}
              className="absolute rounded-full animate-float"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                opacity: 0.6,
                animation: `float ${p.duration}s ease-in-out infinite`,
                animationDelay: p.delay,
              }}
            />
          ))}
        </div>

        {/* Content */}
        <div className="relative text-center">
          {/* Icon */}
          <div className="mb-4 text-6xl">🌸</div>

          {/* Title */}
          <h2 className="text-5xl font-bold mb-3 bg-gradient-to-r from-violet-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
            Garden Complete!
          </h2>
          <p className="text-white/60 mb-8 text-lg">
            You've created a complete musical garden
          </p>

          {/* Stats */}
          <div className="flex justify-center gap-10 mb-10">
            <div className="flex flex-col items-center">
              <span className="text-4xl font-bold text-white">{totalScore.toLocaleString()}</span>
              <span className="text-sm text-white/50">Total Score</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-4xl font-bold text-white">{totalPlants}</span>
              <span className="text-sm text-white/50">Plants Grown</span>
            </div>
          </div>

          {/* Message */}
          <p className="text-white/40 mb-8 text-sm">
            Every stroke brought life and sound to your garden
          </p>

          {/* Buttons */}
          <div className="flex gap-4">
            <button
              onClick={onRestart}
              className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white font-semibold text-lg shadow-xl shadow-violet-600/30 hover:shadow-violet-500/50 transition-all duration-300 hover:scale-[1.02]"
            >
              Play Again
            </button>
            <button
              onClick={handleShare}
              className="flex-1 py-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-lg transition-all duration-300 hover:scale-[1.02]"
            >
              Share Garden
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-20px) translateX(10px); }
          50% { transform: translateY(-10px) translateX(-5px); }
          75% { transform: translateY(-15px) translateX(8px); }
        }
      `}</style>
    </div>
  );
}
