let context;
let master;
let tickTimer;
let enabled = false;

function ensureAudio() {
  if (typeof window === "undefined" || !enabled) return null;
  context ??= new AudioContext();
  if (!master) {
    master = context.createGain();
    master.gain.value = 0.16;
    master.connect(context.destination);
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function strike(frequency, duration, volume, type = "sine") {
  const ctx = ensureAudio();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
  oscillator.connect(gain).connect(master);
  oscillator.start();
  oscillator.stop(ctx.currentTime + duration);
}

export function startClockAudio() {
  if (tickTimer) return;
  enabled = true;
  ensureAudio();
  let alternate = false;
  tickTimer = window.setInterval(() => {
    strike(alternate ? 920 : 690, 0.045, 0.1, "square");
    alternate = !alternate;
  }, 1000);
}

export function stopClockAudio() {
  window.clearInterval(tickTimer);
  tickTimer = null;
  enabled = false;
}

export function bell() {
  strike(82, 2.8, 0.5);
  window.setTimeout(() => strike(164, 2.1, 0.16), 80);
}

export function mechanismHit() {
  strike(140, 0.16, 0.18, "triangle");
}
