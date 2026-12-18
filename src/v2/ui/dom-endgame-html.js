/**
 * Endgame report HTML & copy text builders.
 * Split from dom-endgame.js to stay under 150 lines.
 */
import { getElapsed, getStats, getPurchases } from '../data/run-log.js';
import { formatTime } from '../data/format-time.js';
import { TIER_LABELS, TYPE_META } from '../data/fleet-meta.js';
import { UPGRADES } from '../data/upgrades.js';
import { VERSION as GAME_VERSION } from '../../version.js';

export const FORM_URL = 'https://forms.gle/PLACEHOLDER';

const fmt = (n) => Math.max(0, Math.floor(n)).toLocaleString();

/** Build the full report HTML. */
export function buildHTML(state) {
  const time = formatTime(getElapsed());
  const stats = getStats(state);
  const p3 = state.phase3;
  const mc = p3.megacorp;
  const totalEarned = stats.hackEarned + stats.botEarned + stats.crypto;

  return `<div class="eg-content">
    <div class="eg-border">═══════════════════════════════════</div>
    <div class="eg-title">MEGACORP — BREACHED</div>
    <div class="eg-border">═══════════════════════════════════</div>
    <div class="eg-spacer"></div>
    <div class="eg-stat">Time: <span>${time}</span>    Days: <span>${state.day}</span></div>
    <div class="eg-spacer"></div>
    <div class="eg-label">── HACKING ──</div>
    <div class="eg-stat">${stats.hackManual}✓ manual  ${stats.hackBot}🤖 botnet  ${stats.hackMiss}✗ missed</div>
    <div class="eg-stat">Earned: $${fmt(totalEarned)} (hack $${fmt(stats.hackEarned)} + bot $${fmt(stats.botEarned)} + crypto $${fmt(stats.crypto)})</div>
    <div class="eg-spacer"></div>
    <div class="eg-label">── BUILD ORDER ──</div>
    <pre class="eg-build">${buildOrderText()}</pre>
    <div class="eg-spacer"></div>
    <div class="eg-label">── FLEET ──</div>
    <pre class="eg-fleet">${fleetText(p3.machines)}</pre>
    <div class="eg-spacer"></div>
    <div class="eg-stat">MEGACORP Defenses: <span>${fmt(mc.hp)}</span></div>
    <div class="eg-stat">Total Damage:      <span>${fmt(mc.damage)}</span></div>${p3.manualHacks > 0 ? `
    <div class="eg-stat">Zero-Day Hacks:    <span>${p3.manualHacks}⚡ (${fmt(p3.manualHackDmgTotal)} dmg)</span></div>` : ''}
    <div class="eg-ver">H4CK ${GAME_VERSION}</div>
    <div class="eg-border">═══════════════════════════════════</div>
    <div class="eg-buttons">
      <button id="eg-restart" class="eg-restart">> PLAY AGAIN_</button>
      <button id="eg-copy" class="eg-copy">📋 COPY REPORT</button>
    </div>
    <a class="eg-form" href="${FORM_URL}" target="_blank" rel="noopener noreferrer">📋 Help us improve — give feedback</a>
    <div class="eg-tease">⚠️ Phase 4: INCOMING TRACE — coming soon</div>
  </div>`;
}

/** Build plain-text for clipboard. */
export function buildCopyText(state) {
  const time = formatTime(getElapsed());
  const p3 = state.phase3;
  const mc = p3.megacorp;
  const stats = getStats(state);
  const totalEarned = stats.hackEarned + stats.botEarned + stats.crypto;
  const fleet = p3.machines
    .map(m => `${TYPE_META[m.type].label} ${TIER_LABELS[m.tier]}`)
    .join(', ');
  return `H4CK ${GAME_VERSION} — MEGACORP BREACHED 🏴‍☠️\n`
    + `Time: ${time} | Days: ${state.day}\n`
    + `Hacks: ${stats.hackManual}✓ + ${stats.hackBot}🤖 | Earned: $${fmt(totalEarned)}\n`
    + `Fleet: ${fleet}\n`
    + `Defenses: ${fmt(mc.hp)} | Damage: ${fmt(mc.damage)}`
    + (p3.manualHacks > 0 ? ` | Zero-Day: ${p3.manualHacks}⚡` : '') + '\n'
    + `Feedback: ${FORM_URL}`;
}

/** Build order lines from purchase log. */
function buildOrderText() {
  const purchases = getPurchases();
  if (!purchases.length) return '  (none)';
  return purchases.map(p => {
    const u = UPGRADES.find(u => u.id === p.upgradeId);
    const icon = u ? u.icon : '?';
    const name = u ? u.name : p.upgradeId;
    return `  Day ${String(p.day).padStart(2)}: ${icon} ${name} ($${fmt(p.cost)})`;
  }).join('\n');
}

/** Fleet summary lines. */
function fleetText(machines) {
  if (!machines.length) return '  (none)';
  return machines.map(m => {
    const typ = TYPE_META[m.type];
    return `  ${m.id.padEnd(10)} ${typ.label.padEnd(13)} ${TIER_LABELS[m.tier]}  ${m.task}`;
  }).join('\n');
}
