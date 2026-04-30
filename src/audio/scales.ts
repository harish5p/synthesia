// Pentatonic scale in 3 octaves (C, D, E, G, A)
// All notes snap to these frequencies so everything sounds harmonious

export const PENTATONIC_C = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  G3: 196.00,
  A3: 220.00,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  G4: 392.00,
  A4: 440.00,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  G5: 783.99,
  A5: 880.00,
} as const;

export const PENTATONIC_FREQUENCIES: number[] = [
  PENTATONIC_C.C3,
  PENTATONIC_C.D3,
  PENTATONIC_C.E3,
  PENTATONIC_C.G3,
  PENTATONIC_C.A3,
  PENTATONIC_C.C4,
  PENTATONIC_C.D4,
  PENTATONIC_C.E4,
  PENTATONIC_C.G4,
  PENTATONIC_C.A4,
  PENTATONIC_C.C5,
  PENTATONIC_C.D5,
  PENTATONIC_C.E5,
  PENTATONIC_C.G5,
  PENTATONIC_C.A5,
];

/**
 * Map a 0-1 value to the nearest pentatonic frequency
 * Used for X position -> pitch mapping
 */
export function quantizeToPentatonic(normalized: number): number {
  const clamped = Math.max(0, Math.min(1, normalized));
  const index = Math.round(clamped * (PENTATONIC_FREQUENCIES.length - 1));
  return PENTATONIC_FREQUENCIES[index];
}

/**
 * Get octave-shifted frequency based on Y position
 * Y=0 (top) -> higher octave, Y=1 (bottom) -> lower octave
 */
export function octaveShift(baseFreq: number, normalizedY: number): number {
  // 3 zones: top (high), middle (base), bottom (low)
  if (normalizedY < 0.33) {
    return baseFreq * 2; // up one octave
  } else if (normalizedY > 0.66) {
    return baseFreq * 0.5; // down one octave
  }
  return baseFreq;
}

/**
 * Get chord frequencies (adds 3rd and 5th for curved strokes)
 */
export function getChordTones(freq: number): number[] {
  const index = PENTATONIC_FREQUENCIES.indexOf(freq);
  if (index === -1) return [freq];
  
  const third = PENTATONIC_FREQUENCIES[Math.min(index + 2, PENTATONIC_FREQUENCIES.length - 1)];
  const fifth = PENTATONIC_FREQUENCIES[Math.min(index + 4, PENTATONIC_FREQUENCIES.length - 1)];
  
  return [freq, third, fifth];
}
