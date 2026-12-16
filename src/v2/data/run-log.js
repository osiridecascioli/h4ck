/**
 * Run log: accumulates events during a game run for the final report.
 */
import { VERSION } from '../../version.js';
import { UPGRADES } from './upgrades.js';

const VARIANT_ICON = { mail: '📨', web: '🌐', dns: '🔗' };

/** Internal event arrays — reset each run. */
let hacks = [];
let purchases = [];
let windowEvents = [];
let startTime = 0;

/** Reset log for a new run. */
export function resetRunLog() {
  hacks = [];
  purchases = [];
  windowEvents = [];
  startTime = Date.now();
}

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
 * Get summary stats for the phase 2 report card.
 * @param {object} state
 * @returns {{earned: number, spent: number, hacks: number, crypto: number}}
 */
export function getStats(state) {
  const successHacks = hacks.filter((h) => h.success);
  const earned = successHacks.reduce((s, h) => s + h.reward, 0);
  const spent = purchases.reduce((s, p) => s + p.cost, 0);
  const crypto = Math.max(0, state.money + spent - earned);
  const hackManual = successHacks.filter((h) => !h.bot).length;
  const hackBot = successHacks.filter((h) => h.bot).length;
  return { earned, spent, crypto, hacks: successHacks.length, hackManual, hackBot };
}

/**
 * Generate the full text report.
 * @param {object} state - final game state
 * @returns {string}
 */
export function getReport(state) {
  const elapsed = Date.now() - startTime;
  const mins = Math.floor(elapsed / 60000);
  const secs = Math.floor((elapsed % 60000) / 1000);
  const totalEarned = hacks.reduce((s, h) => s + (h.success ? h.reward : 0), 0);
  const totalSpent = purchases.reduce((s, p) => s + p.cost, 0);
  const cryptoMined = Math.max(0, state.money + totalSpent - totalEarned);
  const successes = hacks.filter((h) => h.success).length;
  const failures = hacks.filter((h) => !h.success).length;

  let r = `HACK_RIG ${VERSION}\n`;
  r += `Tempo: ${mins}m ${secs}s | Giorni: ${state.day}`;
  r += ` | Wallet: $${state.money} | Guadagnati: $${totalEarned + cryptoMined}`;
  r += ` | Spesi: $${totalSpent}\n`;
  const manualHacks = hacks.filter((h) => h.success && !h.bot);
  const botHacks = hacks.filter((h) => h.success && h.bot);
  const manualEarned = manualHacks.reduce((s, h) => s + h.reward, 0);
  const botEarned = botHacks.reduce((s, h) => s + h.reward, 0);
  r += `Hack: ${successes}✓ manual + ${botHacks.length}🤖 botnet | ${failures}✗ | Crypto: $${cryptoMined}\n`;
  r += `Income: Hack $${manualEarned} | Botnet $${botEarned} | Crypto $${cryptoMined}\n`;
  r += buildSection(state);
  r += windowSection();
  r += hackLogSection();
  return r;
}

function buildSection() {
  if (!purchases.length) return '';
  let r = '\nBuild:\n';
  const byDay = new Map();
  for (const p of purchases) {
    if (!byDay.has(p.day)) byDay.set(p.day, []);
    byDay.get(p.day).push(p);
  }
  for (const [day, ps] of byDay) {
    const items = ps.map((p) => {
      const u = UPGRADES.find((u) => u.id === p.upgradeId);
      return u ? `${u.icon} ${u.name} ($${p.cost})` : `? ($${p.cost})`;
    });
    r += `  Day ${day}: ${items.join(', ')}\n`;
  }
  return r;
}

function windowSection() {
  const names = [...new Set(windowEvents.map((e) => e.name))];
  if (!names.length) return '';
  let r = '\nFinestre:\n';
  for (const name of names) {
    const evts = windowEvents.filter((e) => e.name === name);
    const opens = evts.filter((e) => e.action === 'open').length;
    const totalMs = calcOpenTime(evts);
    const m = Math.floor(totalMs / 60000);
    const s = Math.floor((totalMs % 60000) / 1000);
    r += `  ${name}: ${opens} aperture, ${m}m ${s}s totale\n`;
  }
  return r;
}

function calcOpenTime(evts) {
  let total = 0;
  let openAt = null;
  for (const e of evts) {
    if (e.action === 'open') openAt = e.time;
    else if (e.action === 'close' && openAt) {
      total += e.time - openAt;
      openAt = null;
    }
  }
  if (openAt) total += Date.now() - openAt;
  return total;
}

function hackLogSection() {
  if (!hacks.length) return '';
  let r = '\nHack log:\n';
  const byDay = new Map();
  for (const h of hacks) {
    if (!byDay.has(h.day)) byDay.set(h.day, []);
    byDay.get(h.day).push(h);
  }
  for (const [day, hs] of byDay) {
    const items = hs.map((h) => {
      const icon = VARIANT_ICON[h.variant] || '?';
      const mark = h.success ? `✓ $${h.reward}` : '✗';
      return `${icon} ${h.name} ${mark}`;
    });
    r += `  Day ${day}: ${items.join(', ')}\n`;
  }
  return r;
}
