interface HelpOverlayProps {
  onClose: () => void;
}

export function HelpOverlay({ onClose }: HelpOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto rounded-2xl bg-gradient-to-b from-[#1a0a2a] to-[#0a0a1a] border border-white/10 shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-8 py-5 bg-[#1a0a2a]/90 backdrop-blur-xl border-b border-white/10 rounded-t-2xl">
          <h2 className="text-2xl font-bold text-white">How to Play</h2>
          <button
            onClick={onClose}
            className="btn-secondary px-3 py-1.5 rounded-full"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-8 py-6 space-y-8">
          {/* Core Concept */}
          <section>
            <h3 className="text-lg font-semibold text-violet-400 mb-3">The Idea</h3>
            <p className="text-white/70 leading-relaxed">
              Grow a musical garden by painting on the canvas. Glowing seeds are waiting to
              bloom into musical plants. Paint near a seed to bring it to life -- each plant
              plays its own note, and together they form a symphony.
            </p>
          </section>

          {/* Step by Step */}
          <section>
            <h3 className="text-lg font-semibold text-violet-400 mb-4">Step by Step</h3>
            <ol className="space-y-4">
              {[
                {
                  step: '1',
                  title: 'Spot the Seeds',
                  desc: 'Each level scatters glowing orbs across the canvas. They pulse gently so you can find them.',
                },
                {
                  step: '2',
                  title: 'Paint Near a Seed',
                  desc: 'Click and drag anywhere near a seed to start painting. Your brush stroke creates sound as it moves.',
                },
                {
                  step: '3',
                  title: 'Watch It Bloom',
                  desc: 'When your stroke gets close enough, the seed blooms into a musical plant with a burst of particles and sound.',
                },
                {
                  step: '4',
                  title: 'Grow All Seeds',
                  desc: 'Complete the level by growing every seed. Grow them all for a perfect bonus.',
                },
              ].map((item) => (
                <li key={item.step} className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-violet-600/30 border border-violet-500/40 flex items-center justify-center text-sm font-bold text-violet-300">
                    {item.step}
                  </div>
                  <div>
                    <p className="font-medium text-white">{item.title}</p>
                    <p className="text-white/60 text-sm mt-0.5">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Sound Mapping */}
          <section>
            <h3 className="text-lg font-semibold text-violet-400 mb-3">How Sound Works</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  label: 'Color',
                  value: 'Instrument',
                  detail: 'Each color is a different instrument -- red is sawtooth, blue is sine, green is triangle, and so on.',
                  icon: (
                    <div className="flex gap-1">
                      {['#ef4444', '#3b82f6', '#22c55e', '#8b5cf6'].map((c) => (
                        <div key={c} className="w-3 h-3 rounded-full" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                  ),
                },
                {
                  label: 'Position',
                  value: 'Pitch',
                  detail: 'Left side of the canvas plays low notes. Right side plays high notes. Vertical position affects panning.',
                  icon: (
                    <svg className="w-5 h-5 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                    </svg>
                  ),
                },
                {
                  label: 'Speed',
                  value: 'Note Duration',
                  detail: 'Faster strokes produce shorter notes. Slower strokes create sustained, legato sounds.',
                  icon: (
                    <svg className="w-5 h-5 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  ),
                },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-white/5 border border-white/10 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    {item.icon}
                    <span className="text-xs text-white/40 uppercase tracking-wider">{item.label}</span>
                  </div>
                  <p className="text-sm font-semibold text-white mb-1">{item.value}</p>
                  <p className="text-xs text-white/50 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Scoring */}
          <section>
            <h3 className="text-lg font-semibold text-violet-400 mb-3">Scoring</h3>
            <div className="space-y-2 text-sm">
              {[
                { label: 'Grow a seed', points: '100 pts' },
                { label: 'Smooth stroke', points: '+50 pts' },
                { label: 'Quick growth (under 2s)', points: '+50 pts' },
                { label: 'Perfect level (all seeds)', points: '+200 pts' },
                { label: 'Time bonus', points: '+10 pts/sec remaining' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-white/5">
                  <span className="text-white/70">{item.label}</span>
                  <span className="text-violet-300 font-mono text-xs">{item.points}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Levels */}
          <section>
            <h3 className="text-lg font-semibold text-violet-400 mb-3">Levels</h3>
            <div className="space-y-2 text-sm">
              {[
                { level: '1', seeds: '3 seeds', time: 'No time limit', note: 'Learn the basics' },
                { level: '2', seeds: '5 seeds', time: 'No time limit', note: 'More colors appear' },
                { level: '3', seeds: '7 seeds', time: '60 seconds', note: 'The clock starts ticking' },
                { level: '4', seeds: '10 seeds', time: '45 seconds', note: 'Smaller growth radius' },
                { level: '5', seeds: '12 seeds', time: '40 seconds', note: 'The final garden' },
              ].map((item) => (
                <div key={item.level} className="flex items-center gap-3 py-1.5 px-3 rounded-lg bg-white/5">
                  <span className="w-6 h-6 rounded-full bg-violet-600/30 flex items-center justify-center text-xs font-bold text-violet-300">
                    {item.level}
                  </span>
                  <span className="text-white/70 flex-1">{item.seeds}</span>
                  <span className="text-white/40 text-xs w-28 text-right">{item.time}</span>
                  <span className="text-white/30 text-xs flex-1 text-right hidden sm:block">{item.note}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Keyboard Shortcuts */}
          <section>
            <h3 className="text-lg font-semibold text-violet-400 mb-3">Keyboard Shortcuts</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {[
                { keys: 'Ctrl+Z', action: 'Undo last stroke' },
                { keys: 'Ctrl+Shift+Z', action: 'Redo' },
                { keys: 'Ctrl+Backspace', action: 'Clear canvas' },
                { keys: '?', action: 'Show this help' },
              ].map((item) => (
                <div key={item.keys} className="flex items-center gap-3 py-2 px-3 rounded-lg bg-white/5">
                  <kbd className="px-2 py-0.5 rounded bg-white/10 border border-white/20 text-xs font-mono text-white/70">
                    {item.keys}
                  </kbd>
                  <span className="text-white/60">{item.action}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Tips */}
          <section>
            <h3 className="text-lg font-semibold text-violet-400 mb-3">Tips</h3>
            <ul className="space-y-2 text-sm text-white/60">
              <li className="flex gap-2">
                <span className="text-violet-400 mt-0.5">-</span>
                <span>Paint over multiple seeds in one stroke to chain growth for combo points.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-violet-400 mt-0.5">-</span>
                <span>Each color produces a different instrument timbre. Try all eight for the richest symphony.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-violet-400 mt-0.5">-</span>
                <span>The AI narrator describes your garden as it grows. Sound effects and background music are generated by ElevenLabs.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-violet-400 mt-0.5">-</span>
                <span>If time runs out, the level restarts -- no penalty, just try again.</span>
              </li>
            </ul>
          </section>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 px-8 py-4 bg-[#0a0a1a]/90 backdrop-blur-xl border-t border-white/10 rounded-b-2xl flex justify-end">
          <button onClick={onClose} className="btn-primary px-6 py-2 rounded-full">
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
