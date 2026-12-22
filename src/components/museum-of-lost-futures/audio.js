"use client";

/** Procedural museum soundscape via Web Audio — no asset downloads. */

let ctx = null;
let master = null;
let tickInterval = null;
let ambienceNodes = [];

function ensure() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function noiseBuffer(seconds = 2) {
  const c = ensure();
  if (!c) return null;
  const len = c.sampleRate * seconds;
  const buffer = c.createBuffer(1, len, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.35;
  return buffer;
}

export function playTick(volume = 0.35) {
  const c = ensure();
  if (!c || !master) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  const filter = c.createBiquadFilter();
  osc.type = "square";
  osc.frequency.value = 880;
  filter.type = "bandpass";
  filter.frequency.value = 1200;
  filter.Q.value = 8;
  gain.gain.setValueAtTime(0.0001, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(volume * 0.08, c.currentTime + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.06);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  osc.start();
  osc.stop(c.currentTime + 0.08);
}

export function startTicking(getVolume = () => 0.35) {
  stopTicking();
  ensure();
  tickInterval = setInterval(() => playTick(getVolume()), 900);
}

export function stopTicking() {
  if (tickInterval) {
    clearInterval(tickInterval);
    tickInterval = null;
  }
}

export function startAmbience() {
  const c = ensure();
  if (!c || !master) return;
  stopAmbience();

  const buffer = noiseBuffer(3);
  if (!buffer) return;

  const src = c.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const gain = c.createGain();
  gain.gain.value = 0.04;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
  ambienceNodes.push({ src, gain, filter });

  const hum = c.createOscillator();
  hum.type = "sine";
  hum.frequency.value = 55;
  const humGain = c.createGain();
  humGain.gain.value = 0.012;
  hum.connect(humGain);
  humGain.connect(master);
  hum.start();
  ambienceNodes.push({ src: hum, gain: humGain });
}

export function stopAmbience() {
  for (const n of ambienceNodes) {
    try {
      n.src.stop?.();
    } catch {
      /* already stopped */
    }
    try {
      n.src.disconnect?.();
      n.gain?.disconnect?.();
      n.filter?.disconnect?.();
    } catch {
      /* noop */
    }
  }
  ambienceNodes = [];
}

export function playMechanGearBurst() {
  const c = ensure();
  if (!c || !master) return;
  for (let i = 0; i < 5; i++) {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sawtooth";
    osc.frequency.value = 120 + i * 40 + Math.random() * 30;
    const t = c.currentTime + i * 0.04;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.03, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + 0.16);
  }
}

export function playSteam() {
  const c = ensure();
  if (!c || !master) return;
  const buffer = noiseBuffer(0.4);
  if (!buffer) return;
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 800;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.05, c.currentTime + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.4);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
}

export function playThunder() {
  const c = ensure();
  if (!c || !master) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(80, c.currentTime);
  osc.frequency.exponentialRampToValueAtTime(30, c.currentTime + 0.6);
  gain.gain.setValueAtTime(0.08, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.8);
  osc.connect(gain);
  gain.connect(master);
  osc.start();
  osc.stop(c.currentTime + 0.85);
}

export function playPrint() {
  const c = ensure();
  if (!c || !master) return;
  for (let i = 0; i < 8; i++) {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "square";
    osc.frequency.value = 400 + Math.random() * 200;
    const t = c.currentTime + i * 0.05;
    gain.gain.setValueAtTime(0.02, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + 0.05);
  }
}

export function playDeepBoom() {
  const c = ensure();
  if (!c || !master) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(40, c.currentTime);
  osc.frequency.exponentialRampToValueAtTime(18, c.currentTime + 1.5);
  gain.gain.setValueAtTime(0.15, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.8);
  osc.connect(gain);
  gain.connect(master);
  osc.start();
  osc.stop(c.currentTime + 1.9);
}

export function muteAll() {
  stopTicking();
  stopAmbience();
  if (master) master.gain.value = 0;
}

export function setMasterVolume(v) {
  ensure();
  if (master) master.gain.value = v;
}
