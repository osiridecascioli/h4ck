/**
 * Rhythm-hack logic: spawn sequences, check answers, auto-complete.
 * Job system: sequence length and reward come from current job.
 */
import { RHYTHM_SYMBOLS, KEY_MAP } from './state.js';
import { pickRandomJob, rollReward } from './jobs.js';
import { logHack } from './data/run-log.js';
import {
  applyWrongInput, pickHackOp, addExploitLines,
  addEarningsLine, pushTickerNews,
} from './hack-log.js';
import {
  ACTIVE_SYMBOLS, VPN_BONUS,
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
 * Decoder reduces the active symbol pool permanently per level.
 * @param {object} state
 */
export function spawnSequence(state) {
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
 * Update auto-complete animation (botnet). Call from game loop during hacking.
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

/**
 * Check if a key press matches the current symbol.
 * @param {object} state
 * @param {string} key - e.key from KeyboardEvent
 * @returns {boolean}
 */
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

/**
 * Check if a button click matches the current symbol.
 * @param {object} state
 * @param {number} btnIndex - index in KEY_MAP
 * @returns {boolean}
 */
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

/** Apply a completed hack: job-based reward + flash + log + next job. */
function applyHit(state) {
  const baseReward = state.job ? rollReward(state.job.type) : 50;
  const vpnLevel = state.upgrades ? state.upgrades.vpn : 0;
  const pipelineLevel = state.upgrades ? state.upgrades.pipeline : 0;
  const combo = getComboMultiplier(state.dayHits, pipelineLevel);
  const reward = Math.round(baseReward * VPN_BONUS[vpnLevel] * combo);
  const isBot = !!(state.upgrades && state.upgrades.botnet > 0
    && state.windows && state.windows.botnet !== 'closed');
  state.money += reward;
  state.dayMoney += reward;
  state.dayHits += 1;
  state.flash = { type: 'correct', timer: 300, reward, combo };
  if (isBot) {
    state.botnetJobCount = (state.botnetJobCount || 0) + 1;
    state.botnetIncome = (state.botnetIncome || 0) + reward;
  }

  pickHackOp(state);
  addExploitLines(state);
  addEarningsLine(state, reward, combo);
  pushTickerNews(state);
  if (state.job) logHack(state.day, state.job.type, state.job.name, true, reward, isBot);

  const prevId = state.job ? state.job.type.id : null;
  if (state.jobPool) {
    state.job = pickRandomJob(state.jobPool, prevId);
  }
  spawnSequence(state);
}
