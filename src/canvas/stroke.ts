import type { Stroke } from './types';

let strokeIdCounter = 0;

export function createStroke(color: string, brushSize: number): Stroke {
  return {
    id: `stroke-${++strokeIdCounter}`,
    points: [],
    color,
    brushSize,
    startTime: Date.now(),
    endTime: 0,
  };
}

export function addPoint(stroke: Stroke, x: number, y: number): Stroke {
  return {
    ...stroke,
    points: [...stroke.points, { x, y, timestamp: Date.now() }],
  };
}

export function finalizeStroke(stroke: Stroke): Stroke {
  return {
    ...stroke,
    endTime: Date.now(),
  };
}

/**
 * Calculate the total length of a stroke in pixels
 */
export function strokeLength(stroke: Stroke): number {
  let length = 0;
  for (let i = 1; i < stroke.points.length; i++) {
    const dx = stroke.points[i].x - stroke.points[i - 1].x;
    const dy = stroke.points[i].y - stroke.points[i - 1].y;
    length += Math.sqrt(dx * dx + dy * dy);
  }
  return length;
}

/**
 * Get the bounding box of a stroke
 */
export function strokeBounds(stroke: Stroke): { minX: number; minY: number; maxX: number; maxY: number } {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of stroke.points) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }
  return { minX, minY, maxX, maxY };
}

/**
 * Calculate average speed of a stroke (pixels per second)
 */
export function strokeSpeed(stroke: Stroke): number {
  const length = strokeLength(stroke);
  const duration = (stroke.endTime - stroke.startTime) / 1000;
  return duration > 0 ? length / duration : 0;
}

/**
 * Determine stroke shape description for SFX prompt
 */
export function describeStroke(stroke: Stroke): string {
  const length = strokeLength(stroke);
  const speed = strokeSpeed(stroke);
  
  if (length < 30) return 'short dab';
  if (speed > 800) return 'quick sharp line';
  if (speed > 400) return 'fast brush stroke';
  if (speed < 100) return 'slow gentle brush stroke';
  if (stroke.points.length > 10) {
    const bounds = strokeBounds(stroke);
    const aspect = (bounds.maxX - bounds.minX) / (bounds.maxY - bounds.minY + 1);
    if (aspect > 0.7 && aspect < 1.3) return 'circular brush motion';
  }
  return 'smooth painting stroke';
}
