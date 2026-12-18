/**
 * Rhythm-hack logic: spawn sequences, check answers, auto-complete.
 * Job system: sequence length and reward come from current job.
 */
import { RHYTHM_SYMBOLS, KEY_MAP } from './state.js';
import { applyWrongInput } from './hack-log.js';
import { applyManualHack } from './phase3-manual.js';
import { applyHackReward } from './rhythm-hit.js';
import {
  ACTIVE_SYMBOLS,
  getDecoderDisabled, getComboMultiplier,
} from './data/rhythm-data.js';

export { getDecoderDisabled, getComboMultiplier };

const AUTO_STEP_MS = 150;
const STEP_FLASH_MS = 150;

/** Pick a random symbol from pool. */
function pickSymbol(prev, pool) {
  return pool[Math.floor(Math.random() * pool.length)];
}

/** Build a sequence of random symbols from the given pool. */
function buildSequence(count, startPrev, pool) {
  const seq = [];
  let prev = startPrev;
  for (let i = 0; i < count; i++) {
    const sym = pickSymbol(prev, pool);
    seq.push(sym);
    prev = sym;
  }
  return seq;
}

/**
 * Spawn a new sequence of symbols for the current hack.
 * @param {object} state
 */
export function spawnSequence(state) {
  // Phase 3: full symbol pool, no decoder, no botnet
  if (state.phase === 'phase3') {
    const symbols = state.job ? state.job.type.symbols : 4;
    const seq = buildSequence(symbols, state.currentSymbol, RHYTHM_SYMBOLS);
    state.fullSequence = seq;
    state.sequence = seq;
    state.seqIndex = 0;
    state.currentSymbol = seq[0];
    state.autoComplete = false;
    state.decoderDimmed = [];
    return;
  }

  const decoder = state.upgrades ? state.upgrades.decoder : 0;
  const botnetOwned = state.upgrades ? state.upgrades.botnet > 0 : false;
  const botnetActive = botnetOwned && state.windows && state.windows.botnet !== 'closed';
  const symbols = state.job ? state.job.type.symbols : 1;
  const pool = botnetActive ? RHYTHM_SYMBOLS : (ACTIVE_SYMBOLS[decoder] || RHYTHM_SYMBOLS);
  const seq = buildSequence(symbols, state.currentSymbol, pool);

  state.fullSequence = seq;
  state.sequence = seq;
  state.seqIndex = 0;

  if (botnetActive) {
    state.currentSymbol = null;
    state.autoComplete = true;
    state.autoCompleteStep = 0;
    state.autoCompleteTimer = 0;
    state.decoderDimmed = [];
  } else {
    state.currentSymbol = seq[0];
    state.autoComplete = false;
    state.decoderDimmed = getDecoderDisabled(decoder);
  }
}

/** Legacy alias — still used in day.js seedLog path. */
export function spawnSymbol(state) {
  spawnSequence(state);
}

/**
 * Update auto-complete animation (botnet).
 * @param {object} state
 * @param {number} dt
 */
export function updateAutoComplete(state, dt) {
  if (!state.autoComplete) return;
  state.autoCompleteTimer += dt;
  if (state.autoCompleteTimer < AUTO_STEP_MS) return;
  state.autoCompleteTimer -= AUTO_STEP_MS;

  const step = state.autoCompleteStep;
  const seq = state.fullSequence;
  if (step < seq.length) {
    state.currentSymbol = seq[step];
    state.flash = { type: 'step', timer: AUTO_STEP_MS };
    state.autoCompleteStep += 1;
  } else {
    state.autoComplete = false;
    applyHit(state);
  }
}

/** Check if a key press matches the current symbol. */
export function checkKey(state, key) {
  if (!state.currentSymbol || state.cooldown > 0) return false;
  const entry = KEY_MAP.find((k) => k.symbol === state.currentSymbol);
  if (!entry || entry.key !== key) {
    applyWrongInput(state);
    return false;
  }
  applyCorrectStep(state);
  return true;
}

/** Check if a button click matches the current symbol. */
export function checkButton(state, btnIndex) {
  if (!state.currentSymbol || state.cooldown > 0) return false;
  const entry = KEY_MAP[btnIndex];
  if (!entry || entry.symbol !== state.currentSymbol) {
    applyWrongInput(state);
    return false;
  }
  applyCorrectStep(state);
  return true;
}

/** Handle a correct step in the sequence. */
function applyCorrectStep(state) {
  if (state.seqIndex < state.sequence.length - 1) {
    state.flash = { type: 'step', timer: STEP_FLASH_MS };
    state.seqIndex += 1;
    state.currentSymbol = state.sequence[state.seqIndex];
  } else {
    applyHit(state);
  }
}

/** Route completed hack to phase-appropriate handler. */
function applyHit(state) {
  if (state.phase === 'phase3') {
    applyManualHack(state);
  } else {
    applyHackReward(state);
  }
  spawnSequence(state);
}
