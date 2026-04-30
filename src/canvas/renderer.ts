import type { Stroke, RippleEffect, Particle } from './types';
import type { Seed, Plant, Crystal, Firefly } from '../game/types';
import { PALETTE } from './types';

/**
 * Canvas renderer: draws strokes, effects, and manages the visual layer
 */
export class CanvasRenderer {
  private ctx: CanvasRenderingContext2D;
  private width: number;
  private height: number;
  private ripples: RippleEffect[] = [];
  private particles: Particle[] = [];
  private bgParticles: Particle[] = [];
  private animFrame: number | null = null;
  private isRendering = false;
  private currentColor = PALETTE[0].hex;
  private audioAmplitude = 0;

  constructor(ctx: CanvasRenderingContext2D, width: number, height: number) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    this.initBackgroundParticles();
  }

  setColor(color: string) {
    this.currentColor = color;
  }

  setAudioAmplitude(amp: number) {
    this.audioAmplitude = amp;
  }

  /**
   * Draw the complete canvas with all effects
   */
  drawFrame(strokes: Stroke[], seeds: Seed[] = [], plants: Plant[] = [], crystals: Crystal[] = [], fireflies: Firefly[] = []) {
    this.clear();
    this.drawBackground();
    this.drawBackgroundParticles();
    this.drawSeeds(seeds);
    this.drawPlants(plants);
    this.drawCrystals(crystals);
    this.drawFireflies(fireflies);
    this.drawStrokes(strokes);
    this.drawRipples();
    this.drawStrokeParticles();
  }

  /**
   * Draw seed orbs with pulsing animation
   */
  private drawSeeds(seeds: Seed[]) {
    const now = performance.now();
    
    for (const seed of seeds) {
      if (seed.grown) continue;
      
      // Pulsing animation
      const pulse = Math.sin(now * 0.003 + seed.pulsePhase) * 0.3 + 0.7;
      const radius = 18 * pulse;
      
      this.ctx.save();
      
      // Large diffuse outer glow
      this.ctx.shadowColor = seed.color;
      this.ctx.shadowBlur = 40;
      
      // Outer halo ring
      this.ctx.beginPath();
      this.ctx.arc(seed.x, seed.y, radius * 2.5, 0, Math.PI * 2);
      this.ctx.strokeStyle = this.hexToRgba(seed.color, 0.15 * pulse);
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
      
      // Middle ring
      this.ctx.beginPath();
      this.ctx.arc(seed.x, seed.y, radius * 1.6, 0, Math.PI * 2);
      this.ctx.strokeStyle = this.hexToRgba(seed.color, 0.3 * pulse);
      this.ctx.lineWidth = 1.5;
      this.ctx.stroke();
      
      // Seed body
      this.ctx.beginPath();
      this.ctx.arc(seed.x, seed.y, radius, 0, Math.PI * 2);
      this.ctx.fillStyle = this.hexToRgba(seed.color, 0.9 * pulse);
      this.ctx.fill();
      
      // Inner bright core
      this.ctx.beginPath();
      this.ctx.arc(seed.x, seed.y, radius * 0.35, 0, Math.PI * 2);
      this.ctx.fillStyle = this.hexToRgba('#ffffff', 0.9);
      this.ctx.fill();
      
      // "Seed" label below
      this.ctx.font = '10px system-ui, sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillStyle = this.hexToRgba(seed.color, 0.5 * pulse);
      this.ctx.fillText('seed', seed.x, seed.y + radius * 2.5 + 14);
      
      this.ctx.restore();
    }
  }

  /**
   * Draw grown plants with gentle sway animation
   */
  private drawPlants(plants: Plant[]) {
    const now = performance.now();
    
    for (const plant of plants) {
      // Gentle sway
      const sway = Math.sin(now * 0.001 + plant.swayPhase) * 3;
      
      this.ctx.save();
      this.ctx.translate(plant.x + sway, plant.y);
      
      // Glow effect
      this.ctx.shadowColor = plant.color;
      this.ctx.shadowBlur = 15;
      
      // Stem
      this.ctx.beginPath();
      this.ctx.moveTo(0, 0);
      this.ctx.lineTo(0, -20);
      this.ctx.strokeStyle = this.hexToRgba(plant.color, 0.6);
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
      
      // Flower petals (5 petals)
      const petalCount = 5;
      const petalSize = 8;
      for (let i = 0; i < petalCount; i++) {
        const angle = (i / petalCount) * Math.PI * 2 + now * 0.0005;
        const px = Math.cos(angle) * petalSize;
        const py = -20 + Math.sin(angle) * petalSize;
        
        this.ctx.beginPath();
        this.ctx.arc(px, py, petalSize * 0.5, 0, Math.PI * 2);
        this.ctx.fillStyle = this.hexToRgba(plant.color, 0.7);
        this.ctx.fill();
      }
      
      // Center
      this.ctx.beginPath();
      this.ctx.arc(0, -20, 4, 0, Math.PI * 2);
      this.ctx.fillStyle = this.hexToRgba(plant.color, 1.0);
      this.ctx.fill();
      
      // Frequency visualization ring
      const ringRadius = 15 + Math.sin(now * 0.002 + plant.swayPhase) * 5;
      this.ctx.beginPath();
      this.ctx.arc(0, -20, ringRadius, 0, Math.PI * 2);
      this.ctx.strokeStyle = this.hexToRgba(plant.color, 0.2);
      this.ctx.lineWidth = 1;
      this.ctx.stroke();
      
      this.ctx.restore();
    }
  }

  /**
   * Draw crystal collectibles with spinning animation
   */
  private drawCrystals(crystals: Crystal[]) {
    const now = performance.now();
    
    for (const crystal of crystals) {
      if (crystal.collected) continue;
      
      const spin = now * 0.002 + crystal.rotationPhase;
      const pulse = Math.sin(now * 0.004 + crystal.rotationPhase) * 0.3 + 0.7;
      const size = 12 * pulse;
      
      this.ctx.save();
      this.ctx.translate(crystal.x, crystal.y);
      this.ctx.rotate(spin);
      
      // Glow effect
      this.ctx.shadowColor = crystal.color;
      this.ctx.shadowBlur = 30;
      
      // Diamond shape
      this.ctx.beginPath();
      this.ctx.moveTo(0, -size);
      this.ctx.lineTo(size * 0.7, 0);
      this.ctx.lineTo(0, size);
      this.ctx.lineTo(-size * 0.7, 0);
      this.ctx.closePath();
      this.ctx.fillStyle = this.hexToRgba(crystal.color, 0.8 * pulse);
      this.ctx.fill();
      this.ctx.strokeStyle = this.hexToRgba('#ffffff', 0.4);
      this.ctx.lineWidth = 1;
      this.ctx.stroke();
      
      // Inner highlight
      this.ctx.beginPath();
      this.ctx.moveTo(0, -size * 0.4);
      this.ctx.lineTo(size * 0.3, 0);
      this.ctx.lineTo(0, size * 0.4);
      this.ctx.lineTo(-size * 0.3, 0);
      this.ctx.closePath();
      this.ctx.fillStyle = this.hexToRgba('#ffffff', 0.3 * pulse);
      this.ctx.fill();
      
      // "crystal" label below
      this.ctx.rotate(-spin);
      this.ctx.font = '10px system-ui, sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillStyle = this.hexToRgba(crystal.color, 0.4 * pulse);
      this.ctx.fillText('crystal', 0, size * 2.5 + 14);
      
      this.ctx.restore();
    }
  }

  /**
   * Draw fireflies with glowing wander animation
   */
  private drawFireflies(fireflies: Firefly[]) {
    const now = performance.now();
    
    for (const firefly of fireflies) {
      if (firefly.caught) continue;
      
      const glow = Math.sin(now * 0.005 + firefly.glowPhase) * 0.4 + 0.6;
      const radius = 8 * glow;
      
      this.ctx.save();
      
      // Large diffuse glow
      this.ctx.shadowColor = firefly.color;
      this.ctx.shadowBlur = 35;
      
      // Outer halo
      this.ctx.beginPath();
      this.ctx.arc(firefly.x, firefly.y, radius * 2, 0, Math.PI * 2);
      this.ctx.fillStyle = this.hexToRgba(firefly.color, 0.08 * glow);
      this.ctx.fill();
      
      // Firefly body
      this.ctx.beginPath();
      this.ctx.arc(firefly.x, firefly.y, radius, 0, Math.PI * 2);
      this.ctx.fillStyle = this.hexToRgba(firefly.color, 0.9 * glow);
      this.ctx.fill();
      
      // Bright center
      this.ctx.beginPath();
      this.ctx.arc(firefly.x, firefly.y, radius * 0.3, 0, Math.PI * 2);
      this.ctx.fillStyle = this.hexToRgba('#ffffff', 0.95 * glow);
      this.ctx.fill();
      
      // "firefly" label below
      this.ctx.font = '10px system-ui, sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillStyle = this.hexToRgba(firefly.color, 0.4 * glow);
      this.ctx.fillText('firefly', firefly.x, firefly.y + radius * 2 + 14);
      
      this.ctx.restore();
    }
  }

  /**
   * Add a ripple effect at a point
   */
  addRipple(x: number, y: number, color: string) {
    this.ripples.push({
      x,
      y,
      radius: 2,
      maxRadius: 40 + Math.random() * 20,
      color,
      opacity: 0.6,
      startTime: performance.now(),
    });
  }

  /**
   * Add stroke particles at a point
   */
  addStrokeParticles(x: number, y: number, color: string, count = 3) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.5 + Math.random() * 2;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1 + Math.random() * 3,
        color,
        opacity: 0.8,
        life: 0,
        maxLife: 30 + Math.random() * 30,
      });
    }
  }

  /**
   * Start animation loop for effects
   */
  startAnimation(strokes: () => Stroke[], seeds: () => Seed[] = () => [], plants: () => Plant[] = () => [], crystals: () => Crystal[] = () => [], fireflies: () => Firefly[] = () => []) {
    if (this.isRendering) return;
    this.isRendering = true;
    
    const animate = () => {
      if (!this.isRendering) return;
      this.drawFrame(strokes(), seeds(), plants(), crystals(), fireflies());
      this.updateEffects();
      this.animFrame = requestAnimationFrame(animate);
    };
    
    animate();
  }

  stopAnimation() {
    this.isRendering = false;
    if (this.animFrame) {
      cancelAnimationFrame(this.animFrame);
      this.animFrame = null;
    }
  }

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.initBackgroundParticles();
  }

  private clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  private drawBackground() {
    const gradient = this.ctx.createLinearGradient(0, 0, this.width, this.height);
    gradient.addColorStop(0, '#0a0a1a');
    gradient.addColorStop(0.5, '#0d0a20');
    gradient.addColorStop(1, '#1a0a2a');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawStrokes(strokes: Stroke[]) {
    for (const stroke of strokes) {
      if (stroke.points.length < 2) continue;
      
      this.ctx.save();
      
      // Glow effect
      this.ctx.shadowColor = stroke.color;
      this.ctx.shadowBlur = 10 + stroke.brushSize * 0.5;
      
      // Draw the stroke path
      this.ctx.beginPath();
      this.ctx.strokeStyle = stroke.color;
      this.ctx.lineWidth = stroke.brushSize;
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
      
      // Smooth the stroke using quadratic curves
      this.ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      
      for (let i = 1; i < stroke.points.length - 1; i++) {
        const xc = (stroke.points[i].x + stroke.points[i + 1].x) / 2;
        const yc = (stroke.points[i].y + stroke.points[i + 1].y) / 2;
        this.ctx.quadraticCurveTo(stroke.points[i].x, stroke.points[i].y, xc, yc);
      }
      
      // Last point
      const last = stroke.points[stroke.points.length - 1];
      this.ctx.lineTo(last.x, last.y);
      
      this.ctx.stroke();
      this.ctx.restore();
    }
  }

  private drawRipples() {
    const now = performance.now();
    
    this.ripples = this.ripples.filter(ripple => {
      const elapsed = now - ripple.startTime;
      const duration = 600; // ms
      const progress = Math.min(1, elapsed / duration);
      
      if (progress >= 1) return false;
      
      const currentRadius = ripple.maxRadius * progress;
      const opacity = ripple.opacity * (1 - progress);
      
      this.ctx.beginPath();
      this.ctx.arc(ripple.x, ripple.y, currentRadius, 0, Math.PI * 2);
      this.ctx.strokeStyle = this.hexToRgba(ripple.color, opacity);
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
      
      // Inner circle
      this.ctx.beginPath();
      this.ctx.arc(ripple.x, ripple.y, currentRadius * 0.5, 0, Math.PI * 2);
      this.ctx.strokeStyle = this.hexToRgba(ripple.color, opacity * 0.5);
      this.ctx.lineWidth = 1;
      this.ctx.stroke();
      
      return true;
    });
  }

  private drawStrokeParticles() {
    this.particles = this.particles.filter(p => {
      p.life++;
      if (p.life >= p.maxLife) return false;
      
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.98;
      p.vy *= 0.98;
      p.opacity = 0.8 * (1 - p.life / p.maxLife);
      
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = this.hexToRgba(p.color, p.opacity);
      this.ctx.fill();
      
      return true;
    });
  }

  private initBackgroundParticles() {
    this.bgParticles = [];
    const count = Math.floor((this.width * this.height) / 10000);
    for (let i = 0; i < count; i++) {
      this.bgParticles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: 0.5 + Math.random() * 1.5,
        color: this.currentColor,
        opacity: 0.1 + Math.random() * 0.2,
        life: 0,
        maxLife: Infinity,
      });
    }
  }

  private drawBackgroundParticles() {
    const ampBoost = 1 + this.audioAmplitude * 3;
    
    for (const p of this.bgParticles) {
      p.x += p.vx * ampBoost;
      p.y += p.vy * ampBoost;
      
      // Wrap around
      if (p.x < 0) p.x = this.width;
      if (p.x > this.width) p.x = 0;
      if (p.y < 0) p.y = this.height;
      if (p.y > this.height) p.y = 0;
      
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size * ampBoost, 0, Math.PI * 2);
      this.ctx.fillStyle = this.hexToRgba(p.color, p.opacity * ampBoost);
      this.ctx.fill();
    }
  }

  private updateEffects() {
    // Update background particle colors to match current color
    for (const p of this.bgParticles) {
      p.color = this.currentColor;
    }
  }

  private hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
}
