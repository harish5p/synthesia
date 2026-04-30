import type { NoteEvent } from '../canvas/types'

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let analyserNode: AnalyserNode | null = null;
let reverbNode: ConvolverNode | null = null;
let delayNode: DelayNode | null = null;
let isMuted = false;

export function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
    
    // Master gain
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.3;
    
    // Analyser for visualizer
    analyserNode = audioCtx.createAnalyser();
    analyserNode.fftSize = 256;
    
    // Delay effect
    delayNode = audioCtx.createDelay(1);
    delayNode.delayTime.value = 0.3;
    const delayFeedback = audioCtx.createGain();
    delayFeedback.gain.value = 0.2;
    const delayDry = audioCtx.createGain();
    delayDry.gain.value = 0.7;
    
    // Reverb (generated impulse response)
    reverbNode = audioCtx.createConvolver();
    reverbNode.buffer = createReverbImpulse(audioCtx, 2, 2);
    const reverbGain = audioCtx.createGain();
    reverbGain.gain.value = 0.15;
    
    // Signal chain:
    // source -> masterGain -> delayNode -> delayFeedback (loop) -> reverbNode -> reverbGain -> analyserNode -> destination
    //                        -> delayDry ---------------------------------> analyserNode -> destination
    
    masterGain.connect(delayNode);
    delayNode.connect(delayFeedback);
    delayFeedback.connect(delayNode); // feedback loop
    delayNode.connect(reverbNode);
    reverbNode.connect(reverbGain);
    reverbGain.connect(analyserNode);
    masterGain.connect(delayDry);
    delayDry.connect(analyserNode);
    analyserNode.connect(audioCtx.destination);
  }
  
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  
  return audioCtx;
}

function createReverbImpulse(ctx: AudioContext, duration: number, decay: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * duration;
  const buffer = ctx.createBuffer(2, length, sampleRate);
  
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  
  return buffer;
}

export function getAnalyserNode(): AnalyserNode | null {
  return analyserNode;
}

export function getMasterGain(): GainNode | null {
  return masterGain;
}

export function setMasterVolume(vol: number) {
  if (masterGain) {
    masterGain.gain.value = Math.max(0, Math.min(1, vol));
  }
}

export function toggleMute(): boolean {
  isMuted = !isMuted;
  if (masterGain) {
    masterGain.gain.value = isMuted ? 0 : 0.3;
  }
  return isMuted;
}

export function isMutedState(): boolean {
  return isMuted;
}

/**
 * Play a single note event using Web Audio oscillators
 */
export function playNote(note: NoteEvent) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const startTime = now + note.delay;
  
  // Create oscillator
  const osc = ctx.createOscillator();
  osc.type = note.waveform;
  osc.frequency.value = note.frequency;
  
  // Per-note gain envelope (attack-sustain-release)
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(note.velocity * 0.4, startTime + 0.02); // fast attack
  gain.gain.exponentialRampToValueAtTime(note.velocity * 0.2, startTime + note.duration * 0.3); // sustain
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + note.duration); // release
  
  // Stereo panner
  const panner = ctx.createStereoPanner();
  panner.pan.value = note.pan;
  
  // Connect: osc -> gain -> panner -> masterGain
  osc.connect(gain);
  gain.connect(panner);
  panner.connect(masterGain!);
  
  // Schedule
  osc.start(startTime);
  osc.stop(startTime + note.duration + 0.01);
}

/**
 * Play a sound effect from an AudioBuffer (from ElevenLabs)
 */
export function playSFX(buffer: AudioBuffer, volume = 0.5) {
  const ctx = getAudioContext();
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  
  const gain = ctx.createGain();
  gain.gain.value = volume;
  
  source.connect(gain);
  gain.connect(masterGain!);
  source.start();
}

/**
 * Create a looping music source from an AudioBuffer
 * Returns { source, gain } for crossfading control
 */
export function playMusicLoop(buffer: AudioBuffer): { source: AudioBufferSourceNode; gain: GainNode } {
  const ctx = getAudioContext();
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  
  const gain = ctx.createGain();
  gain.gain.value = 0;
  
  source.connect(gain);
  gain.connect(masterGain!);
  source.start();
  
  return { source, gain };
}

/**
 * Crossfade between two music sources
 */
export function crossfadeMusic(
  oldSource: { source: AudioBufferSourceNode; gain: GainNode } | null,
  newSource: { source: AudioBufferSourceNode; gain: GainNode },
  duration = 3
) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  
  // Fade in new
  newSource.gain.gain.setValueAtTime(0, now);
  newSource.gain.gain.linearRampToValueAtTime(0.25, now + duration);
  
  // Fade out old
  if (oldSource) {
    oldSource.gain.gain.setValueAtTime(0.25, now);
    oldSource.gain.gain.linearRampToValueAtTime(0, now + duration);
    oldSource.source.stop(now + duration + 0.1);
  }
}
