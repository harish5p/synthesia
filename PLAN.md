# Plan: Transform Synesthesia into "Sound Garden" Game

## Summary

Transform the existing "Paint with Sound" creative tool into "Sound Garden" — a musical growth game where players paint to grow seeds into musical plants that form a symphony. This transformation reuses all existing infrastructure (canvas, audio, particles, ElevenLabs integration) and adds a game layer on top.

## Why This Approach

Based on hackathon research:

1. **Judges want emotion**: "make us feel something" — growing a garden is inherently nurturing and joyful
2. **Quality over scope**: "smaller, more polished" — reusing existing infra means we can be very tight
3. **Deep ElevenLabs**: Uses all 3 APIs (SFX, Music, TTS) in meaningful ways
4. **Visual wow factor**: Beautiful gardens with particles and glow effects are shareable
5. **Time constraint**: ~24 hours to deadline — this approach is achievable

## Implementation Plan

### Phase I: Game Types & State
- Create `src/game/types.ts` with Seed, Plant, GameState, LevelConfig types
- Create `src/game/levels.ts` with level definitions (5 levels, progressive difficulty)
- Create `src/game/seeds.ts` for seed spawning logic
- Create `src/game/scoring.ts` for scoring logic

### Phase II: Canvas Integration
- Add Seed/Plant rendering to `src/canvas/renderer.ts`
- Add seed spawning on level start
- Implement growth detection in `src/components/Canvas.tsx` (proximity check during pointer move)
- Add growth effects (particles, ripples, sound)

### Phase III: Game UI
- Create `src/components/GameHUD.tsx` (level, score, seeds, time)
- Create `src/components/LevelComplete.tsx` overlay
- Create `src/components/GameComplete.tsx` overlay
- Update `src/components/WelcomeOverlay.tsx` for game intro

### Phase IV: Audio Enhancement
- Update `src/api/sfx.ts` with garden-specific prompts
- Update `src/api/music.ts` to evolve based on garden state
- Create `src/game/narrator.ts` for AI narration prompts
- Add level-complete celebration sounds

### Phase V: Polish & Verification
- Polish visual effects (growth animation, plant sway)
- Add keyboard shortcuts (space to pause, etc.)
- Manual QA playthrough
- Build verification (`npm run build`)

## File Changes

### New Files
- `src/game/types.ts` — Game types
- `src/game/levels.ts` — Level definitions
- `src/game/seeds.ts` — Seed management
- `src/game/scoring.ts` — Scoring logic
- `src/game/narrator.ts` — Narrator prompts
- `src/components/GameHUD.tsx` — Game HUD
- `src/components/LevelComplete.tsx` — Level complete overlay
- `src/components/GameComplete.tsx` — Game complete overlay

### Modified Files
- `src/App.tsx` — Add game state management
- `src/canvas/types.ts` — Add Seed, Plant types
- `src/canvas/renderer.ts` — Add seed/plant rendering
- `src/components/Canvas.tsx` — Add growth detection
- `src/components/WelcomeOverlay.tsx` — Game intro
- `src/api/sfx.ts` — Garden-specific prompts
- `src/api/music.ts` — Evolving music

## Success Criteria

- [ ] All 5 levels playable and completable
- [ ] Seeds grow when painted near them
- [ ] Each growth plays a musical note
- [ ] Score tracks accurately
- [ ] Level transitions work smoothly
- [ ] ElevenLabs SFX/Music/TTS integrated
- [ ] Build passes (`npm run build`)
- [ ] Beautiful visual effects (particles, glow, sway)

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Time constraint | Reuse existing infra, implement MVP first |
| Audio latency | Pre-cache common sounds, use Web Audio for immediate feedback |
| Growth detection accuracy | Test with various brush sizes, tune radius |
| Level balance | Playtest and adjust seed counts/timing |

## Next Steps

1. Get user approval on approach
2. Implement Phase I (game types)
3. Implement Phase II (canvas integration)
4. Implement Phase III (UI)
5. Implement Phase IV (audio)
6. Polish and verify
7. Prepare submission materials
