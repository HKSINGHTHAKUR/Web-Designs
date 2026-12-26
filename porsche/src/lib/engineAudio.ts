"use client";

import { MODE_PRESETS, type DriveMode } from "@/data/modes";

/**
 * A small, optional synthesized flat-six. No audio files are loaded.
 * Audio is only created after an explicit user gesture (the AUDIO switch).
 */
class EngineAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private engineGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private oscA: OscillatorNode | null = null;
  private oscB: OscillatorNode | null = null;
  private oscC: OscillatorNode | null = null;
  private noiseGain: GainNode | null = null;
  private enabled = false;
  private trackActive = false;
  private baseHz = 70;
  private blipTimer: number | null = null;

  private build() {
    if (this.ctx) return;
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0.0001;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.knee.value = 16;
    comp.ratio.value = 5;
    comp.attack.value = 0.01;
    comp.release.value = 0.2;
    master.connect(comp);
    comp.connect(ctx.destination);
    this.master = master;

    const engineGain = ctx.createGain();
    engineGain.gain.value = 0.0001;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 240;
    filter.Q.value = 1.4;
    filter.connect(engineGain);
    engineGain.connect(master);
    this.engineGain = engineGain;
    this.filter = filter;

    const mk = (type: OscillatorType, gain: number) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = this.baseHz;
      const g = ctx.createGain();
      g.gain.value = gain;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return osc;
    };
    this.oscA = mk("sawtooth", 0.24);
    this.oscB = mk("square", 0.11);
    this.oscC = mk("triangle", 0.2);

    // intake / mechanical noise
    const len = Math.floor(ctx.sampleRate * 2);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.06 * white) / 1.06;
      data[i] = last * 3.2;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const nf = ctx.createBiquadFilter();
    nf.type = "bandpass";
    nf.frequency.value = 160;
    nf.Q.value = 0.8;
    const ng = ctx.createGain();
    ng.gain.value = 0.08;
    noise.connect(nf);
    nf.connect(ng);
    ng.connect(filter);
    noise.start();
    this.noiseGain = ng;
  }

  private setFreq(hz: number, cutoff = 260) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const f = Math.max(24, Math.min(260, hz));
    this.baseHz = f;
    this.oscA?.frequency.setTargetAtTime(f * 0.5, now, 0.04); // firing frequency (half-order)
    this.oscB?.frequency.setTargetAtTime(f * 0.25, now, 0.04);
    this.oscC?.frequency.setTargetAtTime(f * 1.0, now, 0.04);
    this.filter?.frequency.setTargetAtTime(cutoff, now, 0.08);
  }

  async enable() {
    this.build();
    if (!this.ctx || !this.master) return false;
    try {
      if (this.ctx.state === "suspended") await this.ctx.resume();
    } catch {
      return false;
    }
    this.enabled = true;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setTargetAtTime(0.9, this.ctx.currentTime, 0.06);
    return true;
  }

  disable() {
    this.enabled = false;
    this.trackActive = false;
    if (this.blipTimer) window.clearTimeout(this.blipTimer);
    if (!this.ctx || !this.engineGain) return;
    this.engineGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.15);
  }

  setTrack(active: boolean) {
    this.trackActive = active;
    if (!active && this.ctx && this.engineGain) {
      this.engineGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.18);
    }
  }

  /** Rev response driven by the track scene. */
  setRpm(rpm: number, load = 0.5) {
    if (!this.enabled || !this.trackActive || !this.ctx || !this.engineGain) return;
    const r = Math.max(0, Math.min(9000, rpm));
    this.setFreq(34 + (r / 9000) * 150, 200 + (r / 9000) * (900 + load * 900));
    const target = 0.012 + (r / 9000) * 0.06 + load * 0.016;
    this.engineGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.07);
  }

  /** A short throttle blip when a driving mode is selected. */
  blip(mode: DriveMode) {
    if (!this.enabled || !this.ctx || !this.master || !this.engineGain) return;
    const preset = MODE_PRESETS[mode];
    const now = this.ctx.currentTime;
    this.setFreq(preset.soundHz * 2.15, 760);
    this.engineGain.gain.cancelScheduledValues(now);
    this.engineGain.gain.setTargetAtTime(0.065, now, 0.03);
    if (!this.trackActive) {
      this.engineGain.gain.setTargetAtTime(0.03, now + 0.18, 0.1);
      this.engineGain.gain.setTargetAtTime(0.0001, now + 0.55, 0.16);
      if (this.blipTimer) window.clearTimeout(this.blipTimer);
      this.blipTimer = window.setTimeout(() => {
        if (!this.trackActive) this.setFreq(preset.soundHz, 240);
      }, 650);
    }
  }
}

export const engineAudio = new EngineAudio();
