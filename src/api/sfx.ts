import type { Stroke } from '../canvas/types';
import type { Seed } from '../game/types';
import { PALETTE } from '../canvas/types';
import { describeStroke, strokeSpeed } from '../canvas/stroke';
import { generateSFX } from './client';
import { getCached, setCache } from './cache';
import { getAudioContext, playSFX } from '../audio/engine';
import { getGrowthSFXPrompt } from '../game/narrator';
/**
 * Generate and play a sound effect for a completed stroke
 * Debounced to stroke completion only
 */
export async function playStrokeSFX(stroke: Stroke): Promise<void> {
  try {
    const prompt = buildSFXPrompt(stroke);
    
    // Check cache first
    let buffer = getCached(prompt);
    
    if (!buffer) {
      const audioData = await generateSFX(prompt, 1.0);
      const ctx = getAudioContext();
      buffer = await ctx.decodeAudioData(audioData);
      setCache(prompt, buffer);
    }
    
    // Play the SFX through the master gain chain
    playSFX(buffer, 0.4);
  } catch (err) {
    // Graceful degradation: if API fails, just continue with Web Audio
    console.warn('SFX generation failed (continuing with Web Audio):', err);
  }
}

/**
 * Build a text prompt for ElevenLabs SFX from stroke properties
 */
function buildSFXPrompt(stroke: Stroke): string {
  const description = describeStroke(stroke);
  const speed = strokeSpeed(stroke);
  const colorInfo = PALETTE.find(c => c.hex === stroke.color);
  
  let prompt = `${description} on canvas`;
  
  if (speed > 600) {
    prompt = `quick sharp ${description}`;
  } else if (speed < 100) {
    prompt = `gentle slow ${description}`;
  }
  
  if (stroke.brushSize > 30) {
    prompt = `thick heavy ${prompt}`;
  } else if (stroke.brushSize < 10) {
    prompt = `delicate thin ${prompt}`;
  }
  
  if (colorInfo) {
    prompt += `, ${colorInfo.name.toLowerCase()} pigment`;
  }
  
  return prompt;
}


/**
 * Generate and play a sound effect for seed growth
 */
export async function playGrowthSFX(seed: Seed): Promise<void> {
  try {
    const prompt = getGrowthSFXPrompt(seed);
    
    // Check cache first
    let buffer = getCached(prompt);
    
    if (!buffer) {
      const audioData = await generateSFX(prompt, 1.0);
      const ctx = getAudioContext();
      buffer = await ctx.decodeAudioData(audioData);
      setCache(prompt, buffer);
    }
    
    // Play the SFX through the master gain chain
    playSFX(buffer, 0.5);
  } catch (err) {
    console.warn('Growth SFX generation failed:', err);
  }
}