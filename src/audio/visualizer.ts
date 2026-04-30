import { getAnalyserNode } from './engine';

/**
 * Audio frequency visualizer
 * Renders frequency data as semi-transparent bars on the canvas
 */
export class AudioVisualizer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dataArray: Uint8Array<ArrayBuffer> | null = null;
  private animFrame: number | null = null;
  private isActive = false;
  private color = '#7c3aed';

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
  }

  start() {
    if (this.isActive) return;
    this.isActive = true;
    this.render();
  }

  stop() {
    this.isActive = false;
    if (this.animFrame) {
      cancelAnimationFrame(this.animFrame);
      this.animFrame = null;
    }
  }

  setColor(color: string) {
    this.color = color;
  }

  private render() {
    if (!this.isActive) return;

    const analyser = getAnalyserNode();
    if (!analyser) {
      this.animFrame = requestAnimationFrame(() => this.render());
      return;
    }

    if (!this.dataArray) {
      this.dataArray = new Uint8Array(analyser.frequencyBinCount);
    }

    analyser.getByteFrequencyData(this.dataArray);

    // Clear the visualization area (bottom portion of canvas)
    const w = this.canvas.width;
    const h = this.canvas.height;
    const barCount = 64;
    const barWidth = w / barCount;
    const maxHeight = h * 0.15; // 15% of canvas height

    this.ctx.save();
    
    // Draw frequency bars at the bottom
    const step = Math.floor(this.dataArray.length / barCount);
    for (let i = 0; i < barCount; i++) {
      const value = this.dataArray[i * step] / 255;
      const barHeight = value * maxHeight;
      
      // Create gradient for each bar
      const gradient = this.ctx.createLinearGradient(0, h, 0, h - barHeight);
      gradient.addColorStop(0, this.hexToRgba(this.color, 0.6));
      gradient.addColorStop(1, this.hexToRgba(this.color, 0.1));
      
      this.ctx.fillStyle = gradient;
      this.ctx.fillRect(
        i * barWidth,
        h - barHeight,
        barWidth - 1,
        barHeight
      );
    }

    // Draw circular waveform around the center
    const centerX = w / 2;
    const centerY = h / 2;
    const radius = Math.min(w, h) * 0.25;
    
    this.ctx.beginPath();
    this.ctx.strokeStyle = this.hexToRgba(this.color, 0.15);
    this.ctx.lineWidth = 1.5;
    
    const sliceAngle = (Math.PI * 2) / barCount;
    for (let i = 0; i < barCount; i++) {
      const value = this.dataArray[i * step] / 255;
      const r = radius + value * 50;
      const angle = i * sliceAngle - Math.PI / 2;
      
      const x = centerX + Math.cos(angle) * r;
      const y = centerY + Math.sin(angle) * r;
      
      if (i === 0) {
        this.ctx.moveTo(x, y);
      } else {
        this.ctx.lineTo(x, y);
      }
    }
    
    this.ctx.closePath();
    this.ctx.stroke();
    
    this.ctx.restore();

    this.animFrame = requestAnimationFrame(() => this.render());
  }

  private hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
}
