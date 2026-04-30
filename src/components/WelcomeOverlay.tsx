import { useState, useEffect, useMemo } from 'react';

interface WelcomeOverlayProps {
  onStart: () => void;
  onShowHelp: () => void;
  onShowAbout: () => void;
}

export function WelcomeOverlay({ onStart, onShowHelp, onShowAbout }: WelcomeOverlayProps) {
  const [visible, setVisible] = useState(true);
  const [animating, setAnimating] = useState(true);

  useEffect(() => {
    // Auto-hide animation after 3 seconds
    const timer = setTimeout(() => setAnimating(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleStart = () => {
    setVisible(false);
    onStart();
  };

  const particles = useMemo(() => Array.from({ length: 20 }).map((_, i) => ({
    left: `${(i * 5 + 3) % 100}%`,
    top: `${(i * 7 + 11) % 100}%`,
    size: `${2 + (i % 4)}px`,
    color: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'][i % 8],
    duration: 3 + (i % 5),
    delay: `${(i * 0.3) % 2}s`,
  })), []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#0a0a1a] transition-opacity duration-1000 ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden">
        {particles.map((p, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              opacity: animating ? 0.6 : 0,
              animation: `float ${p.duration}s ease-in-out infinite`,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative text-center max-w-lg px-8">
        {/* Animated seed/flower icon */}
        <div className="mb-8 flex justify-center">
          <div className="relative w-24 h-24">
            {/* Glowing seed */}
            <div
              className="absolute inset-0 rounded-full bg-gradient-to-r from-violet-500 to-pink-500 animate-pulse"
              style={{ filter: 'blur(20px)', opacity: 0.5 }}
            />
            <div className="absolute inset-4 rounded-full bg-gradient-to-r from-violet-400 to-pink-400" />
            <div className="absolute inset-8 rounded-full bg-white/80" />
          </div>
        </div>

        <h1 className="text-5xl font-bold text-white mb-4 bg-gradient-to-r from-violet-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
          Sound Garden
        </h1>
        
        <p className="text-xl text-white/70 mb-2">
          Grow Your Symphony
        </p>
        
        <p className="text-sm text-white/40 mb-10 max-w-md mx-auto">
          Paint near seeds to grow them into musical plants. Each plant plays its own note.
          Grow all seeds to complete the garden's symphony.
        </p>

        <button
          onClick={handleStart}
          className="btn-primary text-lg px-10 py-4 rounded-full bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 shadow-xl shadow-violet-600/30 hover:shadow-violet-500/50 transition-all duration-300 hover:scale-105"
        >
          Start Growing
        </button>

        <div className="mt-8 flex items-center justify-center gap-6 text-xs text-white/30">
          <button
            onClick={onShowHelp}
            className="flex items-center gap-1.5 hover:text-white/60 transition-colors cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            How to Play
          </button>
          <span className="w-1 h-1 rounded-full bg-white/20" />
          <button
            onClick={onShowAbout}
            className="flex items-center gap-1.5 hover:text-white/60 transition-colors cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            About / Tech
          </button>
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
