import { PALETTE } from '../canvas/types';

interface ToolbarProps {
  color: string;
  brushSize: number;
  onColorChange: (color: string) => void;
  onBrushSizeChange: (size: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onDescribe: () => void;
  onRecord: () => void;
  onCaptureImage: () => void;
  isRecording: boolean;
  canUndo: boolean;
  canRedo: boolean;
  volume: number;
  onVolumeChange: (vol: number) => void;
  narrationEnabled: boolean;
  onNarrationToggle: () => void;
  sfxEnabled: boolean;
  onSfxToggle: () => void;
}

export function Toolbar({
  color,
  brushSize,
  onColorChange,
  onBrushSizeChange,
  onUndo,
  onRedo,
  onClear,
  onDescribe,
  onRecord,
  onCaptureImage,
  isRecording,
  canUndo,
  canRedo,
  volume,
  onVolumeChange,
  narrationEnabled,
  onNarrationToggle,
  sfxEnabled,
  onSfxToggle,
}: ToolbarProps) {

  return (
    <div className="toolbar-auto-hide absolute top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 sm:gap-3 px-3 py-2 sm:px-5 sm:py-3 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/10 shadow-2xl max-w-[calc(100vw-2rem)] overflow-x-auto">
      {/* Color Palette */}
      <div className="flex items-center gap-1.5">
        {PALETTE.map((c) => (
          <button
            key={c.hex}
            className={`color-swatch ${c.hex === color ? 'active' : ''}`}
            style={{ backgroundColor: c.hex }}
            onClick={() => onColorChange(c.hex)}
            title={c.name}
            aria-label={`Select ${c.name} color`}
          />
        ))}
      </div>

      {/* Divider */}
      <div className="w-px h-8 bg-white/20 hidden sm:block" />

      {/* Brush Size */}
      <div className="hidden sm:flex items-center gap-2">
        <div
          className="rounded-full bg-white/80"
          style={{ width: brushSize * 0.6 + 4, height: brushSize * 0.6 + 4 }}
        />
        <input
          type="range"
          min="1"
          max="50"
          value={brushSize}
          onChange={(e) => onBrushSizeChange(Number(e.target.value))}
          className="w-24"
          title={`Brush size: ${brushSize}px`}
        />
      </div>

      {/* Divider */}
      <div className="w-px h-8 bg-white/20 hidden sm:block" />

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button
          className="btn-secondary px-2 py-1"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a5 5 0 015 5v2M3 10l4-4M3 10l4 4" />
          </svg>
        </button>
        <button
          className="btn-secondary px-2 py-1"
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Shift+Z)"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10H11a5 5 0 00-5 5v2M21 10l-4-4M21 10l-4 4" />
          </svg>
        </button>
        <button
          className="btn-secondary px-2 py-1 text-red-400 hover:text-red-300"
          onClick={onClear}
          title="Clear canvas"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* Divider */}
      <div className="w-px h-8 bg-white/20 hidden sm:block" />

      {/* Volume + Audio Toggles */}
      <div className="flex items-center gap-1.5">
        {/* Volume slider */}
        <div className="flex items-center gap-1.5">
          <svg className="w-4 h-4 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072M18.364 5.636a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707A1 1 0 0112 5v14a1 1 0 01-1.707.707L5.586 15z" />
          </svg>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            className="w-20"
            title={`Volume: ${Math.round(volume * 100)}%`}
          />
        </div>
        {/* Narration toggle */}
        <button
          className={`btn-secondary px-2 py-1 ${narrationEnabled ? '' : 'opacity-40'}`}
          onClick={onNarrationToggle}
          title={narrationEnabled ? 'Disable narration' : 'Enable narration'}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </button>
        {/* SFX toggle */}
        <button
          className={`btn-secondary px-2 py-1 ${sfxEnabled ? '' : 'opacity-40'}`}
          onClick={onSfxToggle}
          title={sfxEnabled ? 'Disable sound effects' : 'Enable sound effects'}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
        {/* Describe artwork */}
        <button
          className="btn-secondary px-2 py-1"
          onClick={onDescribe}
          title="Describe artwork (AI narration)"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </button>
      </div>

      {/* Divider */}
      <div className="w-px h-8 bg-white/20 hidden sm:block" />

      {/* Export */}
      <div className="flex items-center gap-1">
        <button
          className={`btn-secondary px-3 py-1.5 ${isRecording ? 'bg-red-600 text-white animate-pulse' : ''}`}
          onClick={onRecord}
          title={isRecording ? 'Stop recording' : 'Start recording'}
        >
          {isRecording ? (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <rect x="6" y="6" width="12" height="12" rx="2" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="8" />
            </svg>
          )}
        </button>
        <button
          className="btn-secondary px-2 py-1"
          onClick={onCaptureImage}
          title="Capture image"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
