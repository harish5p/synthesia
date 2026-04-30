import type { InstrumentColor } from '../canvas/types';

/**
 * A seed that can be grown into a plant by painting near it
 */
export interface Seed {
  id: string;
  x: number;
  y: number;
  color: string;          // hex color from PALETTE
  instrument: InstrumentColor;
  grown: boolean;
  grownAt?: number;       // timestamp when grown
  pulsePhase: number;     // for animation
}

/**
 * A grown seed that plays music
 */
export interface Plant {
  id: string;
  x: number;
  y: number;
  color: string;
  instrument: InstrumentColor;
  frequency: number;      // Hz - determined by X position
  swayPhase: number;      // for animation
  glowIntensity: number;  // 0-1
}
/**
 * A crystal collectible that shatters for bonus points when painted near
 */
export interface Crystal {
  id: string;
  x: number;
  y: number;
  color: string;
  points: number;         // bonus points awarded on collect
  rotationPhase: number;  // for spin animation
  collected: boolean;
  collectedAt?: number;
}

/**
 * A firefly that wanders the canvas and reveals a hidden note when caught
 */
export interface Firefly {
  id: string;
  x: number;
  y: number;
  targetX: number;        // wandering target
  targetY: number;
  color: string;
  instrument: InstrumentColor;
  frequency: number;      // Hz - hidden note revealed on catch
  glowPhase: number;      // for pulse animation
  speed: number;          // pixels per frame
  caught: boolean;
  caughtAt?: number;
}

/**
 * Game state managed in App.tsx
 */
export interface GameState {
  currentLevel: number;
  score: number;
  seeds: Seed[];
  plants: Plant[];
  crystals: Crystal[];
  fireflies: Firefly[];
  seedsGrown: number;
  crystalsCollected: number;
  firefliesCaught: number;
  totalSeeds: number;
  totalCrystals: number;
  totalFireflies: number;
  levelStartTime: number;
  timeRemaining: number | null;  // null = no time limit
  gameStatus: 'welcome' | 'playing' | 'level-complete' | 'level-failed' | 'game-complete';
  isPaused: boolean;
}

/**
 * Level configuration
 */
export interface LevelConfig {
  level: number;
  seedCount: number;
  crystalCount: number;          // bonus collectibles
  fireflyCount: number;          // wandering note catchers
  timeLimit: number | null;      // seconds, null = no time limit
  description: string;
  colors: string[];              // which colors appear in this level
  growthRadius: number;          // pixels - how close stroke must be to grow seed
  collectRadius: number;         // pixels - how close stroke must be to collect crystal/firefly
}

/**
 * Score breakdown for a single seed growth
 */
export interface GrowthScore {
  base: number;           // 100
  smoothStroke: number;   // 0 or 50
  quickGrowth: number;    // 0 or 50
  total: number;
}

/**
 * Level completion result
 */
export interface LevelResult {
  level: number;
  seedsGrown: number;
  totalSeeds: number;
  score: number;
  perfectBonus: number;   // 200 if all seeds grown
  timeBonus: number;      // based on remaining time
  totalLevelScore: number;
}

/**
 * Game constants
 */
export const GAME_CONSTANTS = {
  GROWTH_RADIUS: 30,           // pixels
  GROWTH_SCORE_BASE: 100,
  GROWTH_SCORE_SMOOTH: 50,
  GROWTH_SCORE_QUICK: 50,
  QUICK_GROWTH_THRESHOLD: 2000, // ms
  LEVEL_COMPLETE_SCORE: 500,
  PERFECT_BONUS: 200,
  TIME_BONUS_PER_SECOND: 10,
  SEED_PULSE_SPEED: 0.002,     // radians per frame
  PLANT_SWAY_SPEED: 0.001,     // radians per frame
  PLANT_SWAY_AMOUNT: 3,        // pixels
  GROWTH_PARTICLE_COUNT: 15,
  GROWTH_RIPPLE_RADIUS: 50,
  CRYSTAL_BASE_POINTS: 75,
  CRYSTAL_FAST_BONUS: 50,      // extra points for fast collection
  CRYSTAL_FAST_THRESHOLD: 3000, // ms
  FIREFLY_BASE_POINTS: 60,
  COLLECT_RADIUS: 40,          // default collection radius
  FIREFLY_SPEED: 0.4,          // pixels per frame
  FIREFLY_WANDER_INTERVAL: 3000, // ms between new wander targets
} as const;
