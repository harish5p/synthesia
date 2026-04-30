import type { Point, Stroke, NoteEvent } from '../canvas/types';
import { PALETTE } from '../canvas/types';
import { quantizeToPentatonic, octaveShift, getChordTones, PENTATONIC_FREQUENCIES } from './scales';

/**
 * Map a stroke to an array of NoteEvents
 * This is the core creative engine that turns visual properties into music
 */
export function strokeToNotes(stroke: Stroke, canvasWidth: number, canvasHeight: number): NoteEvent[] {
  if (stroke.points.length < 2) return [];
  
  const notes: NoteEvent[] = [];
  const totalDuration = (stroke.endTime - stroke.startTime) / 1000;
  
  // Find the instrument color
  const instrumentColor = PALETTE.find(c => c.hex === stroke.color) || PALETTE[0];
  
  // Calculate stroke properties
  const avgSpeed = calculateAverageSpeed(stroke.points, totalDuration);
  const curvature = calculateCurvature(stroke.points);
  
  // Determine note duration based on speed (inverse: fast = short, slow = long)
  const noteDuration = mapRange(avgSpeed, 0, 1000, 1.0, 0.1);
  
  // Determine velocity based on brush size
  const velocity = mapRange(stroke.brushSize, 1, 50, 0.2, 0.8);
  
  // Determine stereo pan based on average X position
  const avgX = stroke.points.reduce((sum, p) => sum + p.x, 0) / stroke.points.length;
  const pan = mapRange(avgX, 0, canvasWidth, -0.8, 0.8);
  
  // Generate notes along the stroke path
  // Sample points at regular intervals to create a melody
  const sampleInterval = Math.max(1, Math.floor(stroke.points.length / 8)); // max 8 notes per stroke
  let baseFreq = 0;
  
  for (let i = 0; i < stroke.points.length; i += sampleInterval) {
    const point = stroke.points[i];
    
    // X position -> pitch (pentatonic)
    const normalizedX = point.x / canvasWidth;
    baseFreq = quantizeToPentatonic(normalizedX);
    
    // Y position -> octave shift
    const normalizedY = point.y / canvasHeight;
    baseFreq = octaveShift(baseFreq, normalizedY);
    
    // Curvature -> chord complexity
    const useChord = curvature > 0.3;
    const frequencies = useChord ? getChordTones(baseFreq) : [baseFreq];
    
    // Calculate delay from stroke start
    const pointTime = (point.timestamp - stroke.startTime) / 1000;
    
    for (const freq of frequencies) {
      notes.push({
        frequency: freq,
        duration: noteDuration,
        velocity: velocity * (useChord ? 0.5 : 1), // quieter if chord
        waveform: instrumentColor.waveform,
        pan: pan,
        delay: pointTime,
      });
    }
  }
  
  // Direction: add ascending/descending run if stroke moves significantly vertically
  const startY = stroke.points[0].y;
  const endY = stroke.points[stroke.points.length - 1].y;
  const verticalDelta = endY - startY;
  
  if (Math.abs(verticalDelta) > canvasHeight * 0.2) {
    const direction = verticalDelta > 0 ? 1 : -1; // down or up
    const runNotes = generateScaleRun(baseFreq, direction, 3, noteDuration * 0.6);
    runNotes.forEach((note, idx) => {
      note.delay = totalDuration + idx * noteDuration * 0.3;
      notes.push(note);
    });
  }
  
  return notes;
}

function calculateAverageSpeed(points: Point[], totalDuration: number): number {
  if (points.length < 2) return 0;
  
  let totalDistance = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    totalDistance += Math.sqrt(dx * dx + dy * dy);
  }
  
  return totalDuration > 0 ? totalDistance / totalDuration : 0;
}

function calculateCurvature(points: Point[]): number {
  if (points.length < 3) return 0;
  
  let totalAngleChange = 0;
  for (let i = 2; i < points.length; i++) {
    const dx1 = points[i - 1].x - points[i - 2].x;
    const dy1 = points[i - 1].y - points[i - 2].y;
    const dx2 = points[i].x - points[i - 1].x;
    const dy2 = points[i].y - points[i - 1].y;
    
    const angle1 = Math.atan2(dy1, dx1);
    const angle2 = Math.atan2(dy2, dx2);
    
    let angleDiff = Math.abs(angle2 - angle1);
    if (angleDiff > Math.PI) angleDiff = 2 * Math.PI - angleDiff;
    totalAngleChange += angleDiff;
  }
  
  // Normalize: 0 = straight line, 1 = very curvy
  return Math.min(1, totalAngleChange / (Math.PI * points.length));
}

function generateScaleRun(
  startFreq: number,
  direction: 1 | -1,
  count: number,
  noteDuration: number
): NoteEvent[] {
  const notes: NoteEvent[] = [];

  
  let currentIndex = PENTATONIC_FREQUENCIES.indexOf(startFreq);
  if (currentIndex === -1) currentIndex = 7; // default to E4
  
  for (let i = 0; i < count; i++) {
    currentIndex = Math.max(0, Math.min(PENTATONIC_FREQUENCIES.length - 1, currentIndex + direction));
    notes.push({
      frequency: PENTATONIC_FREQUENCIES[currentIndex],
      duration: noteDuration,
      velocity: 0.3,
      waveform: 'sine',
      pan: 0,
      delay: 0,
    });
  }
  
  return notes;
}

function mapRange(value: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  const clamped = Math.max(inMin, Math.min(inMax, value));
  return outMin + ((clamped - inMin) / (inMax - inMin)) * (outMax - outMin);
}
