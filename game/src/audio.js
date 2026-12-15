// Twin Harbor — tiny WebAudio chimes, synthesized live. No audio files,
// no network. Everything is mutable with the M key or the speaker button.

(() => {
let ctx = null;
let muted = false;
let unlocked = false;

// Browsers only allow audio after a user gesture; stay silent (and warning-
// free) until the first pointer press or key, which precedes any game sound.
for (const ev of ['pointerdown', 'keydown']) {
  window.addEventListener(ev, () => { unlocked = true; ensureContext(); }, { once: true });
}

function setMuted(value) {
  muted = value;
  return muted;
}

function isMuted() {
  return muted;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  if (!unlocked || muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function playFound(combo = 0) {
  const base = 660 * Math.pow(1.059, Math.min(combo, 6));
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.16);
  tone(base * 2, 0.14, 0.34, 'triangle', 0.1);
}

function playMiss() {
  tone(196, 0, 0.22, 'triangle', 0.14);
  tone(147, 0.09, 0.3, 'triangle', 0.12);
}

function playHint() {
  tone(880, 0, 0.16, 'sine', 0.1);
  tone(1175, 0.1, 0.24, 'sine', 0.1);
}

function playClick() {
  tone(520, 0, 0.08, 'triangle', 0.08);
}

function playLevelClear() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.42, 'sine', 0.16));
}

function playWin() {
  [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.55, 'sine', 0.17));
  tone(262, 0, 1.1, 'triangle', 0.08);
}

function playGameOver() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.4, 'triangle', 0.13));
}

window.TwinHarborAudio = { setMuted, isMuted, playFound, playMiss, playHint, playClick, playLevelClear, playWin, playGameOver };
})();
