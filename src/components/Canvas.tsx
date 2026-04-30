import { useRef, useEffect, useCallback, useState } from 'react';
import type { Stroke } from '../canvas/types';
import type { Seed, Plant, Crystal, Firefly } from '../game/types';
import { createStroke, addPoint, finalizeStroke } from '../canvas/stroke';
import { CanvasRenderer } from '../canvas/renderer';
import { strokeToNotes } from '../audio/noteMapper';
import { playNote, getAudioContext } from '../audio/engine';
import { playStrokeSFX } from '../api/sfx';
import { checkGrowth, seedToPlant, checkCrystalCollection, checkFireflyCatch } from '../game/seeds';

interface CanvasProps {
  color: string;
  brushSize: number;
  onStrokeComplete: (stroke: Stroke) => void;
  onSeedGrown: (seed: Seed, plant: Plant, strokeLength: number, strokePointCount: number) => void;
  strokes: Stroke[];
  setStrokes: (strokes: Stroke[]) => void;
  seeds: Seed[];
  plants: Plant[];
  growthRadius: number;
  crystals: Crystal[];
  fireflies: Firefly[];
  collectRadius: number;
  onCrystalCollected: (crystal: Crystal) => void;
  onFireflyCaught: (firefly: Firefly) => void;
  isPlaying: boolean;
}

export function Canvas({ color, brushSize, onStrokeComplete, onSeedGrown, strokes, setStrokes, seeds, plants, growthRadius, crystals, fireflies, collectRadius, onCrystalCollected, onFireflyCaught, isPlaying }: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<CanvasRenderer | null>(null);
  const currentStrokeRef = useRef<Stroke | null>(null);
  const isDrawingRef = useRef(false);
  const strokesRef = useRef<Stroke[]>([]);
  const seedsRef = useRef<Seed[]>([]);
  const plantsRef = useRef<Plant[]>([]);
  const growthTriggeredRef = useRef<Set<string>>(new Set());
  const crystalsRef = useRef<Crystal[]>([]);
  const firefliesRef = useRef<Firefly[]>([]);
  const crystalTriggeredRef = useRef<Set<string>>(new Set());
  const fireflyTriggeredRef = useRef<Set<string>>(new Set());
  const [initialized, setInitialized] = useState(false);

  // Initialize renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const updateSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      
      const dpr = window.devicePixelRatio || 1;
      const rect = parent.getBoundingClientRect();
      
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
        
        if (!rendererRef.current) {
          rendererRef.current = new CanvasRenderer(ctx, rect.width, rect.height);
          setInitialized(true);
        } else {
          rendererRef.current.resize(rect.width, rect.height);
        }
        
        rendererRef.current.startAnimation(() => {
          const all = strokesRef.current;
          const cur = currentStrokeRef.current;
          return cur ? [...all, cur] : all;
        }, () => seedsRef.current, () => plantsRef.current, () => crystalsRef.current, () => firefliesRef.current);
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    
    return () => {
      window.removeEventListener('resize', updateSize);
      rendererRef.current?.stopAnimation();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep ref in sync with strokes prop for animation loop
  useEffect(() => {
    strokesRef.current = strokes;
  }, [strokes]);

  // Keep refs in sync with seeds/plants props
  useEffect(() => {
    seedsRef.current = seeds;
  }, [seeds]);

  useEffect(() => {
    plantsRef.current = plants;
  }, [plants]);

  useEffect(() => {
    crystalsRef.current = crystals;
  }, [crystals]);

  useEffect(() => {
    firefliesRef.current = fireflies;
  }, [fireflies]);

  // Update renderer color
  useEffect(() => {
    rendererRef.current?.setColor(color);
  }, [color]);

  const getCanvasPoint = useCallback((e: React.PointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    
    // Initialize audio context on first interaction
    getAudioContext();
    
    isDrawingRef.current = true;
    growthTriggeredRef.current = new Set();
    crystalTriggeredRef.current = new Set();
    fireflyTriggeredRef.current = new Set();
    const point = getCanvasPoint(e);
    currentStrokeRef.current = createStroke(color, brushSize);
    currentStrokeRef.current = addPoint(currentStrokeRef.current, point.x, point.y);
    
    // Visual feedback
    rendererRef.current?.addRipple(point.x, point.y, color);
  }, [color, brushSize, getCanvasPoint]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDrawingRef.current || !currentStrokeRef.current) return;
    if (!isPlaying) return;
    
    const point = getCanvasPoint(e);
    currentStrokeRef.current = addPoint(currentStrokeRef.current, point.x, point.y);
    
    // Visual feedback for moving
    rendererRef.current?.addStrokeParticles(point.x, point.y, color, 1);
    
    // Check for seed growth
    const seed = checkGrowth(point.x, point.y, seeds, growthRadius);
    if (seed && !growthTriggeredRef.current.has(seed.id)) {
      growthTriggeredRef.current.add(seed.id);
      const canvasW = canvasRef.current?.width || 800;
      const canvasH = canvasRef.current?.height || 600;
      const plant = seedToPlant(seed, canvasW, canvasH);
      
      // Calculate stroke metrics for scoring
      const currentStroke = currentStrokeRef.current;
      let sLength = 0;
      for (let i = 1; i < currentStroke.points.length; i++) {
        const dx = currentStroke.points[i].x - currentStroke.points[i - 1].x;
        const dy = currentStroke.points[i].y - currentStroke.points[i - 1].y;
        sLength += Math.sqrt(dx * dx + dy * dy);
      }
      const sPointCount = currentStroke.points.length;
      
      // Visual feedback for growth
      rendererRef.current?.addRipple(seed.x, seed.y, seed.color);
      rendererRef.current?.addStrokeParticles(seed.x, seed.y, seed.color, 15);
      
      // Play the plant's note
      playNote({
        frequency: plant.frequency,
        duration: 0.5,
        velocity: 0.6,
        waveform: plant.instrument.waveform,
        pan: (seed.x / canvasW) * 1.6 - 0.8,
        delay: 0,
      });
      
      // Notify parent with stroke metrics for scoring
      onSeedGrown(seed, plant, sLength, sPointCount);
    }
    
    // Check for crystal collection
    const crystal = checkCrystalCollection(point.x, point.y, crystals, collectRadius);
    if (crystal && !crystalTriggeredRef.current.has(crystal.id)) {
      crystalTriggeredRef.current.add(crystal.id);
      rendererRef.current?.addRipple(crystal.x, crystal.y, crystal.color);
      rendererRef.current?.addStrokeParticles(crystal.x, crystal.y, crystal.color, 20);
      onCrystalCollected(crystal);
    }
    
    // Check for firefly catch
    const firefly = checkFireflyCatch(point.x, point.y, fireflies, collectRadius);
    if (firefly && !fireflyTriggeredRef.current.has(firefly.id)) {
      fireflyTriggeredRef.current.add(firefly.id);
      rendererRef.current?.addRipple(firefly.x, firefly.y, firefly.color);
      rendererRef.current?.addStrokeParticles(firefly.x, firefly.y, firefly.color, 15);
      onFireflyCaught(firefly);
    }
    
    // Play a note at intervals (every 5th point to avoid too many sounds)
    if (currentStrokeRef.current.points.length % 5 === 0) {
      const notes = strokeToNotes(
        { ...currentStrokeRef.current, endTime: Date.now() },
        canvasRef.current?.width || 800,
        canvasRef.current?.height || 600
      );
      // Play the last note
      if (notes.length > 0) {
        playNote(notes[notes.length - 1]);
      }
    }
  }, [color, getCanvasPoint, isPlaying, seeds, growthRadius, onSeedGrown, crystals, fireflies, collectRadius, onCrystalCollected, onFireflyCaught]);

  const handlePointerUp = useCallback(() => {
    if (!isDrawingRef.current || !currentStrokeRef.current) return;
    
    isDrawingRef.current = false;
    const completedStroke = finalizeStroke(currentStrokeRef.current);
    currentStrokeRef.current = null;
    
    // Update ref immediately so animation loop sees the stroke without a frame gap
    const newStrokes = [...strokesRef.current, completedStroke];
    strokesRef.current = newStrokes;
    setStrokes(newStrokes);
    onStrokeComplete(completedStroke);
    
    // Play all notes for the completed stroke
    const canvasW = canvasRef.current?.width || 800;
    const canvasH = canvasRef.current?.height || 600;
    const notes = strokeToNotes(completedStroke, canvasW, canvasH);
    notes.forEach(note => playNote(note));
    
    // Trigger ElevenLabs SFX (debounced to stroke completion)
    playStrokeSFX(completedStroke);
  }, [setStrokes, onStrokeComplete]);

  const handlePointerLeave = useCallback(() => {
    if (isDrawingRef.current) {
      handlePointerUp();
    }
  }, [handlePointerUp]);

  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        className="canvas-cursor touch-none w-full h-full"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
      />
      {!initialized && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0a0a1a]">
          <div className="text-white/50">Initializing canvas...</div>
        </div>
      )}
    </div>
  );
}
