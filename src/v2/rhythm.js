/**
 * Rhythm-hack logic: spawn symbols, check answers.
 */
import { RHYTHM_SYMBOLS, KEY_MAP, HIT_REWARD } from './state.js';

/** Pick a random symbol (avoids repeating the current one). */
export function spawnSymbol(state) {
  const prev = state.currentSymbol;
  let next;
  do {
    next = RHYTHM_SYMBOLS[Math.floor(Math.random() * RHYTHM_SYMBOLS.length)];
  } while (next === prev && RHYTHM_SYMBOLS.length > 1);
  state.currentSymbol = next;
}

/**
 * Check if a key press matches the current symbol.
 * @param {object} state
 * @param {string} key - e.key from KeyboardEvent
 * @returns {boolean} Whether it was correct
 */
export function checkKey(state, key) {
  if (!state.currentSymbol) return false;
  const entry = KEY_MAP.find((k) => k.symbol === state.currentSymbol);
  if (!entry || entry.key !== key) return false;
  applyHit(state);
  return true;
}

/**
 * Check if a button click matches the current symbol.
 * @param {object} state
 * @param {number} btnIndex - index in KEY_MAP
 * @returns {boolean}
 */
export function checkButton(state, btnIndex) {
  if (!state.currentSymbol) return false;
  const entry = KEY_MAP[btnIndex];
  if (!entry || entry.symbol !== state.currentSymbol) return false;
  applyHit(state);
  return true;
}

/** Apply a correct hit: reward + flash + next symbol. */
function applyHit(state) {
  state.money += HIT_REWARD;
  state.dayMoney += HIT_REWARD;
  state.dayHits += 1;
  state.flash = { type: 'correct', timer: 300 };
  spawnSymbol(state);
}
