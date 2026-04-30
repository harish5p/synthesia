# Sound Garden - Game Design Document

## Overview

Transform Synesthesia from a "Paint with Sound" creative tool into "Sound Garden" — a musical growth game where players paint to grow a garden that plays music.

## Core Loop

```
Seeds appear on canvas
        ↓
Player paints near seeds
        ↓
Seeds grow into musical plants
        ↓
Each plant plays its musical part
        ↓
Garden becomes a symphony
        ↓
Level complete → next level
```

## Game Mechanics

### Seeds

- **Appearance**: Glowing orbs with subtle pulsing animation
- **Types**: Each color in PALETTE gets a seed type
  - Crimson seeds → Sawtooth plants
  - Ember seeds → Sawtooth plants
  - Sunlight seeds → Triangle plants
  - Forest seeds → Triangle plants
  - Ocean seeds → Sine plants
  - Azure seeds → Sine plants
  - Mystic seeds → Square plants
  - Rose seeds → Sawtooth plants
- **Spawning**: Random positions, avoiding overlap with existing strokes
- **Count**: Increases per level (Level 1: 3 seeds, Level 2: 5, Level 3: 7, etc.)

### Growth Detection

When a stroke passes within `growthRadius` pixels of a seed:
1. Seed "blooms" into a plant (animated transition)
2. Plant plays its musical note (position determines pitch)
3. Particles and ripple effects spawn
4. Score increases
5. Plant remains visible on canvas

### Musical Plants

- **Visual**: Small animated plant/flower that sways gently
- **Sound**: Plays a note based on X position (pentatonic scale)
- **Loop**: Plants created early in the level keep playing softly
- **Interaction**: Plants near each other create harmonies

### Scoring

| Action | Points |
|--------|--------|
| Grow a seed | 100 |
| Grow seed with smooth stroke | +50 bonus |
| Grow seed quickly (< 2s) | +50 bonus |
| Complete level | 500 |
| Grow all seeds without missing | +200 perfect bonus |

### Levels

| Level | Seeds | Time Limit | New Mechanic |
|-------|-------|------------|--------------|
| 1 | 3 | None | Tutorial - learn to grow |
| 2 | 5 | None | Multiple colors introduced |
| 3 | 7 | 60s | Time pressure begins |
| 4 | 10 | 45s | Faster seeds needed |
| 5 | 12 | 40s | Final challenge |

### Win Condition

- Grow all seeds in a level → Level complete
- Complete all 5 levels → Game complete (celebration)

### Lose Condition

- Time runs out (levels 3+) → Retry level

## ElevenLabs Integration

### Sound Effects (per seed growth)

```
Prompt template: "magical garden bloom sound, {color} crystal growing, 
                  nature awakening, ethereal chime, gentle sparkle"
```

Different prompts per color:
- Crimson: "warm ember crackling, fire flower blooming"
- Ocean: "water droplet, ocean crystal forming"
- Forest: "leaves rustling, tree growing, wood creaking"
- etc.

### Background Music

- **Level start**: "Gentle ambient garden music, birds chirping, soft piano"
- **Mid-level**: Music evolves as more plants grow (prompt includes plant count)
- **Level complete**: "Triumphant garden symphony, nature celebration"
- **Game complete**: "Grand orchestral garden finale, magical crescendo"

### AI Narrator

- **Level start**: "Welcome to the {color} garden. Grow the seeds to hear their song."
- **Seed grown**: "Beautiful! The {color} plant sings a {note} note."
- **Level complete**: "Your garden blooms with {count} plants. The symphony grows."
- **Game complete**: "You've created a complete musical garden. Every stroke brought life."

## UI Components

### Game HUD

```
┌─────────────────────────────────────────────────┐
│  Level 1    Seeds: 2/5    Score: 450    Time: -- │
└─────────────────────────────────────────────────┘
```

- Top-center position
- Semi-transparent dark background
- Shows: Level number, Seeds grown/total, Score, Time (when applicable)

### Level Complete Screen

```
┌─────────────────────────────────────────────────┐
│                                                   │
│              ✨ Level Complete! ✨                │
│                                                   │
│    Seeds Grown: 5/5    Score: 850                 │
│    Perfect Bonus: +200                            │
│                                                   │
│              [Next Level →]                       │
│                                                   │
└─────────────────────────────────────────────────┘
```

### Game Complete Screen

```
┌─────────────────────────────────────────────────┐
│                                                   │
│          🌸 Garden Complete! 🌸                  │
│                                                   │
│    Total Score: 4,250                             │
│    Plants Grown: 37                               │
│    Levels Completed: 5/5                          │
│                                                   │
│    [Play Again]    [Share Garden]                 │
│                                                   │
└─────────────────────────────────────────────────┘
```

### WelcomeOverlay Changes

Replace "Start Painting" with game intro:
- Title: "Sound Garden"
- Subtitle: "Grow a Musical Symphony"
- Description: "Paint to grow seeds into musical plants. Every stroke creates life and sound."
- Button: "Start Growing"

## File Structure

```
src/
├── game/
│   ├── types.ts          # Game types (Seed, GameState, Level)
│   ├── levels.ts         # Level definitions
│   ├── seeds.ts          # Seed spawning and management
│   ├── scoring.ts        # Scoring logic
│   └── narrator.ts       # AI narrator prompts
├── canvas/
│   ├── renderer.ts       # Add seed/plant rendering
│   └── types.ts          # Add Seed, Plant types
├── components/
│   ├── GameHUD.tsx        # Score, level, progress display
│   ├── LevelComplete.tsx  # Level complete overlay
│   └── GameComplete.tsx   # Game complete overlay
└── App.tsx               # Game state management
```

## Implementation Order

1. **Game types** (src/game/types.ts)
2. **Seed system** (src/game/seeds.ts, src/game/levels.ts)
3. **Canvas integration** (renderer.ts updates)
4. **Growth detection** (Canvas.tsx pointer events)
5. **Scoring** (src/game/scoring.ts)
6. **Game HUD** (GameHUD.tsx)
7. **Level progression** (App.tsx state)
8. **Overlays** (LevelComplete, GameComplete)
9. **WelcomeOverlay** updates
10. **ElevenLabs** (narrator, SFX prompts)
11. **Polish** (particles, effects, timing)

## Technical Notes

### Seed Rendering

Seeds are rendered in the CanvasRenderer's drawFrame method:
- Draw before strokes (so strokes appear on top)
- Use ctx.arc with glow effect (shadowBlur)
- Pulsing animation via sin(time) on radius

### Plant Rendering

Planted seeds become Plants:
- Small flower/tree shape drawn with ctx
- Gentle sway animation
- Glow effect matching color
- Optional: frequency visualization ring

### Growth Detection

In Canvas.tsx handlePointerMove:
- Check distance from current point to each ungrown seed
- If distance < growthRadius (30px), trigger growth
- Growth is instant (no gradual fill)

### Performance

- Max 15 seeds per level (no performance concern)
- Plants are static after growth (just sway animation)
- Existing particle system handles growth effects

## Success Metrics

- **Build passes**: npm run build
- **Playable**: All 5 levels completable
- **Audio works**: Seeds play notes on growth, SFX from ElevenLabs
- **Visual polish**: Particles, ripples, glow effects
- **Score tracking**: Accurate scoring and display
- **Level progression**: Smooth transitions between levels
