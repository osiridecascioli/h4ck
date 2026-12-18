/**
 * Run log report builder — text report for admin/phase2.
 * Extracted from run-log.js to keep both under 150 lines.
 */
import { VERSION } from '../../version.js';
import { UPGRADES } from './upgrades.js';
import { getElapsed, getStats, getPurchases, getHacks, getWindowEvents } from './run-log.js';

/** @type {Record<string,string>} */
const VARIANT_ICON = { mail: '📨', web: '🌐', dns: '🔗' };

/**
 * Generate the full text report (admin + phase 2 report card).
 * @param {object} state
 * @returns {string}
 */
export function getReport(state) {
  const hacks = getHacks();
  const windowEvents = getWindowEvents();
  const elapsed = getElapsed();
  const mins = Math.floor(elapsed / 60000);
  const secs = Math.floor((elapsed % 60000) / 1000);
  const stats = getStats(state);
  const totalEarned = stats.hackEarned + stats.botEarned + stats.crypto;

  let r = `HACK_RIG ${VERSION}\n`;
  r += `Time: ${mins}m ${secs}s | Days: ${state.day}`;
  r += ` | Wallet: $${state.money} | Earned: $${Math.floor(totalEarned)}`;
  r += ` | Spent: $${stats.spent}\n`;
  r += `Hack: ${stats.hackManual}✓ manual + ${stats.hackBot}🤖 botnet | ${stats.hackMiss}✗ | Crypto: $${Math.floor(stats.crypto)}\n`;
  r += `Income: Hack $${Math.floor(stats.hackEarned)} | Botnet $${Math.floor(stats.botEarned)} | Crypto $${Math.floor(stats.crypto)}\n`;
  r += buildSection();
  r += windowSection(windowEvents);
  r += hackLogSection(hacks);
  return r;
}

/** Build order text. */
function buildSection() {
  const purchases = getPurchases();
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

/** Window open/close summary. */
function windowSection(windowEvents) {
  const names = [...new Set(windowEvents.map((e) => e.name))];
  if (!names.length) return '';
  let r = '\nWindows:\n';
  for (const name of names) {
    const evts = windowEvents.filter((e) => e.name === name);
    const opens = evts.filter((e) => e.action === 'open').length;
    const totalMs = calcOpenTime(evts);
    const m = Math.floor(totalMs / 60000);
    const s = Math.floor((totalMs % 60000) / 1000);
    r += `  ${name}: ${opens} opens, ${m}m ${s}s total\n`;
  }
  return r;
}

/** Calculate total open time from paired events. */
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

/** Hack-by-hack log grouped by day. */
function hackLogSection(hacks) {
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
