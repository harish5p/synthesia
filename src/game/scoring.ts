import type { GrowthScore, LevelResult, GameState } from './types';
import { GAME_CONSTANTS } from './types';

/**
 * Calculate score for growing a single seed
 */
export function calculateGrowthScore(
  strokeStartTime: number,
  growthTime: number,
  strokeLength: number,
  strokePointCount: number
): GrowthScore {
  const base = GAME_CONSTANTS.GROWTH_SCORE_BASE;
  
  // Smooth stroke bonus: longer strokes with more points are smoother
  const avgPointDistance = strokePointCount > 1 ? strokeLength / (strokePointCount - 1) : 0;
  const isSmooth = avgPointDistance < 20 && strokePointCount >= 5;
  const smoothStroke = isSmooth ? GAME_CONSTANTS.GROWTH_SCORE_SMOOTH : 0;
  
  // Quick growth bonus: grew seed quickly after stroke started
  const timeSinceStrokeStart = growthTime - strokeStartTime;
  const isQuick = timeSinceStrokeStart < GAME_CONSTANTS.QUICK_GROWTH_THRESHOLD;
  const quickGrowth = isQuick ? GAME_CONSTANTS.GROWTH_SCORE_QUICK : 0;
  
  return {
    base,
    smoothStroke,
    quickGrowth,
    total: base + smoothStroke + quickGrowth,
  };
}

/**
 * Calculate level completion result
 */
export function calculateLevelResult(
  gameState: GameState,
  levelStartTime: number,
  timeLimit: number | null
): LevelResult {
  const level = gameState.currentLevel;
  const seedsGrown = gameState.seedsGrown;
  const totalSeeds = gameState.totalSeeds;
  const score = gameState.score;
  
  // Perfect bonus: all seeds grown
  const perfectBonus = seedsGrown === totalSeeds ? GAME_CONSTANTS.PERFECT_BONUS : 0;
  
  // Time bonus: based on remaining time
  let timeBonus = 0;
  if (timeLimit !== null) {
    const elapsed = (Date.now() - levelStartTime) / 1000;
    const remaining = Math.max(0, timeLimit - elapsed);
    timeBonus = Math.floor(remaining * GAME_CONSTANTS.TIME_BONUS_PER_SECOND);
  }
  
  const totalLevelScore = score + GAME_CONSTANTS.LEVEL_COMPLETE_SCORE + perfectBonus + timeBonus;
  
  return {
    level,
    seedsGrown,
    totalSeeds,
    score,
    perfectBonus,
    timeBonus,
    totalLevelScore,
  };
}

/**
 * Get score rating text based on percentage
 */
export function getScoreRating(seedsGrown: number, totalSeeds: number): string {
  const percentage = totalSeeds > 0 ? seedsGrown / totalSeeds : 0;
  
  if (percentage >= 1.0) return 'Perfect Garden!';
  if (percentage >= 0.8) return 'Beautiful Garden!';
  if (percentage >= 0.6) return 'Growing Garden';
  if (percentage >= 0.4) return 'Young Garden';
  return 'Seedling Garden';
}
