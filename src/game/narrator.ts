import type { Seed, Plant, LevelConfig } from './types';
import { PALETTE } from '../canvas/types';

/**
 * Get color name from hex
 */
function getColorName(hex: string): string {
  const color = PALETTE.find(c => c.hex === hex);
  return color ? color.name.toLowerCase() : 'mysterious';
}

/**
 * Get musical note name from frequency (approximate)
 */
function getNoteName(frequency: number): string {
  const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const semitones = Math.round(12 * Math.log2(frequency / 261.63)); // relative to C4
  const noteIndex = ((semitones % 12) + 12) % 12;
  return noteNames[noteIndex];
}

/**
 * Generate level start narration
 */
export function getLevelStartNarration(level: LevelConfig): string {
  if (level.description) {
    return `Level ${level.level}. ${level.description}.`;
  }
  const fallback = [
    'Welcome to the Sound Garden. Grow the seeds to hear their song.',
    'The garden awaits your touch. Paint near the seeds to bring them to life.',
    'A new garden appears. Each seed holds a musical secret.',
    'The seeds are listening. Paint to unlock their melodies.',
    'Your final garden. Make it bloom with symphony.',
  ];
  return fallback[Math.min(level.level - 1, fallback.length - 1)];
}

/**
 * Generate seed growth narration
 */
export function getGrowthNarration(seed: Seed, plant: Plant): string {
  const colorName = getColorName(seed.color);
  const noteName = getNoteName(plant.frequency);
  
  const templates = [
    `The ${colorName} seed opens into a ${noteName} note.`,
    `A ${colorName} stem reaches up, humming ${noteName}.`,
    `The ${colorName} bud unfurls — ${noteName} rings out.`,
    `Listen: ${noteName} rises from the ${colorName} shoot.`,
    `The ${colorName} plant finds its voice: ${noteName}.`,
    `A fresh ${colorName} sprout releases a ${noteName} tone.`,
    `Green meets color — ${noteName} drifts from the ${colorName} plant.`,
    `The ${colorName} root stirs, carrying ${noteName} into the air.`,
  ];
  
  return templates[Math.floor(Math.random() * templates.length)];
}

/**
 * Generate level failed narration (time ran out)
 */
export function getLevelFailedNarration(level: number, seedsGrown: number, totalSeeds: number): string {
  const lines = [
    `The garden sleeps. You grew ${seedsGrown} of ${totalSeeds} seeds. Try again and bring it back to song.`,
    `Time has faded. ${seedsGrown} plants stand where ${totalSeeds} should bloom. The garden awaits your return.`,
    `The melody fades with ${seedsGrown} of ${totalSeeds} seeds grown. Paint faster, and the garden will sing again.`,
  ];
  return lines[Math.min(level - 1, lines.length - 1)];
}

/**
 * Generate level complete narration
 */
export function getLevelCompleteNarration(
  level: number,
  seedsGrown: number,
  totalSeeds: number,
  isPerfect: boolean
): string {
  const completeLines = [
    `All ${totalSeeds} plants stand together. The garden is whole.`,
    `Every seed answered. ${totalSeeds} voices now fill the air.`,
    `The last one grew. ${totalSeeds} notes weave through the garden.`,
  ];
  const partialLines = [
    `${seedsGrown} of ${totalSeeds} plants took root. The sound grows richer.`,
    `The garden stirs with ${seedsGrown} plants. ${totalSeeds - seedsGrown} seeds still wait.`,
    `${seedsGrown} voices join the chorus. Keep painting — more await.`,
  ];
  const lines = isPerfect ? completeLines : partialLines;
  return lines[Math.floor(Math.random() * lines.length)];
}

/**
 * Generate game complete narration
 */
export function getGameCompleteNarration(totalScore: number, totalPlants: number): string {
  return `You've created a complete musical garden. ${totalPlants} plants sing together. Total score: ${totalScore}. Every stroke brought life and sound.`;
}

/**
 * Generate garden description for background music prompt
 */
export function getGardenMusicPrompt(plants: Plant[]): string {
  if (plants.length === 0) {
    return 'Gentle ambient garden music, soft piano, birds chirping, peaceful morning';
  }
  
  const hasWarmColors = plants.some(p => {
    const color = PALETTE.find(c => c.hex === p.color);
    return color && (color.hue < 60 || color.hue > 300);
  });
  
  const hasCoolColors = plants.some(p => {
    const color = PALETTE.find(c => c.hex === p.color);
    return color && color.hue > 150 && color.hue < 270;
  });
  
  let mood = 'dreamy';
  if (hasWarmColors && !hasCoolColors) mood = 'warm';
  if (hasCoolColors && !hasWarmColors) mood = 'ethereal';
  
  const density = plants.length < 5 ? 'minimal' : plants.length < 10 ? 'gentle' : 'lush';
  
  return `${mood} ambient garden music, ${density} arrangement, nature sounds, soft pads, instrumental only, seamless loop`;
}

/**
 * Generate SFX prompt for seed growth
 */
export function getGrowthSFXPrompt(seed: Seed): string {
  const colorName = getColorName(seed.color);
  
  const colorPrompts: Record<string, string> = {
    crimson: 'warm ember crackling, fire flower blooming, magical sparkle',
    ember: 'warm fire crackling, flame petal opening, gentle whoosh',
    sunlight: 'golden chime, crystal bell, bright sparkle, morning dew',
    forest: 'leaves rustling, tree growing, wood creaking, nature awakening',
    ocean: 'water droplet, ocean wave, bubble rising, aquatic chime',
    azure: 'sky singing, wind chime, crystal tone, ethereal bell',
    mystic: 'mystical shimmer, crystal formation, magical resonance',
    rose: 'soft petal unfurling, gentle chime, floral bloom',
  };
  
  return colorPrompts[colorName] || 'magical garden bloom sound, crystal growing, nature awakening, ethereal chime, gentle sparkle';
}
