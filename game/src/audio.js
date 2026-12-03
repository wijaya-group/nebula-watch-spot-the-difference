// Tiny WebAudio sounds for NEBULA WATCH. No audio files are shipped: every
// sound is a short oscillator blip made at run time, so the game stays a
// handful of static files with no network request.

let ctx = null;
let muted = false;

function audioCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function blip(freq, dur, type, gain, when = 0) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function soundFound() {
  blip(660, 0.16, 'sine', 0.16);
  blip(990, 0.22, 'sine', 0.14, 0.07);
}

export function soundWrong() {
  blip(150, 0.2, 'sawtooth', 0.08);
}

export function soundHint() {
  blip(520, 0.12, 'triangle', 0.12);
  blip(780, 0.14, 'triangle', 0.1, 0.06);
}

export function soundLevel() {
  [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.2, 'sine', 0.14, i * 0.09));
}

export function soundWin() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => blip(f, 0.28, 'sine', 0.14, i * 0.11));
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
