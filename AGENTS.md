# Repository Guidelines

## Project Overview

Synesthesia is a browser-based creative application ("Paint with Sound") where every brush stroke on an HTML Canvas generates music in real time. Visual properties map to audio: position maps to pitch (pentatonic quantization), color selects instrument timbre (oscillator waveform), and stroke speed controls note duration. AI-generated sound effects and ambient background music are produced via ElevenLabs serverless proxies, and an audio visualizer renders frequency data as animated graphics on the canvas.

## Architecture & Data Flow

```
User draws on Canvas
        |
        v
Canvas.tsx (pointer events) --> stroke.ts (stroke lifecycle)
        |                              |
        |                              v
        |                    noteMapper.ts (stroke -> NoteEvent[])
        |                              |
        v                              v
renderer.ts (draw frame)      engine.ts (Web Audio oscillators)
        |                              |
        v                              v
ripples, particles,           delay -> reverb -> analyser -> speakers
background animation
        |
        v
On stroke complete:
  sfx.ts -> /api/sfx -> ElevenLabs SFX API
  music.ts -> /api/music -> ElevenLabs Music API (regenerates every 45s)
  tts.ts -> /api/tts -> ElevenLabs TTS API (on-demand narration)
```

The Canvas renderer runs its own `requestAnimationFrame` loop (separate from React's render cycle). Stroke state is managed via React state in `App.tsx` and synced to the renderer via refs. API calls go through a client-side cache (`api/cache.ts`) to avoid redundant ElevenLabs requests.

## Key Directories

| Path | Purpose |
|------|---------|
| `src/` | Frontend application source |
| `src/canvas/` | Canvas types, stroke lifecycle, and the `CanvasRenderer` class |
| `src/audio/` | Web Audio engine, note mapping, pentatonic scales, audio visualizer |
| `src/components/` | React components: `Canvas`, `Toolbar`, `WelcomeOverlay` |
| `src/api/` | Client-side API wrappers (music, SFX, TTS) + in-memory `AudioBuffer` cache |
| `src/export/` | `CanvasRecorder` (MediaRecorder wrapper) and image capture |
| `api/` | Vercel serverless functions (ElevenLabs proxies for music, SFX, TTS) |
| `public/` | Static assets (favicon SVG, icons SVG) |
| `skills/web-browser/` | Chrome DevTools Protocol skill for browser automation |

## Development Commands

```bash
# Install dependencies
npm install

# Start dev server (Vite HMR)
npm run dev

# Type-check + production build
npm run build

# Lint
npm run lint

# Preview production build locally
npm run preview
```

## Runtime/Tooling Preferences

- **Runtime**: Node.js (Vite 8 requires Node >=18)
- **Package manager**: npm (lockfile: `package-lock.json`)
- **Module system**: ESM (`"type": "module"` in package.json)
- **Build tool**: Vite 8 with `@vitejs/plugin-react` (Oxc-based)
- **Language**: TypeScript ~6.0, target ES2023, bundler module resolution
- **Styling**: Tailwind CSS 3 + PostCSS + Autoprefixer
- **Deployment**: Vercel (serverless functions in `api/`, static frontend in `dist/`, configured via `vercel.json`)

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ELEVENLABS_API_KEY` | Yes (serverless only) | ElevenLabs API key for SFX, music, and TTS generation |

Create a `.env` from `.env.example` for local development. The key is only needed server-side in the Vercel functions; the frontend calls `/api/*` endpoints.

## Code Conventions & Common Patterns

### State management
Plain React hooks (`useState`, `useCallback`, `useRef`). No state library. Strokes are the central data structure; they flow from `App.tsx` down to `Canvas` and `Toolbar`.

### Refs for animation-critical state
The Canvas component uses `useRef` for `strokesRef`, `currentStrokeRef`, and `isDrawingRef` to avoid stale closures inside the `requestAnimationFrame` loop. State and refs are kept in sync via `useEffect`.

### Immutable stroke lifecycle
Strokes are created via `createStroke()`, extended via `addPoint()` (returns new object), and finalized via `finalizeStroke()`. Each function in `canvas/stroke.ts` returns a new `Stroke` — never mutates.

### Color-instrument mapping
The `PALETTE` constant in `canvas/types.ts` maps each color hex to a waveform (`OscillatorType`) and hue. Components and audio modules import `PALETTE` directly.

### Audio signal chain
`engine.ts` builds a fixed signal graph on first user interaction: `source -> masterGain -> delayNode -> reverbNode -> analyserNode -> destination`. Individual notes connect to `masterGain`. All nodes are module-level singletons.

### API proxying
All ElevenLabs calls go through Vercel serverless functions (`api/*.ts`) that forward requests with the server-side API key. The client (`src/api/client.ts`) uses `fetch` with `POST` and returns `ArrayBuffer`.

### Caching
`src/api/cache.ts` provides an in-memory `AudioBuffer` cache keyed by a simple hash of the prompt text. Evicts oldest entry when size exceeds 20.

### Tailwind usage
Utility-first classes in JSX. Custom component classes (`.btn-primary`, `.btn-secondary`, `.color-swatch`, etc.) are defined in `src/index.css` using `@apply`. Custom CSS variables for the dark theme (`--bg-primary`, `--accent`, etc.) are in `:root`.

### Error handling
API failures in `sfx.ts`, `music.ts`, and `tts.ts` are caught and logged with `console.warn` — the app degrades gracefully (Web Audio synthesis continues even if ElevenLabs fails). TTS falls back to browser `speechSynthesis`.

## Important Files

| File | Role |
|------|------|
| `src/main.tsx` | Application entry point (React root) |
| `src/App.tsx` | Root component, owns stroke state, undo/redo, keyboard shortcuts |
| `src/canvas/types.ts` | Core domain types: `Stroke`, `Point`, `NoteEvent`, `PALETTE` |
| `src/canvas/renderer.ts` | `CanvasRenderer` class — draws strokes, ripples, particles via rAF |
| `src/canvas/stroke.ts` | Stroke creation, mutation, and analysis utilities |
| `src/audio/engine.ts` | Web Audio setup, signal chain, note/SFX/music playback |
| `src/audio/noteMapper.ts` | Core creative engine: maps strokes to `NoteEvent[]` |
| `src/audio/scales.ts` | Pentatonic scale frequencies, quantization, chord generation |
| `src/components/Canvas.tsx` | Canvas component with pointer event handling |
| `src/components/Toolbar.tsx` | Toolbar UI (color palette, brush size, actions) |
| `src/api/client.ts` | Fetch wrapper for `/api/*` ElevenLabs proxy endpoints |
| `src/api/music.ts` | Background music generation with mood analysis and crossfading |
| `api/music.ts` | Vercel serverless: ElevenLabs music generation proxy |
| `api/sfx.ts` | Vercel serverless: ElevenLabs sound effects proxy |
| `api/tts.ts` | Vercel serverless: ElevenLabs text-to-speech proxy |
| `vite.config.ts` | Vite configuration |
| `tsconfig.app.json` | TypeScript config for application source |
| `eslint.config.js` | ESLint flat config (recommended + react-hooks + react-refresh) |
| `tailwind.config.js` | Tailwind content paths configuration |

## Testing & QA

No test framework is currently configured. There are no test files, test dependencies, or test scripts in `package.json`. If tests are added, the Vite ecosystem standard is Vitest.

To verify changes manually:
1. `npm run dev` and draw on the canvas to confirm audio + visual feedback
2. `npm run build` to confirm type-checking passes
3. `npm run lint` to confirm ESLint passes

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Z` / `Cmd+Z` | Undo last stroke |
| `Ctrl+Shift+Z` / `Cmd+Shift+Z` | Redo |
| `Ctrl+Backspace` / `Cmd+Backspace` | Clear canvas |

## Skills

The `skills/web-browser/` directory contains a Chrome DevTools Protocol (CDP) skill for automated browser interaction (screenshots, navigation, element picking). It is not part of the application build.
