import type { Stroke } from '../canvas/types';
import { PALETTE } from '../canvas/types'
import { generateTTS } from './client';
import { getAudioContext, getMasterGain } from '../audio/engine';
import { getCached, setCache } from './cache';

// Track active playback so new narration cancels the previous one.
let activeSource: AudioBufferSourceNode | null = null;
let activeGain: GainNode | null = null;

/** Stop any in-flight narration (audio source + browser speechSynthesis). */
function cancelActiveNarration() {
  if (activeSource) {
    try { activeSource.stop(); } catch { /* already stopped */ }
    try { activeSource.disconnect(); } catch { /* already disconnected */ }
    activeSource = null;
  }
  if (activeGain) {
    try { activeGain.disconnect(); } catch { /* already disconnected */ }
    activeGain = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Generate and play a narration of the artwork
 */
export async function describeArtwork(strokes: Stroke[], canvasWidth: number, canvasHeight: number): Promise<void> {
  const description = buildDescription(strokes, canvasWidth, canvasHeight);
  
  try {
    let buffer: AudioBuffer | null = getCached(description);
    const ctx = getAudioContext();
    
    if (!buffer) {
      const audioData = await generateTTS(description);
      buffer = await ctx.decodeAudioData(audioData);
      setCache(description, buffer);
    }
    
    cancelActiveNarration();

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    
    const gain = ctx.createGain();
    gain.gain.value = 0.7;
    
    source.connect(gain);
    gain.connect(getMasterGain()!);
    source.start();

    activeSource = source;
    activeGain = gain;
    source.onended = () => {
      if (activeSource === source) activeSource = null;
      if (activeGain === gain) activeGain = null;
    };
  } catch (err) {
    console.warn('TTS generation failed:', err);
    if ('speechSynthesis' in window) {
      cancelActiveNarration();
      const utterance = new SpeechSynthesisUtterance(description);
      utterance.rate = 0.8;
      utterance.pitch = 1.1;
      window.speechSynthesis.speak(utterance);
    }
  }
}

/**
 * Build a poetic description of the artwork from canvas analysis
 */
function buildDescription(strokes: Stroke[], canvasWidth: number, canvasHeight: number): string {
  if (strokes.length === 0) {
    return 'A blank canvas, full of possibility, waiting for the first stroke to begin its musical journey.';
  }
  
  // Count colors and their usage
  const colorUsage = new Map<string, number>();
  let totalPoints = 0;
  
  for (const stroke of strokes) {
    const current = colorUsage.get(stroke.color) || 0;
    colorUsage.set(stroke.color, current + stroke.points.length);
    totalPoints += stroke.points.length;
  }
  
  // Find dominant colors
  const sortedColors = [...colorUsage.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  
  const colorNames = sortedColors.map(([hex]) => {
    const info = PALETTE.find(c => c.hex === hex);
    return info ? info.name.toLowerCase() : 'unknown';
  });
  
  // Determine mood
  const coverage = totalPoints / (canvasWidth * canvasHeight / 1000);
  const mood = coverage < 0.3 ? 'contemplative' : coverage < 0.7 ? 'expressive' : 'vibrant';
  const density = strokes.length < 10 ? 'delicate' : strokes.length < 30 ? 'flowing' : 'rich';
  
  // Build poetic description
  let desc = `A ${mood} composition with ${strokes.length} stroke${strokes.length > 1 ? 's' : ''}`;
  
  if (colorNames.length > 0) {
    desc += `, painted in ${colorNames.join(', ')}`;
  }
  
  desc += `. The ${density} brushwork creates a sense of`;
  
  if (coverage < 0.3) {
    desc += ' quiet space and possibility.';
  } else if (coverage < 0.7) {
    desc += ' movement and expression.';
  } else {
    desc += ' energy and fullness.';
  }
  
  if (colorNames.length >= 2) {
    desc += ` The interplay of ${colorNames[0]} and ${colorNames[1]} evokes a musical landscape.`;
  }

  return desc;
}

/**
 * Play narration text via ElevenLabs TTS with fallback to browser speechSynthesis.
 * Cancels any previously playing narration before starting.
 */
export async function playNarration(text: string, volume = 0.6): Promise<void> {
  try {
    let buffer: AudioBuffer | null = getCached(text);
    const ctx = getAudioContext();
    
    if (!buffer) {
      const audioData = await generateTTS(text);
      buffer = await ctx.decodeAudioData(audioData);
      setCache(text, buffer);
    }
    
    cancelActiveNarration();

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    
    const gain = ctx.createGain();
    gain.gain.value = volume;
    
    source.connect(gain);
    gain.connect(getMasterGain()!);
    source.start();

    activeSource = source;
    activeGain = gain;
    source.onended = () => {
      if (activeSource === source) activeSource = null;
      if (activeGain === gain) activeGain = null;
    };
  } catch (err) {
    console.warn('Narration failed, using browser TTS fallback:', err);
    if ('speechSynthesis' in window) {
      cancelActiveNarration();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.85;
      utterance.pitch = 1.1;
      window.speechSynthesis.speak(utterance);
    }
  }
}
