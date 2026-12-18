/**
 * Run log: accumulates events during a game run for the final report.
 */

/** Internal event arrays — reset each run. */
let hacks = [];
let purchases = [];
let windowEvents = [];
let startTime = Date.now();

/** Reset log for a new run. */
export function resetRunLog() {
  hacks = [];
  purchases = [];
  windowEvents = [];
  startTime = Date.now();
}

/** Elapsed ms since run start. */
export function getElapsed() { return Date.now() - startTime; }

/**
 * Log a completed hack.
 * @param {number} day
 * @param {object} jobType
 * @param {string} jobName
 * @param {boolean} success
 * @param {number} reward
 * @param {boolean} [bot=false] - true if auto-completed by botnet
 */
export function logHack(day, jobType, jobName, success, reward, bot = false) {
  hacks.push({ day, variant: jobType.variant, name: jobName, success, reward, bot });
}

/** Log an upgrade purchase. */
export function logPurchase(day, upgradeId, cost) {
  purchases.push({ day, upgradeId, cost });
}

/** Log a window open/close. */
export function logWindow(name, action) {
  windowEvents.push({ name, action, time: Date.now() });
}

/**
 * Get summary stats for the report card.
 * @param {object} state
 * @returns {{earned: number, spent: number, hacks: number, crypto: number, hackManual: number, hackBot: number, hackMiss: number, hackEarned: number, botEarned: number}}
 */
export function getStats(state) {
  const successHacks = hacks.filter((h) => h.success);
  const earned = successHacks.reduce((s, h) => s + h.reward, 0);
  const spent = purchases.reduce((s, p) => s + p.cost, 0);
  const crypto = Math.max(0, state.money + spent - earned);
  const hackManual = successHacks.filter((h) => !h.bot).length;
  const hackBot = successHacks.filter((h) => h.bot).length;
  const hackMiss = hacks.filter((h) => !h.success).length;
  const hackEarned = successHacks.filter((h) => !h.bot).reduce((s, h) => s + h.reward, 0);
  const botEarned = successHacks.filter((h) => h.bot).reduce((s, h) => s + h.reward, 0);
  return { earned, spent, crypto, hacks: successHacks.length, hackManual, hackBot, hackMiss, hackEarned, botEarned };
}

/** Get the purchase log (build order). */
export function getPurchases() { return purchases; }

/** Get raw hack log entries (for admin report). */
export function getHacks() { return hacks; }

/** Get raw window events (for admin report). */
export function getWindowEvents() { return windowEvents; }
