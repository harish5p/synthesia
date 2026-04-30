export interface Point {
  x: number;
  y: number;
  timestamp: number;
}

export interface Stroke {
  id: string;
  points: Point[];
  color: string;
  brushSize: number;
  startTime: number;
  endTime: number;
}

export interface NoteEvent {
  frequency: number;       // Hz
  duration: number;        // seconds
  velocity: number;        // 0-1
  waveform: OscillatorType; // sine|sawtooth|triangle|square
  pan: number;             // -1 to 1 (stereo)
  delay: number;           // seconds from stroke start
}

export interface RippleEffect {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  opacity: number;
  startTime: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  opacity: number;
  life: number;
  maxLife: number;
}

export type InstrumentColor = {
  hex: string;
  name: string;
  waveform: OscillatorType;
  hue: number;
};

export const PALETTE: InstrumentColor[] = [
  { hex: '#ef4444', name: 'Crimson', waveform: 'sawtooth', hue: 0 },
  { hex: '#f97316', name: 'Ember', waveform: 'sawtooth', hue: 30 },
  { hex: '#eab308', name: 'Sunlight', waveform: 'triangle', hue: 50 },
  { hex: '#22c55e', name: 'Forest', waveform: 'triangle', hue: 140 },
  { hex: '#06b6d4', name: 'Ocean', waveform: 'sine', hue: 185 },
  { hex: '#3b82f6', name: 'Azure', waveform: 'sine', hue: 220 },
  { hex: '#8b5cf6', name: 'Mystic', waveform: 'square', hue: 260 },
  { hex: '#ec4899', name: 'Rose', waveform: 'sawtooth', hue: 330 },
];
