/**
 * Day management: start/end hack sessions, timer.
 * Desktop is the hub — no separate day-end screen.
 */
import { DAY_DURATION_MS } from './state.js';
import { spawnSequence, seedLog } from './rhythm.js';
import { playDayChange } from '../audio.js';

/**
 * Start a new hack session (= new day).
 * Opens windows, resets timer, increments day.
 * @param {object} state
 */
export function startHack(state) {
  state.day += 1;
  state.dayTimer = DAY_DURATION_MS;
  state.dayMoney = 0;
  state.dayHits = 0;
  state.exploitLog = [];
  state.logQueue = [];
  state.logTimer = 0;
  state.hackOp = null;
  state.cooldown = 0;
  state.job = { name: 'MAIL_SERVER_01' };

  seedLog(state);
  spawnSequence(state);

  // Open windows (respect user's choice for activity)
  state.windows.hackSession = true;
  state.windows.exploitRunner = true;
  if (!state.activityClosedByUser) {
    state.windows.activityLog = true;
  }

  state.phase = 'hacking';
}

/**
 * Update day timer. Returns true if hack ended this tick.
 * @param {object} state
 * @param {number} dt
 * @returns {boolean}
 */
export function updateDay(state, dt) {
  if (state.phase !== 'hacking') return false;
  state.dayTimer -= dt;
  if (state.dayTimer <= 0) {
    state.dayTimer = 0;
    endHack(state);
    return true;
  }
  return false;
}

/**
 * End the hack session — close windows, return to desktop.
 * Called when timer expires or player closes hack_session.
 * @param {object} state
 */
export function endHack(state) {
  state.currentSymbol = null;
  state.sequence = [];
  state.seqIndex = 0;

  // Close hack + exploit, keep activity_log open
  state.windows.hackSession = false;
  state.windows.exploitRunner = false;
  // activity_log stays open

  // Wallet appears and updates to current total
  state.walletVisible = true;
  state.walletDisplay = state.money;

  // Add summary line to earnings log
  addSummaryLine(state);

  // Unlock desktop icons
  state.icons.activityLog = true;
  if (state.day >= 2) {
    state.icons.shop = true;
  }

  state.phase = 'desktop';
  playDayChange();
}

/** Add a divider + total line to the earnings log. */
function addSummaryLine(state) {
  state.earningsLog.push({ text: '─────────────────────', summary: true });
  state.earningsLog.push({
    text: `DAY ${state.day} TOTAL: $${state.dayMoney}`,
    summary: true,
  });
}
