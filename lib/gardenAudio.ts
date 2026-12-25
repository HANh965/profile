/**
 * Pure Web Audio API procedural botanical soundscape (0 external .mp3 files).
 * Remains completely uninitialized until the user explicitly enables sound.
 */

// Gentle C-major pentatonic frequencies (Hz)
const PENTATONIC_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

class GardenAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private enabled = false;
  private lastHoverAt = 0;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public async setEnabled(next: boolean): Promise<boolean> {
    this.enabled = next;
    if (!next) {
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
      }
      return false;
    }

    if (typeof window === "undefined") return false;
    if (!this.ctx) {
      this.initGraph();
    }
    if (!this.ctx || !this.masterGain) return false;

    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(1.0, now, 0.18);
    this.playChime(2, 0.035);
    return true;
  }

  private initGraph() {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    // 3-second seamless pink-noise buffer for organic meadow breeze
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const sample = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
      // Smooth crossfade envelope at buffer boundaries so loop has zero click
      const edge = Math.min(i, length - 1 - i) / (sampleRate * 0.15);
      data[i] = sample * Math.min(1, edge);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 340;
    filter.Q.value = 1.6;

    const windGain = ctx.createGain();
    windGain.gain.value = 0.024;

    noise.connect(filter);
    filter.connect(windGain);
    windGain.connect(master);
    noise.start();

    this.ctx = ctx;
    this.masterGain = master;
    this.windFilter = filter;
    this.windGain = windGain;
  }

  public modulateWind(gust: number, walkSpeed: number) {
    if (!this.enabled || !this.ctx || !this.windFilter || !this.windGain) return;
    if (this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const energy = Math.min(1, gust * 0.75 + walkSpeed * 0.45);
    this.windFilter.frequency.setTargetAtTime(320 + energy * 340, now, 0.12);
    this.windGain.gain.setTargetAtTime(0.02 + energy * 0.032, now, 0.12);
  }

  public playHover(seedIndex = 0) {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 110) return;
    this.lastHoverAt = nowMs;
    this.playChime(seedIndex % PENTATONIC_HZ.length, 0.022);
  }

  public playBloom(seedIndex = 0) {
    if (!this.enabled) return;
    const base = seedIndex % (PENTATONIC_HZ.length - 2);
    this.playChime(base, 0.032);
    window.setTimeout(() => {
      if (this.enabled) this.playChime(base + 2, 0.026);
    }, 85);
  }

  private playChime(noteIdx: number, peakGain: number) {
    if (!this.ctx || !this.masterGain || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(
      PENTATONIC_HZ[noteIdx % PENTATONIC_HZ.length],
      now
    );

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  public handleVisibilityChange() {
    if (!this.ctx) return;
    if (document.hidden && this.ctx.state === "running") {
      void this.ctx.suspend();
    } else if (!document.hidden && this.enabled && this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
  }

  public dispose() {
    this.enabled = false;
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.windGain = null;
      this.windFilter = null;
    }
  }
}

export const gardenAudio = new GardenAudioEngine();
