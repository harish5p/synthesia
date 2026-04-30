import { PALETTE } from '../canvas/types';

interface AboutPageProps {
  onClose: () => void;
}

export function AboutPage({ onClose }: AboutPageProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative max-w-3xl w-full mx-4 my-8 rounded-2xl bg-gradient-to-b from-[#1a0a2a] to-[#0a0a1a] border border-white/10 shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-8 py-5 bg-[#1a0a2a]/90 backdrop-blur-xl border-b border-white/10 rounded-t-2xl">
          <h2 className="text-2xl font-bold text-white">About Sound Garden</h2>
          <button
            onClick={onClose}
            className="btn-secondary px-3 py-1.5 rounded-full"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-8 py-6 space-y-10">
          {/* Hero */}
          <section className="text-center py-4">
            <p className="text-xl text-white/70 leading-relaxed max-w-xl mx-auto">
              Sound Garden is a browser-based creative game where painting grows a musical garden.
              Every brush stroke creates life, sound, and beauty. Grow all the seeds to hear the
              garden's symphony.
            </p>
          </section>

          {/* Hackathon */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="px-3 py-1 rounded-full bg-violet-600/20 border border-violet-500/30 text-xs font-semibold text-violet-300 uppercase tracking-wider">
                Hackathon
              </div>
            </div>
            <h3 className="text-lg font-semibold text-white mb-3">Hack #6: Zed x ElevenLabs</h3>
            <div className="space-y-3 text-sm text-white/60 leading-relaxed">
              <p>
                Sound Garden was built for <strong className="text-white/80">Hack #6</strong>, part of
                the <strong className="text-white/80">ElevenHacks Season 1</strong> series organized by
                ElevenLabs. The challenge: build a game with Zed and ElevenLabs APIs.
              </p>
              <p>
                The hackathon ran from April 24 to April 30, 2026, with a total prize pool of $11,980.
                Judging criteria emphasize emotional impact (30%), polish (25%), ElevenLabs integration
                (20%), originality (15%), and video quality (10%).
              </p>
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                  <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Event</p>
                  <p className="text-white/80 font-medium">Hack #6: Zed x ElevenLabs</p>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                  <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Format</p>
                  <p className="text-white/80 font-medium">Online, async</p>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                  <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Organizer</p>
                  <p className="text-white/80 font-medium">ElevenLabs</p>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                  <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Sponsor</p>
                  <p className="text-white/80 font-medium">Zed</p>
                </div>
              </div>
            </div>
          </section>

          {/* ElevenLabs Integration */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="px-3 py-1 rounded-full bg-orange-600/20 border border-orange-500/30 text-xs font-semibold text-orange-300 uppercase tracking-wider">
                ElevenLabs
              </div>
            </div>
            <h3 className="text-lg font-semibold text-white mb-3">ElevenLabs Integration</h3>
            <p className="text-sm text-white/60 mb-5 leading-relaxed">
              Sound Garden uses all three of ElevenLabs' generative audio APIs to create an immersive
              soundscape that reacts to the player's actions in real time.
            </p>

            <div className="space-y-4">
              {[
                {
                  title: 'Sound Effects API',
                  description:
                    'Garden-specific sounds for every seed growth event. Each color produces a unique SFX prompt -- crimson seeds crackle like embers, ocean seeds bubble with water droplets, mystic seeds shimmer with crystal resonance. The prompts are generated dynamically based on the seed color.',
                  prompt: 'Example: "warm ember crackling, fire flower blooming, magical sparkle"',
                },
                {
                  title: 'Music API',
                  description:
                    'Background ambient music that evolves as the garden grows. The music prompt adapts based on the number and color composition of grown plants: minimal when sparse, lush when full; warm tones for warm-colored gardens, ethereal for cool-colored ones. Regenerates every 45 seconds to reflect the current garden state.',
                  prompt: 'Example: "dreamy ambient garden music, gentle arrangement, nature sounds, soft pads"',
                },
                {
                  title: 'Text-to-Speech API',
                  description:
                    'An AI narrator describes the garden as it grows. Each seed growth triggers narration like "The crimson seed blooms into a C note." Level completion gets a summary, and the final garden gets a celebratory narration with the total score. Falls back to browser speechSynthesis if the API is unavailable.',
                  prompt: 'Example: "Beautiful! A forest plant sings G."',
                },
              ].map((api) => (
                <div key={api.title} className="rounded-xl bg-white/5 border border-white/10 p-5">
                  <h4 className="font-semibold text-white mb-2">{api.title}</h4>
                  <p className="text-sm text-white/60 leading-relaxed mb-3">{api.description}</p>
                  <div className="px-3 py-2 rounded-lg bg-black/30 border border-white/5">
                    <p className="text-xs text-orange-300/70 font-mono">{api.prompt}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Sponsors */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="px-3 py-1 rounded-full bg-cyan-600/20 border border-cyan-500/30 text-xs font-semibold text-cyan-300 uppercase tracking-wider">
                Sponsors
              </div>
            </div>
            <h3 className="text-lg font-semibold text-white mb-3">Sponsors</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-white/5 border border-white/10 p-5">
                <h4 className="font-semibold text-white mb-2">Zed</h4>
                <p className="text-sm text-white/60 leading-relaxed mb-3">
                  A high-performance code editor built in Rust with multiplayer collaboration and
                  built-in AI assistance. Sound Garden was built entirely in Zed.
                </p>
                <a
                  href="https://zed.dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  zed.dev
                </a>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-5">
                <h4 className="font-semibold text-white mb-2">ElevenLabs</h4>
                <p className="text-sm text-white/60 leading-relaxed mb-3">
                  State-of-the-art audio AI platform offering text-to-speech, sound effects,
                  music generation, voice cloning, and conversational AI APIs.
                </p>
                <a
                  href="https://elevenlabs.io"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  elevenlabs.io
                </a>
              </div>
            </div>
          </section>

          {/* Tech Stack */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="px-3 py-1 rounded-full bg-green-600/20 border border-green-500/30 text-xs font-semibold text-green-300 uppercase tracking-wider">
                Implementation
              </div>
            </div>
            <h3 className="text-lg font-semibold text-white mb-3">Tech Stack & Architecture</h3>

            <div className="space-y-6 text-sm text-white/60 leading-relaxed">
              <p>
                Sound Garden is a single-page application built with React 19 and TypeScript 6,
                bundled with Vite 8 and styled with Tailwind CSS 3. The entire frontend runs in
                the browser -- no server-side rendering, no database, no backend framework beyond
                the Vercel serverless functions that proxy ElevenLabs API calls.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { name: 'React 19', role: 'UI framework' },
                  { name: 'TypeScript 6', role: 'Type safety' },
                  { name: 'Vite 8', role: 'Build tool' },
                  { name: 'Tailwind CSS 3', role: 'Styling' },
                  { name: 'Web Audio API', role: 'Sound synthesis' },
                  { name: 'Canvas API', role: 'Rendering' },
                  { name: 'ElevenLabs', role: 'AI audio' },
                  { name: 'Vercel', role: 'Deployment' },
                ].map((tech) => (
                  <div key={tech.name} className="rounded-lg bg-white/5 border border-white/10 p-3 text-center">
                    <p className="text-white/80 font-medium text-xs">{tech.name}</p>
                    <p className="text-white/40 text-xs mt-0.5">{tech.role}</p>
                  </div>
                ))}
              </div>

              <div>
                <h4 className="font-semibold text-white/80 mb-2">Audio Pipeline</h4>
                <p className="mb-2">
                  The Web Audio API handles real-time sound synthesis. When a player draws a stroke,
                  the note mapper converts the stroke's spatial properties into musical events:
                </p>
                <div className="px-4 py-3 rounded-lg bg-black/30 border border-white/5 font-mono text-xs text-white/50">
                  Stroke points --&gt; noteMapper --&gt; NoteEvent[] --&gt; oscillator --&gt; delay --&gt; reverb --&gt; analyser --&gt; speakers
                </div>
                <p className="mt-2">
                  A pentatonic scale quantizer snaps frequencies to musical intervals so every
                  combination of strokes sounds harmonious. The signal chain is built once on first
                  user interaction and reused for the entire session.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-white/80 mb-2">Canvas Renderer</h4>
                <p>
                  The visual layer runs its own requestAnimationFrame loop, independent of React's
                  render cycle. It draws strokes, seed pulse animations, plant sway animations,
                  ripples, particles, and the background gradient. React state flows into the
                  renderer via refs to avoid stale closures.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-white/80 mb-2">Game Engine</h4>
                <p>
                  The game layer manages seed spawning, growth detection (proximity to strokes),
                  scoring, level progression, and timers. Strokes are immutable -- each function in
                  the stroke lifecycle returns a new object. Seed growth triggers SFX, narration,
                  and visual effects in parallel.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-white/80 mb-2">ElevenLabs Proxy</h4>
                <p>
                  All ElevenLabs API calls go through Vercel serverless functions in the <code className="px-1 py-0.5 rounded bg-white/10 text-white/70">api/</code> directory.
                  The client sends a prompt to <code className="px-1 py-0.5 rounded bg-white/10 text-white/70">/api/sfx</code>, <code className="px-1 py-0.5 rounded bg-white/10 text-white/70">/api/music</code>,
                  or <code className="px-1 py-0.5 rounded bg-white/10 text-white/70">/api/tts</code>, and the serverless function forwards the request with the server-side
                  API key. Responses are cached client-side in an in-memory AudioBuffer cache to
                  avoid redundant requests.
                </p>
              </div>
            </div>
          </section>

          {/* Color Palette */}
          <section>
            <h3 className="text-lg font-semibold text-white mb-3">Color Palette</h3>
            <p className="text-sm text-white/60 mb-4">
              Each of the eight colors maps to a different oscillator waveform, producing distinct
              instrument timbres.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PALETTE.map((c) => (
                <div key={c.hex} className="flex items-center gap-3 rounded-lg bg-white/5 border border-white/10 px-3 py-2.5">
                  <div className="w-5 h-5 rounded-full flex-shrink-0" style={{ backgroundColor: c.hex }} />
                  <div>
                    <p className="text-xs text-white/80 font-medium">{c.name}</p>
                    <p className="text-xs text-white/40">{c.waveform}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Judges */}
          <section>
            <h3 className="text-lg font-semibold text-white mb-3">Judges</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-white/5 border border-white/10 p-5">
                <h4 className="font-semibold text-white mb-1">Esther Trapadoux</h4>
                <p className="text-xs text-violet-300/70 mb-2">Community, Zed</p>
                <p className="text-sm text-white/60 leading-relaxed">
                  Former Director of Community at Amplitude. Values polish, clear value propositions,
                  and projects with community-building potential.
                </p>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-5">
                <h4 className="font-semibold text-white mb-1">Joe Reeve</h4>
                <p className="text-xs text-violet-300/70 mb-2">Growth, ElevenLabs</p>
                <p className="text-sm text-white/60 leading-relaxed">
                  Growth team at ElevenLabs, focuses on helping developers get the most out of
                  ElevenLabs APIs. Rewards creative, deep API integration and developer-friendly projects.
                </p>
              </div>
            </div>
          </section>

          {/* Open Source */}
          <section>
            <h3 className="text-lg font-semibold text-white mb-3">Open Source</h3>
            <p className="text-sm text-white/60 leading-relaxed">
              Sound Garden is built on the Synesthesia open-source creative tool. The codebase uses
              ESM modules, React hooks for state management, and Tailwind utility classes for styling.
              No proprietary state libraries or heavy frameworks -- just the web platform and a
              few well-chosen dependencies.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 px-8 py-4 bg-[#0a0a1a]/90 backdrop-blur-xl border-t border-white/10 rounded-b-2xl flex items-center justify-between">
          <p className="text-xs text-white/30">
            Built for Hack #6: Zed x ElevenLabs -- ElevenHacks Season 1
          </p>
          <button onClick={onClose} className="btn-primary px-6 py-2 rounded-full">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
