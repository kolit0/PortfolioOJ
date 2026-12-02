import { useSyncExternalStore } from 'react';
import type { SoundController, SoundEffect } from '../types/os';

type Listener = () => void;

interface WindNodes {
  source: AudioBufferSourceNode;
  lowpass: BiquadFilterNode;
  rustleFilter: BiquadFilterNode;
  rustleGain: GainNode;
  windGain: GainNode;
}

class ProceduralSoundEngine implements SoundController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private windNodes: WindNodes | null = null;
  private windDesiredActive = false;
  private _muted = false;
  private listeners = new Set<Listener>();

  get muted(): boolean {
    return this._muted;
  }

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): boolean => this._muted;

  private notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this._muted ? 0 : 1;
        this.masterGain.connect(this.ctx.destination);
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Ignore autoplay policy rejection until next user gesture
      });
    }

    return this.ctx;
  }

  private getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }

    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Paul Kellet's refined pink-noise filter for warm natural breeze
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const sample = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      data[i] = sample * 0.06;
    }

    this.noiseBuffer = buffer;
    return buffer;
  }

  setMuted = (muted: boolean): void => {
    if (this._muted === muted) return;
    this._muted = muted;

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, now, 0.02);
    }

    if (!muted && this.windDesiredActive && !this.windNodes) {
      this.startAmbientWind();
    }

    this.notify();
  };

  play = (effect: SoundEffect): void => {
    if (this._muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    switch (effect) {
      case 'biosBeep':
        this.playBiosBeep(ctx, this.masterGain);
        break;
      case 'biosTick':
        this.playBiosTick(ctx, this.masterGain);
        break;
      case 'bootChime':
        this.playBootChime(ctx, this.masterGain);
        break;
      case 'iconClick':
        this.playToneSweep(ctx, this.masterGain, 1080, 540, 0.024, 0.055, 'triangle');
        break;
      case 'loaderTick':
        this.playToneSweep(ctx, this.masterGain, 760, 620, 0.018, 0.032, 'sine');
        break;
      case 'windowOpen':
        this.playTwoNoteChime(ctx, this.masterGain, 523.25, 783.99, 0.06, 0.055);
        break;
      case 'windowClose':
        this.playTwoNoteChime(ctx, this.masterGain, 392.0, 261.63, 0.055, 0.05);
        break;
      case 'windowMinimize':
        this.playToneSweep(ctx, this.masterGain, 560, 230, 0.09, 0.045, 'sine');
        break;
      case 'tabSwitch':
        this.playToneSweep(ctx, this.masterGain, 920, 690, 0.02, 0.04, 'triangle');
        break;
      case 'success':
        this.playSuccessSparkle(ctx, this.masterGain);
        break;
    }
  };

  private playBiosBeep(ctx: AudioContext, dest: AudioNode): void {
    const now = ctx.currentTime;
    const duration = 0.095;

    const sq = ctx.createOscillator();
    const tri = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    sq.type = 'square';
    sq.frequency.setValueAtTime(880, now);

    tri.type = 'triangle';
    tri.frequency.setValueAtTime(880, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.004);
    gain.gain.setValueAtTime(0.11, now + duration - 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    sq.connect(filter);
    tri.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    sq.start(now);
    tri.start(now);
    sq.stop(now + duration + 0.01);
    tri.stop(now + duration + 0.01);
  }

  private playBiosTick(ctx: AudioContext, dest: AudioNode): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.014);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);

    osc.connect(gain);
    gain.connect(dest);

    osc.start(now);
    osc.stop(now + 0.02);
  }

  private playBootChime(ctx: AudioContext, dest: AudioNode): void {
    const now = ctx.currentTime;
    // Warm Fmaj9 -> Cmaj9-inspired 4-note lush pad swell
    const notes = [174.61, 261.63, 329.63, 392.0, 440.0];

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(2600, now + 0.55);
    filter.frequency.exponentialRampToValueAtTime(1200, now + 1.85);

    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.0001, now);
    padGain.gain.linearRampToValueAtTime(0.16, now + 0.32);
    padGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.05);

    filter.connect(padGain);
    padGain.connect(dest);

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.065;
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const voiceGain = ctx.createGain();

      oscA.type = 'sine';
      oscA.frequency.setValueAtTime(freq, start);

      oscB.type = 'triangle';
      oscB.frequency.setValueAtTime(freq * 1.003, start);

      voiceGain.gain.setValueAtTime(0.0001, start);
      voiceGain.gain.linearRampToValueAtTime(0.22 / notes.length, start + 0.14);
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);

      oscA.connect(voiceGain);
      oscB.connect(voiceGain);
      voiceGain.connect(filter);

      oscA.start(start);
      oscB.start(start);
      oscA.stop(now + 2.1);
      oscB.stop(now + 2.1);
    });
  }

  private playToneSweep(
    ctx: AudioContext,
    dest: AudioNode,
    startFreq: number,
    endFreq: number,
    duration: number,
    peakGain: number,
    type: OscillatorType
  ): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(dest);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  private playTwoNoteChime(
    ctx: AudioContext,
    dest: AudioNode,
    freqA: number,
    freqB: number,
    stepDelay: number,
    peakGain: number
  ): void {
    const now = ctx.currentTime;
    [freqA, freqB].forEach((freq, i) => {
      const start = now + i * stepDelay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peakGain, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);

      osc.connect(gain);
      gain.connect(dest);

      osc.start(start);
      osc.stop(start + 0.12);
    });
  }

  private playSuccessSparkle(ctx: AudioContext, dest: AudioNode): void {
    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5];

    chord.forEach((freq, idx) => {
      const start = now + idx * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.045, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);

      osc.connect(gain);
      gain.connect(dest);

      osc.start(start);
      osc.stop(start + 0.24);
    });
  }

  startAmbientWind = (): void => {
    this.windDesiredActive = true;
    if (this.windNodes) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = this.getPinkNoiseBuffer(ctx);
    source.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(240, now);
    lowpass.Q.setValueAtTime(0.7, now);

    const rustleFilter = ctx.createBiquadFilter();
    rustleFilter.type = 'bandpass';
    rustleFilter.frequency.setValueAtTime(1750, now);
    rustleFilter.Q.setValueAtTime(1.6, now);

    const rustleGain = ctx.createGain();
    rustleGain.gain.setValueAtTime(0.008, now);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.0001, now);
    windGain.gain.setTargetAtTime(0.055, now, 0.8);

    source.connect(lowpass);
    lowpass.connect(windGain);

    source.connect(rustleFilter);
    rustleFilter.connect(rustleGain);
    rustleGain.connect(windGain);

    windGain.connect(this.masterGain);

    source.start(now);
    this.windNodes = { source, lowpass, rustleFilter, rustleGain, windGain };
  };

  updateWindIntensity = (gustLevel: number, mouseSpeed: number): void => {
    if (this._muted || !this.ctx || !this.windNodes) return;

    const now = this.ctx.currentTime;
    const clampedGust = Math.max(0, Math.min(2.5, gustLevel));
    const clampedMouse = Math.max(0, Math.min(1.5, mouseSpeed));

    const targetCutoff = 220 + clampedGust * 260 + clampedMouse * 320;
    const targetWindGain = 0.04 + clampedGust * 0.032 + clampedMouse * 0.025;
    const targetRustleGain = 0.006 + clampedGust * 0.012 + clampedMouse * 0.028;

    this.windNodes.lowpass.frequency.setTargetAtTime(targetCutoff, now, 0.18);
    this.windNodes.windGain.gain.setTargetAtTime(
      Math.min(0.16, targetWindGain),
      now,
      0.18
    );
    this.windNodes.rustleGain.gain.setTargetAtTime(
      Math.min(0.06, targetRustleGain),
      now,
      0.12
    );
  };

  stopAmbientWind = (): void => {
    this.windDesiredActive = false;
    if (!this.ctx || !this.windNodes) return;

    const nodes = this.windNodes;
    this.windNodes = null;
    const now = this.ctx.currentTime;

    nodes.windGain.gain.cancelScheduledValues(now);
    nodes.windGain.gain.setTargetAtTime(0.0001, now, 0.15);

    window.setTimeout(() => {
      try {
        nodes.source.stop();
        nodes.source.disconnect();
        nodes.lowpass.disconnect();
        nodes.rustleFilter.disconnect();
        nodes.rustleGain.disconnect();
        nodes.windGain.disconnect();
      } catch {
        // Already stopped
      }
    }, 650);
  };
}

export const soundEngine = new ProceduralSoundEngine();

export function useSoundEngine() {
  const muted = useSyncExternalStore(
    soundEngine.subscribe,
    soundEngine.getSnapshot,
    soundEngine.getSnapshot
  );

  return {
    muted,
    setMuted: soundEngine.setMuted,
    play: soundEngine.play,
    startAmbientWind: soundEngine.startAmbientWind,
    updateWindIntensity: soundEngine.updateWindIntensity,
    stopAmbientWind: soundEngine.stopAmbientWind,
  };
}
