"use client";

/** Procedural train soundscape — no external files. */
export class TrainAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.railGain = null;
    this.windGain = null;
    this.engineOsc = null;
    this.enabled = false;
    this.nodes = [];
  }

  async unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") await this.ctx.resume();
      this.enabled = true;
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.2;
    this.master.connect(this.ctx.destination);
    this.enabled = true;
    this.#rails();
    this.#engine();
    this.#wind();
  }

  #noiseBuffer(seconds = 2) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  #rails() {
    const src = this.ctx.createBufferSource();
    src.buffer = this.#noiseBuffer(1.5);
    src.loop = true;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 140;
    bp.Q.value = 1.2;
    const g = this.ctx.createGain();
    g.gain.value = 0.03;
    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start();
    this.railGain = g;
    this.nodes.push(src, bp, g);
  }

  #engine() {
    const o = this.ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = 48;
    const g = this.ctx.createGain();
    g.gain.value = 0.05;
    o.connect(g);
    g.connect(this.master);
    o.start();
    this.engineOsc = o;
    this.nodes.push(o, g);
  }

  #wind() {
    const src = this.ctx.createBufferSource();
    src.buffer = this.#noiseBuffer(2);
    src.loop = true;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 600;
    const g = this.ctx.createGain();
    g.gain.value = 0.01;
    src.connect(hp);
    hp.connect(g);
    g.connect(this.master);
    src.start();
    this.windGain = g;
    this.nodes.push(src, hp, g);
  }

  setMotion(speed = 0, biome = "mountains") {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const space = biome === "space";
    const rail = space ? 0.002 : 0.02 + speed * 0.12;
    const wind = space ? 0.001 : 0.008 + speed * 0.08;
    const eng = space ? 0.01 : 0.04 + speed * 0.06;
    this.railGain?.gain.setTargetAtTime(rail, now, 0.4);
    this.windGain?.gain.setTargetAtTime(wind, now, 0.5);
    if (this.engineOsc) {
      this.engineOsc.frequency.setTargetAtTime(42 + speed * 40, now, 0.5);
    }
    this.master?.gain.setTargetAtTime(space ? 0.06 : 0.2, now, 0.8);
  }

  horn() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(180, now);
    o.frequency.linearRampToValueAtTime(140, now + 1.4);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.12, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    const f = this.ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 500;
    o.connect(f);
    f.connect(g);
    g.connect(this.master);
    o.start(now);
    o.stop(now + 1.7);
  }

  door() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(220, now);
    o.frequency.exponentialRampToValueAtTime(60, now + 0.5);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    o.connect(g);
    g.connect(this.master);
    o.start(now);
    o.stop(now + 0.6);
  }

  rainBurst() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.#noiseBuffer(0.4);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1200;
    src.connect(hp);
    hp.connect(g);
    g.connect(this.master);
    src.start(now);
  }

  setMuted(muted) {
    if (!this.ctx || !this.master) return;
    this.enabled = !muted;
    // setMotion() ramps the master gain back up on the next frame once unmuted.
    if (muted) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(0, now, 0.05);
    }
  }

  dispose() {
    try {
      this.ctx?.close();
    } catch {
      /* ignore */
    }
    this.ctx = null;
    this.enabled = false;
  }
}

export const trainAudio = new TrainAudio();
