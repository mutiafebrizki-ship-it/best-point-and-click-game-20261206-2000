// Tiny WebAudio sound effects, made from oscillators only — no audio files, no network.
// Everything is guarded: if the browser has no AudioContext (or the player never interacts),
// the game stays silent and nothing throws.

let context = null;
let muted = false;

function ensureContext() {
  if (context) return context;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  } catch {
    return null;
  }
  return context;
}

/** Call from the first user gesture so the browser allows sound afterwards. */
export function unlockSound() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

/** One short note: frequency in Hz, when to start, how long, what wave, how loud. */
function note(freq, delay, duration, type, volume) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t0 = ctx.currentTime + delay;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  } catch {
    // Sound is decoration; a failure here must never break the game.
  }
}

export function playClick() {
  note(660, 0, 0.07, 'triangle', 0.08);
}

export function playPickUp() {
  note(523, 0, 0.09, 'sine', 0.1);
  note(784, 0.07, 0.12, 'sine', 0.1);
}

export function playUnlock() {
  note(392, 0, 0.1, 'triangle', 0.12);
  note(523, 0.09, 0.1, 'triangle', 0.12);
  note(659, 0.18, 0.16, 'triangle', 0.12);
}

export function playMusicBox() {
  // A music-box lullaby: high sine plucks, two bars.
  const melody = [880, 1046, 1318, 1046, 1174, 1318, 1568, 1318];
  melody.forEach((freq, i) => note(freq, i * 0.16, 0.5, 'sine', 0.09));
}

export function playWinChime() {
  // Clock striking: low bell, then a rising chime.
  note(196, 0, 1.4, 'sine', 0.16);
  note(262, 0.25, 1.2, 'sine', 0.12);
  [523, 659, 784, 1046].forEach((freq, i) => note(freq, 0.5 + i * 0.14, 0.7, 'sine', 0.1));
}

export function playTick() {
  note(1200, 0, 0.03, 'square', 0.03);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
