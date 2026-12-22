"use client";

/** Procedural station ambience — no external audio files. */
export class StationAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.nodes = [];
    this.chapter = "boot";
    this.enabled = false;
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
    this.master.gain.value = 0.22;
    this.master.connect(this.ctx.destination);
    this.enabled = true;
    this.#hum();
    this.#fans();
  }

  #hum() {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "sine";
    o.frequency.value = 52;
    g.gain.value = 0.08;
    o.connect(g);
    g.connect(this.master);
    o.start();
    this.nodes.push(o, g);
  }

  #fans() {
    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.15;
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 280;
    filter.Q.value = 0.7;
    const g = this.ctx.createGain();
    g.gain.value = 0.04;
    noise.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    noise.start();
    this.nodes.push(noise, filter, g);
    this.fanGain = g;
  }

  radioBurst(textPauses = [0.9, 1.6]) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const burst = (t, dur = 0.35) => {
      const bufferSize = Math.floor(this.ctx.sampleRate * dur);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const env = Math.sin((i / bufferSize) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.55;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const g = this.ctx.createGain();
      g.gain.value = 0.35;
      const f = this.ctx.createBiquadFilter();
      f.type = "highpass";
      f.frequency.value = 900;
      src.connect(f);
      f.connect(g);
      g.connect(this.master);
      src.start(now + t);
    };
    burst(0, 0.5);
    textPauses.forEach((p) => burst(p, 0.28));
  }

  beep() {
    if (!this.enabled || !this.ctx) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "triangle";
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.08, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);
    o.connect(g);
    g.connect(this.master);
    o.start();
    o.stop(this.ctx.currentTime + 0.2);
  }

  door() {
    if (!this.enabled || !this.ctx) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(90, this.ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.7);
    g.gain.setValueAtTime(0.06, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.75);
    o.connect(g);
    g.connect(this.master);
    o.start();
    o.stop(this.ctx.currentTime + 0.8);
  }

  setChapter(chapter) {
    this.chapter = chapter;
    if (!this.fanGain || !this.master) return;
    const silent = ["space", "flight", "asteroids", "nebula", "signal", "planet", "ending"].includes(
      chapter
    );
    const engine = chapter === "engine";
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.linearRampToValueAtTime(silent ? 0.04 : engine ? 0.32 : 0.22, now + 1.2);
    this.fanGain.gain.linearRampToValueAtTime(silent ? 0.005 : 0.04, now + 1);
  }

  dispose() {
    try {
      this.ctx?.close();
    } catch {
      /* ignore */
    }
    this.ctx = null;
    this.master = null;
    this.fanGain = null;
    this.nodes = [];
    this.enabled = false;
  }
}

export const stationAudio = new StationAudio();
