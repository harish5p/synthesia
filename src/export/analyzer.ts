import type { Stroke } from '../canvas/types';
import { PALETTE } from '../canvas/types'

/**
 * Analyze the canvas state for generating descriptions and mood
 */
export interface CanvasAnalysis {
  strokeCount: number;
  dominantColors: string[];
  coverage: number; // 0-1
  mood: 'calm' | 'contemplative' | 'expressive' | 'vibrant' | 'energetic';
  density: 'sparse' | 'moderate' | 'dense';
  description: string;
}

export function analyzeCanvas(strokes: Stroke[], canvasWidth: number, canvasHeight: number): CanvasAnalysis {
  if (strokes.length === 0) {
    return {
      strokeCount: 0,
      dominantColors: [],
      coverage: 0,
      mood: 'calm',
      density: 'sparse',
      description: 'A blank canvas, full of possibility.',
    };
  }

  // Count color usage
  const colorCounts = new Map<string, number>();
  let totalPoints = 0;

  for (const stroke of strokes) {
    const count = colorCounts.get(stroke.color) || 0;
    colorCounts.set(stroke.color, count + stroke.points.length);
    totalPoints += stroke.points.length;
  }

  // Sort by usage
  const sortedColors = [...colorCounts.entries()]
    .sort((a, b) => b[1] - a[1]);

  const dominantColors = sortedColors.slice(0, 3).map(([hex]) => hex);

  // Calculate coverage (rough estimate based on point density)
  const canvasArea = canvasWidth * canvasHeight;
  const coverage = Math.min(1, totalPoints / (canvasArea / 100));

  // Determine mood and density
  const mood = coverage < 0.2 ? 'contemplative' :
    coverage < 0.5 ? 'expressive' :
    coverage < 0.8 ? 'vibrant' : 'energetic';

  const density = strokes.length < 10 ? 'sparse' :
    strokes.length < 30 ? 'moderate' : 'dense';

  // Build description
  const colorNames = dominantColors.map(hex => {
    const info = PALETTE.find(c => c.hex === hex);
    return info ? info.name.toLowerCase() : 'unknown';
  });

  let description = `${strokes.length} strokes, ${mood} mood`;
  if (colorNames.length > 0) {
    description += `, primarily ${colorNames[0]}`;
  }

  return {
    strokeCount: strokes.length,
    dominantColors,
    coverage,
    mood,
    density,
    description,
  };
}
