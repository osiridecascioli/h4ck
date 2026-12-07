/**
 * Procedural audio — Web Audio API oscillators, no external files.
 * AudioContext created on first user interaction (browser autoplay policy).
 */

/** @type {AudioContext|null} */
let ctx = null;

/** Ensure AudioContext exists (call on first user interaction). */
export function initAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch { /* silently fail if Web Audio unavailable */ }
}

/** Master volume — sounds are accents, not protagonists. */
const VOL = 0.12;

/** Create a gain node at given volume, connected to destination. */
function gain(v = VOL) {
  if (!ctx) return null;
  const g = ctx.createGain();
  g.gain.value = v;
  g.connect(ctx.destination);
  return g;
}

/**
 * Boot beep — one per splash line. Ascending pitch gives progression feel.
 * @param {number} step - 0-based step index (0–4)
 */
export function playBoot(step) {
  if (!ctx) return;
  const freqs = [440, 523, 587, 659, 880];
  const freq = freqs[step] || 440;
  const g = gain(VOL * 0.6);
  if (!g) return;
  const osc = ctx.createOscillator();
  osc.type = 'square';
  osc.frequency.value = freq;
  osc.connect(g);
  const t = ctx.currentTime;
  g.gain.setValueAtTime(VOL * 0.6, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
  osc.start(t);
  osc.stop(t + 0.08);
}

/**
 * Game over — bad (detection). Low descending tone, "system shutting down".
 */
export function playGameOverBad() {
  if (!ctx) return;
  const g = gain(VOL);
  if (!g) return;
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.value = 300;
  osc.connect(g);
  const t = ctx.currentTime;
  osc.frequency.linearRampToValueAtTime(80, t + 0.4);
  g.gain.setValueAtTime(VOL, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
  osc.start(t);
  osc.stop(t + 0.5);
}

/**
 * Game over — good (finale completed). Ascending 4-note fanfare.
 */
export function playGameOverGood() {
  if (!ctx) return;
  const notes = [523, 659, 784, 1047]; // C5 E5 G5 C6
  notes.forEach((freq, i) => {
    const g = gain(VOL * 0.8);
    if (!g) return;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = freq;
    osc.connect(g);
    const t = ctx.currentTime + i * 0.12;
    g.gain.setValueAtTime(VOL * 0.8, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.start(t);
    osc.stop(t + 0.15);
  });
}

/**
 * Upgrade purchase — bright "dling" sound.
 */
export function playUpgradeBuy() {
  if (!ctx) return;
  const g = gain(VOL * 0.7);
  if (!g) return;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 880;
  osc.connect(g);
  const t = ctx.currentTime;
  osc.frequency.setValueAtTime(880, t);
  osc.frequency.exponentialRampToValueAtTime(1760, t + 0.05);
  g.gain.setValueAtTime(VOL * 0.7, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
  osc.start(t);
  osc.stop(t + 0.15);
}

/**
 * Day change — very subtle tick. Almost imperceptible.
 */
export function playDayChange() {
  if (!ctx) return;
  const g = gain(VOL * 0.3);
  if (!g) return;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 1200;
  osc.connect(g);
  const t = ctx.currentTime;
  g.gain.setValueAtTime(VOL * 0.3, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  osc.start(t);
  osc.stop(t + 0.05);
}
