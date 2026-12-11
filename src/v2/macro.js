/**
 * Macro system: auto-presses the correct symbol during hacks.
 * Macro v1=3s, v2=2s, v3=1s. Overclock speeds it up.
 */
import { KEY_MAP, COOLDOWN_MS } from './state.js';
import { checkButton } from './rhythm.js';

/** Base interval per macro level (ms). Level 0 = disabled. */
const MACRO_INTERVAL = [0, 3000, 2000, 1000];

/** Overclock speed multipliers. */
const OVERCLOCK_MULT = [1.0, 1.5, 2.0];

/**
 * Get effective macro interval in ms (0 = disabled).
 * @param {number} macroLevel
 * @param {number} overclockLevel
 * @returns {number}
 */
export function getMacroInterval(macroLevel, overclockLevel) {
  const base = MACRO_INTERVAL[macroLevel] || 0;
  if (base === 0) return 0;
  const mult = OVERCLOCK_MULT[overclockLevel] || 1.0;
  return Math.round(base / mult);
}

/**
 * Update macro timer. Auto-presses correct symbol when timer fires.
 * @param {object} state
 * @param {number} dt
 */
export function updateMacro(state, dt) {
  const interval = getMacroInterval(
    state.upgrades.macro,
    state.upgrades.overclock,
  );
  if (interval === 0 || !state.currentSymbol) {
    state.macroTimer = 0;
    return;
  }

  // Don't fire during player cooldown (avoid overlap)
  if (state.cooldown > 0) return;

  state.macroTimer = (state.macroTimer || 0) + dt;
  if (state.macroTimer >= interval) {
    state.macroTimer -= interval;
    const idx = KEY_MAP.findIndex((k) => k.symbol === state.currentSymbol);
    if (idx >= 0) {
      state.macroPressIdx = idx;
      checkButton(state, idx);
      // Brief cooldown so player sees the symbol change
      state.cooldown = COOLDOWN_MS;
    }
  }
}

/**
 * Reset macro state at start of hack.
 * @param {object} state
 */
export function resetMacro(state) {
  state.macroTimer = 0;
  state.macroPressIdx = -1;
}
