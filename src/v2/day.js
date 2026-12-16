/**
 * Day management: start/end hack sessions, timer.
 * Desktop is the hub — no separate day-end screen.
 */
import { getDayDuration } from './state.js';
import { spawnSequence } from './rhythm.js';
import { seedLog } from './hack-log.js';
import { buildJobPool, pickRandomJob } from './jobs.js';
import { resetRunLog } from './data/run-log.js';
import { playDayChange } from '../audio.js';

/**
 * Start a new hack session (= new day).
 * Opens windows, resets timer, increments day.
 * @param {object} state
 */
export function startHack(state) {
  state.day += 1;
  if (state.day === 1) resetRunLog();
  state.dayTimer = getDayDuration(state.upgrades.cpu);
  state.dayMoney = 0;
  state.dayHits = 0;
  // Keep only last 3 days in earnings log
  state.earningsLog = state.earningsLog.filter((e) => e.day >= state.day - 2);
  state.exploitLog = [];
  state.logQueue = [];
  state.logTimer = 0;
  state.hackOp = null;
  state.cooldown = 0;

  // Pick first job from pool
  const pool = buildJobPool(state.day, state.upgrades);
  state.jobPool = pool;
  state.job = pickRandomJob(pool);

  seedLog(state);
  spawnSequence(state);
  notifyInactivePrograms(state);

  // Open windows (respect user's current state for shop/jobs/activity)
  state.windows.hackSession = 'open';
  state.windows.exploitRunner = 'open';
  if (!state.activityClosedByUser && state.windows.activityLog !== 'minimized') {
    state.windows.activityLog = 'open';
  }
  state.focusHackSession = true; // bring hack-session to front after all windows open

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
  state.windows.hackSession = 'closed';
  state.windows.exploitRunner = 'closed';

  // Wallet appears and updates to current total (with flash)
  state.walletVisible = true;
  state.walletDisplay = state.money;
  state.walletFlash = true;

  // Add summary line to earnings log
  addSummaryLine(state);

  // Unlock desktop icons
  state.icons.activityLog = true;
  state.icons.jobs = true;
  if (state.day >= 2) {
    state.icons.shop = true;
  }

  // Alert flags: flash icon if program bought but not running
  state.alertMiner = state.upgrades.cryptominer > 0 && state.windows.miner === 'closed';
  state.alertBotnet = state.upgrades.botnet > 0 && state.windows.botnet === 'closed';

  state.phase = 'desktop';
  playDayChange();
}

/**
 * Warn once per hack start if miner/botnet is bought but window closed.
 * Adds a ticker item — visible in the news belt.
 */
function notifyInactivePrograms(state) {
  if (state.upgrades.cryptominer > 0 && state.windows.miner === 'closed') {
    state.ticker.queue.push({
      text: '⚠️ Cryptominer purchased but not running — click ⛏️ to start',
      breaking: false,
    });
  }
  if (state.upgrades.botnet > 0 && state.windows.botnet === 'closed') {
    state.ticker.queue.push({
      text: '⚠️ Botnet purchased but not deployed — click 👾 to activate',
      breaking: false,
    });
  }
}

/** Add a divider + total line to the earnings log. */
function addSummaryLine(state) {
  state.earningsLog.push({ text: '─────────────────────', summary: true });
  state.earningsLog.push({
    text: `DAY ${state.day} TOTAL: $${state.dayMoney}`,
    summary: true,
  });
}
