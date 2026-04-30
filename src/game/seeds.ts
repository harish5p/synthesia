import type { Seed, Crystal, Firefly, LevelConfig } from './types';
import { GAME_CONSTANTS } from './types';
import { PALETTE } from '../canvas/types';
import { quantizeToPentatonic, octaveShift } from '../audio/scales';

let seedIdCounter = 0;

/**
 * Spawn seeds for a given level
 * Seeds are placed at random positions, avoiding edges and each other
 */
export function spawnSeeds(
  level: LevelConfig,
  canvasWidth: number,
  canvasHeight: number
): Seed[] {
  const seeds: Seed[] = [];
  const margin = 80; // pixels from edge
  const minDistance = 100; // minimum distance between seeds

  for (let i = 0; i < level.seedCount; i++) {
    const pos = findValidSpawnPosition(margin, minDistance, canvasWidth, canvasHeight, seeds);

    // Pick a color from the level's allowed colors
    const colorHex = level.colors[i % level.colors.length];
    const instrument = PALETTE.find(c => c.hex === colorHex) || PALETTE[0];

    seeds.push({
      id: `seed-${++seedIdCounter}`,
      x: pos.x,
      y: pos.y,
      color: colorHex,
      instrument,
      grown: false,
      pulsePhase: Math.random() * Math.PI * 2,
    });
  }

  return seeds;
}

/**
 * Check if a point is close enough to grow a seed
 * Returns the seed if found, null otherwise
 */
export function checkGrowth(
  pointX: number,
  pointY: number,
  seeds: Seed[],
  growthRadius: number
): Seed | null {
  for (const seed of seeds) {
    if (seed.grown) continue;

    const dx = seed.x - pointX;
    const dy = seed.y - pointY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance <= growthRadius) {
      return seed;
    }
  }
  return null;
}

/**
 * Convert a grown seed into a Plant
 * Frequency is determined by X position (pentatonic scale)
 * Octave is determined by Y position
 */
export function seedToPlant(seed: Seed, canvasWidth: number, canvasHeight: number) {
  const normalizedX = seed.x / canvasWidth;
  const normalizedY = seed.y / canvasHeight;
  
  let frequency = quantizeToPentatonic(normalizedX);
  frequency = octaveShift(frequency, normalizedY);

  return {
    id: `plant-${seed.id}`,
    x: seed.x,
    y: seed.y,
    color: seed.color,
    instrument: seed.instrument,
    frequency,
    swayPhase: Math.random() * Math.PI * 2,
    glowIntensity: 1.0,
  };
}

/**
 * Update seed pulse animation
 */
export function updateSeedPulse(seed: Seed, deltaTime: number): Seed {
  return {
    ...seed,
    pulsePhase: (seed.pulsePhase + GAME_CONSTANTS.SEED_PULSE_SPEED * deltaTime) % (Math.PI * 2),
  };
}

/**
 * Find a valid spawn position that is at least minDistance from all occupied points.
 * Retries up to maxAttempts; returns the last candidate if no valid position is found.
 */
function findValidSpawnPosition(
  margin: number,
  minDistance: number,
  canvasWidth: number,
  canvasHeight: number,
  occupiedPoints: { x: number; y: number }[],
  maxAttempts = 50
): { x: number; y: number } {
  let x = 0;
  let y = 0;
  for (let i = 0; i < maxAttempts; i++) {
    x = margin + Math.random() * (canvasWidth - margin * 2);
    y = margin + Math.random() * (canvasHeight - margin * 2);
    if (occupiedPoints.every(p => Math.hypot(p.x - x, p.y - y) >= minDistance)) {
      return { x, y };
    }
  }
  return { x, y };
}

/**
 * Generic collision check: find the first item in `items` within `radius` of (px, py),
 * skipping items where `skipIf` returns true.
 */
function findNearestByDistance<T extends { x: number; y: number }>(
  px: number,
  py: number,
  items: T[],
  radius: number,
  skipIf: (item: T) => boolean
): T | null {
  for (const item of items) {
    if (skipIf(item)) continue;
    if (Math.hypot(item.x - px, item.y - py) <= radius) {
      return item;
    }
  }
  return null;
}

/**
 * Spawn crystals for a given level
 * Crystals are placed at random positions, avoiding seeds and edges
 */
export function spawnCrystals(
  level: LevelConfig,
  seeds: Seed[],
  canvasWidth: number,
  canvasHeight: number
): Crystal[] {
  const crystals: Crystal[] = [];
  const margin = 80;
  const minDistance = 80;
  const occupiedPoints = seeds.map(s => ({ x: s.x, y: s.y }));

  for (let i = 0; i < level.crystalCount; i++) {
    const pos = findValidSpawnPosition(margin, minDistance, canvasWidth, canvasHeight, occupiedPoints);

    const colorHex = level.colors[i % level.colors.length];
    crystals.push({
      id: `crystal-${++seedIdCounter}`,
      x: pos.x,
      y: pos.y,
      color: colorHex,
      points: GAME_CONSTANTS.CRYSTAL_BASE_POINTS,
      rotationPhase: Math.random() * Math.PI * 2,
      collected: false,
    });

    occupiedPoints.push(pos);
  }

  return crystals;
}

/**
 * Spawn fireflies for a given level
 * Fireflies wander around and can be caught by painting near them
 */
export function spawnFireflies(
  level: LevelConfig,
  seeds: Seed[],
  crystals: Crystal[],
  canvasWidth: number,
  canvasHeight: number
): Firefly[] {
  const fireflies: Firefly[] = [];
  const margin = 100;
  const minDistance = 90;
  const occupiedPoints = [
    ...seeds.map(s => ({ x: s.x, y: s.y })),
    ...crystals.map(c => ({ x: c.x, y: c.y })),
  ];

  for (let i = 0; i < level.fireflyCount; i++) {
    const pos = findValidSpawnPosition(margin, minDistance, canvasWidth, canvasHeight, occupiedPoints);

    const colorHex = level.colors[(i + 2) % level.colors.length];
    const instrument = PALETTE.find(c => c.hex === colorHex) || PALETTE[0];
    const normalizedX = pos.x / canvasWidth;
    const normalizedY = pos.y / canvasHeight;
    let frequency = quantizeToPentatonic(normalizedX);
    frequency = octaveShift(frequency, normalizedY);

    fireflies.push({
      id: `firefly-${++seedIdCounter}`,
      x: pos.x,
      y: pos.y,
      targetX: pos.x + (Math.random() - 0.5) * 200,
      targetY: pos.y + (Math.random() - 0.5) * 200,
      color: colorHex,
      instrument,
      frequency,
      glowPhase: Math.random() * Math.PI * 2,
      speed: GAME_CONSTANTS.FIREFLY_SPEED,
      caught: false,
    });

    occupiedPoints.push(pos);
  }

  return fireflies;
}

/**
 * Update firefly position - gentle wandering behavior
 */
export function updateFireflyPosition(
  firefly: Firefly,
  canvasWidth: number,
  canvasHeight: number,
  deltaTime: number
): Firefly {
  if (firefly.caught) return firefly;

  const dx = firefly.targetX - firefly.x;
  const dy = firefly.targetY - firefly.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist < 5) {
    // Pick new random target
    const margin = 100;
    return {
      ...firefly,
      targetX: margin + Math.random() * (canvasWidth - margin * 2),
      targetY: margin + Math.random() * (canvasHeight - margin * 2),
    };
  }

  const speed = firefly.speed * (deltaTime / 16); // normalize to 60fps
  const moveX = (dx / dist) * speed;
  const moveY = (dy / dist) * speed;

  // Add slight wobble
  const wobble = Math.sin(Date.now() * 0.003 + firefly.glowPhase) * 0.5;

  return {
    ...firefly,
    x: firefly.x + moveX + wobble,
    y: firefly.y + moveY + wobble,
    glowPhase: firefly.glowPhase + 0.02,
  };
}

/**
 * Check if a point is close enough to collect a crystal
 */
export function checkCrystalCollection(
  pointX: number,
  pointY: number,
  crystals: Crystal[],
  collectRadius: number
): Crystal | null {
  return findNearestByDistance(pointX, pointY, crystals, collectRadius, c => c.collected);
}

/**
 * Check if a point is close enough to catch a firefly
 */
export function checkFireflyCatch(
  pointX: number,
  pointY: number,
  fireflies: Firefly[],
  collectRadius: number
): Firefly | null {
  return findNearestByDistance(pointX, pointY, fireflies, collectRadius, f => f.caught);
}
