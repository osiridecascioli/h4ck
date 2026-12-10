/**
 * Day management: timer countdown, day transitions.
 */
import { DAY_DURATION_MS } from './state.js';
import { spawnSequence, seedLog } from './rhythm.js';
import { playDayChange } from '../audio.js';
import { showDayEnd } from './input.js';

/**
 * Start a new day: reset timer, spawn first symbol.
 * @param {object} state
 */
export function startDay(state) {
  state.dayTimer = DAY_DURATION_MS;
  state.dayMoney = 0;
  state.dayHits = 0;
  state.exploitLog = [];
  state.earningsLog = [];
  state.logQueue = [];
  state.logTimer = 0;
  state.hackOp = null;
  state.cooldown = 0;
  state.job = { name: 'MAIL_SERVER_01' };
  seedLog(state);
  spawnSequence(state);
  state.phase = 'gameplay';
}

/**
 * Update day timer. Returns true if day ended this tick.
 * @param {object} state
 * @param {number} dt - ms since last frame
 * @returns {boolean}
 */
export function updateDay(state, dt) {
  if (state.phase !== 'gameplay') return false;
  state.dayTimer -= dt;
  if (state.dayTimer <= 0) {
    state.dayTimer = 0;
    endDay(state);
    return true;
  }
  return false;
}

/** Transition to day-end screen. */
function endDay(state) {
  state.currentSymbol = null;
  state.sequence = [];
  state.seqIndex = 0;
  state.phase = 'dayEnd';
  playDayChange();
  showDayEnd(state);
}

/** Advance to next day. */
export function nextDay(state) {
  state.day += 1;
  startDay(state);
}
