import type { Stroke } from '../canvas/types';
import type { Plant } from '../game/types';
import { PALETTE } from '../canvas/types';
import { generateMusic } from './client';
import { getAudioContext, playMusicLoop, crossfadeMusic } from '../audio/engine';
import { getCached, setCache } from './cache';
import { getGardenMusicPrompt } from '../game/narrator';
let currentMusic: { source: AudioBufferSourceNode; gain: GainNode } | null = null;
let regenerationTimer: number | null = null;

/**
 * Start generating ambient background music based on canvas state
 * Regenerates periodically as the artwork evolves
 */
export function startMusicGeneration(strokes: () => Stroke[], canvasWidth: number, canvasHeight: number, plants?: () => Plant[]) {
  // Initial generation after a short delay
  setTimeout(() => regenerateMusic(strokes(), canvasWidth, canvasHeight, plants?.()), 2000);
  
  // Regenerate every 45 seconds
  regenerationTimer = window.setInterval(() => {
    regenerateMusic(strokes(), canvasWidth, canvasHeight, plants?.());
  }, 45000);
}

export function stopMusicGeneration() {
  if (regenerationTimer) {
    clearInterval(regenerationTimer);
    regenerationTimer = null;
  }
  if (currentMusic) {
    currentMusic.source.stop();
    currentMusic = null;
  }
}

/**
 * Force a music regeneration based on current canvas state
 */
export function forceRegenerateMusic(strokes: Stroke[], canvasWidth: number, canvasHeight: number, plants?: Plant[]) {
  regenerateMusic(strokes, canvasWidth, canvasHeight, plants);
}

async function regenerateMusic(strokes: Stroke[], canvasWidth: number, canvasHeight: number, plants?: Plant[]) {
  try {
    // Use garden-based prompt if plants are provided
    let prompt: string;
    if (plants && plants.length > 0) {
      prompt = getGardenMusicPrompt(plants);
    } else {
      const mood = analyzeMood(strokes, canvasWidth, canvasHeight);
      prompt = buildMusicPrompt(mood);
    }
    
    // Check cache
    let buffer: AudioBuffer | null = getCached(prompt);
    
    if (!buffer) {
      const audioData = await generateMusic(prompt, 30000);
      const ctx = getAudioContext();
      buffer = await ctx.decodeAudioData(audioData);
      setCache(prompt, buffer);
    }
    
    const newMusic = playMusicLoop(buffer);
    crossfadeMusic(currentMusic, newMusic, 3);
    currentMusic = newMusic;
  } catch (err) {
    console.warn('Music generation failed:', err);
  }
}

interface MoodAnalysis {
  dominantColor: string;
  temperature: 'warm' | 'cool' | 'neutral';
  density: 'sparse' | 'moderate' | 'dense';
  energy: 'calm' | 'moderate' | 'energetic';
}

function analyzeMood(strokes: Stroke[], canvasWidth: number, canvasHeight: number): MoodAnalysis {
  if (strokes.length === 0) {
    return {
      dominantColor: '#7c3aed',
      temperature: 'neutral',
      density: 'sparse',
      energy: 'calm',
    };
  }
  
  // Count color usage
  const colorCounts = new Map<string, number>();
  let totalLength = 0;
  let totalSpeed = 0;
  
  for (const stroke of strokes) {
    const count = colorCounts.get(stroke.color) || 0;
    colorCounts.set(stroke.color, count + stroke.points.length);
    
    const len = stroke.points.reduce((sum, _, i) => {
      if (i === 0) return 0;
      const dx = stroke.points[i].x - stroke.points[i - 1].x;
      const dy = stroke.points[i].y - stroke.points[i - 1].y;
      return sum + Math.sqrt(dx * dx + dy * dy);
    }, 0);
    totalLength += len;
    
    const duration = (stroke.endTime - stroke.startTime) / 1000;
    if (duration > 0) totalSpeed += len / duration;
  }
  
  // Find dominant color
  let maxCount = 0;
  let dominantColor = '#7c3aed';
  for (const [color, count] of colorCounts) {
    if (count > maxCount) {
      maxCount = count;
      dominantColor = color;
    }
  }
  
  // Determine temperature from hue
  const colorInfo = PALETTE.find(c => c.hex === dominantColor);
  let temperature: MoodAnalysis['temperature'] = 'neutral';
  if (colorInfo) {
    if (colorInfo.hue < 60 || colorInfo.hue > 300) temperature = 'warm';
    else if (colorInfo.hue > 150 && colorInfo.hue < 270) temperature = 'cool';
  }
  
  // Canvas coverage
  const canvasArea = canvasWidth * canvasHeight;
  const coverage = totalLength / Math.sqrt(canvasArea);
  
  const density = coverage < 5 ? 'sparse' : coverage < 20 ? 'moderate' : 'dense';
  const avgSpeed = strokes.length > 0 ? totalSpeed / strokes.length : 0;
  const energy = avgSpeed < 200 ? 'calm' : avgSpeed < 500 ? 'moderate' : 'energetic';
  
  return { dominantColor, temperature, density, energy };
}

function buildMusicPrompt(mood: MoodAnalysis): string {
  let prompt = 'Ambient ';
  
  switch (mood.temperature) {
    case 'warm': prompt += 'warm '; break;
    case 'cool': prompt += 'ethereal '; break;
    default: prompt += 'dreamy '; break;
  }
  
  prompt += 'electronic music, ';
  
  switch (mood.energy) {
    case 'calm': prompt += '60 bpm, soft piano and pads'; break;
    case 'moderate': prompt += '80 bpm, gentle synths and strings'; break;
    case 'energetic': prompt += '100 bpm, upbeat electronic beats'; break;
  }
  
  prompt += `, ${mood.density === 'dense' ? 'rich' : mood.density === 'sparse' ? 'minimal' : 'balanced'} arrangement`;
  prompt += ', instrumental only, no vocals, seamless loop';
  
  return prompt;
}
