import type { LevelConfig } from './types';
import { PALETTE } from '../canvas/types';

/**
 * Level definitions for Sound Garden
 * Progressive difficulty: more seeds, tighter time, more colors
 */
export const LEVELS: LevelConfig[] = [
  {
    level: 1,
    seedCount: 3,
    crystalCount: 1,
    fireflyCount: 0,
    timeLimit: null,  // no time limit - tutorial
    description: 'Learn to grow seeds by painting near them',
    colors: [PALETTE[0].hex, PALETTE[3].hex, PALETTE[5].hex], // Crimson, Forest, Azure
    growthRadius: 35,
    collectRadius: 40,
  },
  {
    level: 2,
    seedCount: 5,
    crystalCount: 2,
    fireflyCount: 1,
    timeLimit: null,
    description: 'More seeds, crystals, and a firefly to chase',
    colors: [PALETTE[0].hex, PALETTE[2].hex, PALETTE[3].hex, PALETTE[5].hex, PALETTE[7].hex],
    growthRadius: 30,
    collectRadius: 38,
  },
  {
    level: 3,
    seedCount: 7,
    crystalCount: 3,
    fireflyCount: 2,
    timeLimit: 60,
    description: 'The clock starts ticking!',
    colors: PALETTE.map(c => c.hex),
    growthRadius: 28,
    collectRadius: 36,
  },
  {
    level: 4,
    seedCount: 10,
    crystalCount: 4,
    fireflyCount: 3,
    timeLimit: 45,
    description: 'Faster strokes, faster growth',
    colors: PALETTE.map(c => c.hex),
    growthRadius: 25,
    collectRadius: 34,
  },
  {
    level: 5,
    seedCount: 12,
    crystalCount: 5,
    fireflyCount: 4,
    timeLimit: 40,
    description: 'The final garden awaits',
    colors: PALETTE.map(c => c.hex),
    growthRadius: 22,
    collectRadius: 32,
  },
];

/**
 * Get level config by number (1-indexed)
 */
export function getLevelConfig(level: number): LevelConfig {
  const index = Math.max(0, Math.min(level - 1, LEVELS.length - 1));
  return LEVELS[index];
}

/**
 * Get total number of levels
 */
export function getTotalLevels(): number {
  return LEVELS.length;
}
