import { useState, useCallback, useRef, useEffect } from 'react';
import type { Stroke } from './canvas/types';
import type { Seed, Crystal, Firefly, Plant, GameState } from './game/types';
import { GAME_CONSTANTS } from './game/types';
import { PALETTE } from './canvas/types';
import { Canvas } from './components/Canvas';
import { Toolbar } from './components/Toolbar';
import { WelcomeOverlay } from './components/WelcomeOverlay';
import { GameHUD } from './components/GameHUD';
import { LevelComplete } from './components/LevelComplete';
import { GameComplete } from './components/GameComplete';
import { LevelFailed } from './components/LevelFailed';
import { HelpOverlay } from './components/HelpOverlay';
import { AboutPage } from './components/AboutPage';
import { CanvasRecorder, captureImage } from './export/recorder';
import { describeArtwork, playNarration } from './api/tts';
import { startMusicGeneration, stopMusicGeneration } from './api/music';
import { getAudioContext, playNote, setMasterVolume } from './audio/engine';
import { spawnSeeds, spawnCrystals, spawnFireflies, updateFireflyPosition } from './game/seeds';
import { calculateGrowthScore, calculateLevelResult } from './game/scoring';
import { getLevelConfig, getTotalLevels } from './game/levels';
import { getLevelStartNarration, getGrowthNarration, getLevelCompleteNarration, getLevelFailedNarration, getGameCompleteNarration } from './game/narrator';
import { playStrokeSFX, playGrowthSFX } from './api/sfx';

const initialGameState: GameState = {
  currentLevel: 1,
  score: 0,
  seeds: [],
  plants: [],
  crystals: [],
  fireflies: [],
  seedsGrown: 0,
  crystalsCollected: 0,
  firefliesCaught: 0,
  totalSeeds: 0,
  totalCrystals: 0,
  totalFireflies: 0,
  levelStartTime: 0,
  timeRemaining: null,
  gameStatus: 'welcome',
  isPaused: false,
};

export default function App() {
  const [started, setStarted] = useState(false);
  const [color, setColor] = useState(PALETTE[0].hex);
  const [brushSize, setBrushSize] = useState(8);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [undoStack, setUndoStack] = useState<Stroke[][]>([]);
  const [redoStack, setRedoStack] = useState<Stroke[][]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [showHelp, setShowHelp] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  const [volume, setVolume] = useState(0.3);
  const [narrationEnabled, setNarrationEnabled] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);

  const narrationEnabledRef = useRef(true);
  const sfxEnabledRef = useRef(true);

  useEffect(() => { narrationEnabledRef.current = narrationEnabled; }, [narrationEnabled]);
  useEffect(() => { sfxEnabledRef.current = sfxEnabled; }, [sfxEnabled]);

  const handleVolumeChange = useCallback((vol: number) => {
    setVolume(vol);
    setMasterVolume(vol);
  }, []);

  const handleNarrationToggle = useCallback(() => {
    setNarrationEnabled(prev => !prev);
  }, []);

  const handleSfxToggle = useCallback(() => {
    setSfxEnabled(prev => !prev);
  }, []);
  const recorderRef = useRef(new CanvasRecorder());
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const plantsRef = useRef<Plant[]>([]);
  const levelStartTimeRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  // Start a new level
  const startLevel = useCallback((level: number) => {
    const config = getLevelConfig(level);
    const seeds = spawnSeeds(config, window.innerWidth, window.innerHeight);
    const crystals = spawnCrystals(config, seeds, window.innerWidth, window.innerHeight);
    const fireflies = spawnFireflies(config, seeds, crystals, window.innerWidth, window.innerHeight);

    setGameState(prev => ({
      ...prev,
      currentLevel: level,
      seeds,
      plants: [],
      crystals,
      fireflies,
      seedsGrown: 0,
      crystalsCollected: 0,
      firefliesCaught: 0,
      totalSeeds: config.seedCount,
      totalCrystals: config.crystalCount,
      totalFireflies: config.fireflyCount,
      levelStartTime: Date.now(),
      timeRemaining: config.timeLimit,
      gameStatus: 'playing',
      isPaused: false,
    }));

    setStrokes([]);
    setUndoStack([]);
    setRedoStack([]);
    levelStartTimeRef.current = Date.now();

    // Start timer if level has time limit
    if (timerRef.current) clearInterval(timerRef.current);
    if (config.timeLimit !== null) {
      timerRef.current = window.setInterval(() => {
        setGameState(prev => {
          if (prev.gameStatus !== 'playing') return prev;
          const elapsed = (Date.now() - levelStartTimeRef.current) / 1000;
          const remaining = Math.max(0, config.timeLimit! - elapsed);
          if (remaining <= 0) {
            clearInterval(timerRef.current!);
            return { ...prev, timeRemaining: 0, gameStatus: 'level-failed' as const };
          }
          return { ...prev, timeRemaining: remaining };
        });
      }, 100);
    }
  }, []);

  // Keep refs in sync for callbacks that need current values
  useEffect(() => { strokesRef.current = strokes; }, [strokes]);
  useEffect(() => { plantsRef.current = gameState.plants; }, [gameState.plants]);

  // Handle game start
  const handleStart = useCallback(() => {
    setStarted(true);
    getAudioContext();
    startLevel(1);
    startMusicGeneration(() => strokesRef.current, window.innerWidth, window.innerHeight, () => plantsRef.current);
    if (narrationEnabledRef.current) playNarration(getLevelStartNarration(getLevelConfig(1)), 0.7);
  }, [startLevel]);

  // Handle seed growth
  const handleSeedGrown = useCallback((seed: Seed, plant: Plant, strokeLength: number, strokePointCount: number) => {
    // Play growth SFX
    if (sfxEnabledRef.current) playGrowthSFX(seed);
    if (narrationEnabledRef.current) playNarration(getGrowthNarration(seed, plant), 0.5);

    setGameState(prev => {
      const newSeeds = prev.seeds.map(s =>
        s.id === seed.id ? { ...s, grown: true, grownAt: Date.now() } : s
      );
      const newPlants = [...prev.plants, plant];
      const newSeedsGrown = prev.seedsGrown + 1;

      // Calculate score with actual stroke metrics
      const growthScore = calculateGrowthScore(
        levelStartTimeRef.current,
        Date.now(),
        strokeLength,
        strokePointCount
      );

      // Check if level is complete
      if (newSeedsGrown >= prev.totalSeeds) {
        // Level complete!
        if (timerRef.current) clearInterval(timerRef.current);
        stopMusicGeneration();
        const levelResult = calculateLevelResult(
          { ...prev, seedsGrown: newSeedsGrown, score: prev.score + growthScore.total },
          levelStartTimeRef.current,
          getLevelConfig(prev.currentLevel).timeLimit
        );

        const isLastLevel = prev.currentLevel >= getTotalLevels();
        const narration = isLastLevel
          ? getGameCompleteNarration(levelResult.totalLevelScore, newPlants.length)
          : getLevelCompleteNarration(prev.currentLevel, newSeedsGrown, prev.totalSeeds, true);
        if (narrationEnabledRef.current) playNarration(narration, 0.7);

        return {
          ...prev,
          seeds: newSeeds,
          plants: newPlants,
          seedsGrown: newSeedsGrown,
          score: levelResult.totalLevelScore,
          gameStatus: isLastLevel ? 'game-complete' : 'level-complete',
        };
      }

      return {
        ...prev,
        seeds: newSeeds,
        plants: newPlants,
        seedsGrown: newSeedsGrown,
        score: prev.score + growthScore.total,
      };
    });
  }, []);

  // Handle crystal collection
  const handleCrystalCollected = useCallback((crystal: Crystal) => {
    const elapsed = Date.now() - levelStartTimeRef.current;
    const bonus = elapsed < GAME_CONSTANTS.CRYSTAL_FAST_THRESHOLD ? GAME_CONSTANTS.CRYSTAL_FAST_BONUS : 0;
    const points = crystal.points + bonus;

    setGameState(prev => ({
      ...prev,
      crystals: prev.crystals.map(c =>
        c.id === crystal.id ? { ...c, collected: true, collectedAt: Date.now() } : c
      ),
      crystalsCollected: prev.crystalsCollected + 1,
      score: prev.score + points,
    }));
  }, []);

  // Handle firefly catch
  const handleFireflyCaught = useCallback((firefly: Firefly) => {
    // Play the firefly's hidden note
    playNote({
      frequency: firefly.frequency,
      duration: 1.0,
      velocity: 0.7,
      waveform: firefly.instrument.waveform,
      pan: (firefly.x / window.innerWidth) * 1.6 - 0.8,
      delay: 0,
    });

    setGameState(prev => ({
      ...prev,
      fireflies: prev.fireflies.map(f =>
        f.id === firefly.id ? { ...f, caught: true, caughtAt: Date.now() } : f
      ),
      firefliesCaught: prev.firefliesCaught + 1,
      score: prev.score + GAME_CONSTANTS.FIREFLY_BASE_POINTS,
    }));
  }, []);

  // Handle next level
  const handleNextLevel = useCallback(() => {
    const nextLevel = gameState.currentLevel + 1;
    if (nextLevel > getTotalLevels()) {
      setGameState(prev => ({ ...prev, gameStatus: 'game-complete' }));
    } else {
      startLevel(nextLevel);
    if (narrationEnabledRef.current) playNarration(getLevelStartNarration(getLevelConfig(nextLevel)), 0.7);
    }
  }, [gameState.currentLevel, startLevel]);

  // Handle restart game
  const handleRestart = useCallback(() => {
    setStarted(false);
    setGameState(initialGameState);
    setStrokes([]);
    setUndoStack([]);
    setRedoStack([]);
    if (timerRef.current) clearInterval(timerRef.current);
    stopMusicGeneration();
  }, []);

  // Handle stroke completion
  const handleStrokeComplete = useCallback((stroke: Stroke) => {
    setUndoStack(prev => [...prev, strokes]);
    setRedoStack([]);
    if (sfxEnabledRef.current) playStrokeSFX(stroke);
  }, [strokes]);

  // Narrate level failure when status changes
  useEffect(() => {
    if (gameState.gameStatus === 'level-failed') {
      stopMusicGeneration();
    if (narrationEnabledRef.current) playNarration(getLevelFailedNarration(gameState.currentLevel, gameState.seedsGrown, gameState.totalSeeds), 0.7);
    }
  }, [gameState.gameStatus, gameState.currentLevel, gameState.seedsGrown, gameState.totalSeeds]);


  // Animate firefly wandering
  useEffect(() => {
    if (gameState.gameStatus !== 'playing' || gameState.isPaused) return;

    let lastTime = performance.now();
    let rafId: number;

    const tick = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;
      setGameState(prev => ({
        ...prev,
        fireflies: prev.fireflies.map(f =>
          updateFireflyPosition(f, window.innerWidth, window.innerHeight, dt)
        ),
      }));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [gameState.gameStatus, gameState.isPaused]);
  // Retry current level after failure
  const handleRetry = useCallback(() => {
    startLevel(gameState.currentLevel);
    if (narrationEnabledRef.current) playNarration(getLevelStartNarration(getLevelConfig(gameState.currentLevel)), 0.7);
  }, [gameState.currentLevel, startLevel]);


  // Undo/Redo/Clear
  const handleUndo = useCallback(() => {
    if (strokes.length === 0) return;
    const previousState = undoStack[undoStack.length - 1] || [];
    setRedoStack(prev => [...prev, strokes]);
    setStrokes(previousState);
    setUndoStack(prev => prev.slice(0, -1));
  }, [strokes, undoStack]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const nextState = redoStack[redoStack.length - 1];
    setUndoStack(prev => [...prev, strokes]);
    setStrokes(nextState);
    setRedoStack(prev => prev.slice(0, -1));
  }, [strokes, redoStack]);

  const handleClear = useCallback(() => {
    setUndoStack(prev => [...prev, strokes]);
    setRedoStack([]);
    setStrokes([]);
  }, [strokes]);

  const handleDescribe = useCallback(() => {
    describeArtwork(strokes, window.innerWidth, window.innerHeight);
  }, [strokes]);

  const handleRecord = useCallback(() => {
    const canvas = canvasContainerRef.current?.querySelector('canvas');
    if (!canvas) return;

    if (isRecording) {
      recorderRef.current.download().then(() => {
        setIsRecording(false);
      });
    } else {
      recorderRef.current.start(canvas);
      setIsRecording(true);
    }
  }, [isRecording]);

  const handleCaptureImage = useCallback(() => {
    const canvas = canvasContainerRef.current?.querySelector('canvas');
    if (canvas) {
      captureImage(canvas);
    }
  }, []);

  // Keyboard shortcuts
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'z' && (e.ctrlKey || e.metaKey) && e.shiftKey) {
      e.preventDefault();
      handleRedo();
    } else if (e.key === 'z' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleUndo();
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        handleClear();
      }
    } else if (e.key === '?') {
      setShowHelp(prev => !prev);
    } else if (e.key === 'Escape') {
      setShowHelp(false);
      setShowAbout(false);
    }
  }, [handleUndo, handleRedo, handleClear]);

  const levelConfig = getLevelConfig(gameState.currentLevel);

  return (
    <div className="w-full h-full" onKeyDown={handleKeyDown} tabIndex={0}>
      {!started && <WelcomeOverlay onStart={handleStart} onShowHelp={() => setShowHelp(true)} onShowAbout={() => setShowAbout(true)} />}

      {showHelp && <HelpOverlay onClose={() => setShowHelp(false)} />}
      {showAbout && <AboutPage onClose={() => setShowAbout(false)} />}

      {/* Help button during gameplay */}
      {started && gameState.gameStatus === 'playing' && (
        <button
          onClick={() => setShowHelp(true)}
          className="absolute top-4 right-4 z-20 btn-secondary px-2.5 py-1.5 rounded-full"
          title="How to Play (?)"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
      )}

      <div ref={canvasContainerRef} className="relative w-full h-full">
        <Canvas
          color={color}
          brushSize={brushSize}
          onStrokeComplete={handleStrokeComplete}
          onSeedGrown={handleSeedGrown}
          onCrystalCollected={handleCrystalCollected}
          onFireflyCaught={handleFireflyCaught}
          strokes={strokes}
          setStrokes={setStrokes}
          seeds={gameState.seeds}
          plants={gameState.plants}
          crystals={gameState.crystals}
          fireflies={gameState.fireflies}
          growthRadius={levelConfig.growthRadius}
          collectRadius={levelConfig.collectRadius}
          isPlaying={gameState.gameStatus === 'playing'}
        />

        {/* Game HUD */}
        {started && gameState.gameStatus === 'playing' && (
          <GameHUD
            level={gameState.currentLevel}
            seedsGrown={gameState.seedsGrown}
            totalSeeds={gameState.totalSeeds}
            crystalsCollected={gameState.crystalsCollected}
            totalCrystals={gameState.totalCrystals}
            firefliesCaught={gameState.firefliesCaught}
            totalFireflies={gameState.totalFireflies}
            score={gameState.score}
            timeRemaining={gameState.timeRemaining}
          />
        )}

        {/* Toolbar */}
        {started && gameState.gameStatus === 'playing' && (
          <Toolbar
            color={color}
            brushSize={brushSize}
            onColorChange={setColor}
            onBrushSizeChange={setBrushSize}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onClear={handleClear}
            onDescribe={handleDescribe}
            onRecord={handleRecord}
            onCaptureImage={handleCaptureImage}
            isRecording={isRecording}
            volume={volume}
            onVolumeChange={handleVolumeChange}
            narrationEnabled={narrationEnabled}
            onNarrationToggle={handleNarrationToggle}
            sfxEnabled={sfxEnabled}
            onSfxToggle={handleSfxToggle}
            canUndo={strokes.length > 0}
            canRedo={redoStack.length > 0}
          />
        )}

        {/* Level Complete Overlay */}
        {gameState.gameStatus === 'level-complete' && (
          <LevelComplete
            level={gameState.currentLevel}
            seedsGrown={gameState.seedsGrown}
            totalSeeds={gameState.totalSeeds}
            score={gameState.score}
            onNextLevel={handleNextLevel}
          />
        )}

        {/* Level Failed Overlay */}
        {gameState.gameStatus === 'level-failed' && (
          <LevelFailed
            level={gameState.currentLevel}
            seedsGrown={gameState.seedsGrown}
            totalSeeds={gameState.totalSeeds}
            score={gameState.score}
            onRetry={handleRetry}
          />
        )}

        {/* Game Complete Overlay */}
        {gameState.gameStatus === 'game-complete' && (
          <GameComplete
            totalScore={gameState.score}
            totalPlants={gameState.plants.length}
            onRestart={handleRestart}
          />
        )}

        {/* Brand watermark */}
        {started && (
          <div className="absolute bottom-4 right-4 text-xs text-white/20 pointer-events-none">
            Sound Garden — Grow Your Symphony
          </div>
        )}
      </div>
    </div>
  );
}
