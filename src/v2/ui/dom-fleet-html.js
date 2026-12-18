/**
 * Fleet Manager HTML builders — extracted from dom-fleet.js.
 */
import CONFIG from '../data/config.js';
import { TASK_META, TYPE_META, BUY_TYPES, TIER_LABELS, getTierMult } from '../data/fleet-meta.js';

const P3 = CONFIG.phase3;

/** Render one machine row — click to select, task + tier shown. */
export function machineRowHtml(m, i, selected) {
  const tm = TASK_META[m.task];
  const typ = TYPE_META[m.type];
  const sel = selected ? ' fleet-selected' : '';
  return `<div class="fleet-row${sel}" data-idx="${i}">
    <span class="fleet-node" title="${typ.tip}">${typ.icon} ${m.id}</span>
    <span class="fleet-type" title="${typ.tip}">(${typ.label})</span>
    <span class="fleet-tier">${TIER_LABELS[m.tier]}</span>
    <span class="fleet-task-label ${tm.cls}">${tm.icon} ${m.task}</span>
  </div>`;
}

/** Build HTML for the buy / type-pick section. */
export function buySection(state, count, buyPicking) {
  if (count >= P3.maxMachines) {
    return `<div class="fleet-maxed">Fleet full (${P3.maxMachines}/${P3.maxMachines})</div>`;
  }
  const cost = P3.slotCosts[count];
  const canAfford = state.money >= cost;
  if (buyPicking) {
    let h = `<div class="fleet-pick-list">`;
    for (const t of BUY_TYPES) {
      const tm = TYPE_META[t];
      const dis = canAfford ? '' : ' disabled';
      h += `<button class="fleet-pick-btn"${dis} data-buy="${t}" title="${tm.tip}">
        <span class="fp-name">${tm.icon} ${tm.label}</span>
        <span class="fp-purpose">${tm.purpose}</span>
      </button>`;
    }
    return h + `<button class="fleet-cancel">✕ Cancel</button></div>`;
  }
  const dis = canAfford ? '' : ' disabled';
  const pulse = canAfford && count < 3 ? ' fleet-buy-pulse' : '';
  return `<button class="fleet-buy${canAfford ? ' affordable' : ''}${pulse}"${dis} id="fleet-buy-btn">
    + Buy Node  <span class="fleet-cost">$${cost.toLocaleString()}</span>
  </button>`;
}

/** Build HTML for empty slot placeholders. */
export function emptySlotHtml(count) {
  let html = '';
  for (let i = count; i < P3.maxMachines; i++) {
    const cost = P3.slotCosts[i];
    html += `<div class="fleet-row fleet-slot-empty">
      <span class="fleet-slot-label">── slot ${i + 1} ──</span>
      <span class="fleet-slot-cost">$${cost.toLocaleString()}</span>
    </div>`;
  }
  return html;
}

/** Build HTML for fleet stats footer. */
export function statsHtml(machines, vulns) {
  const hackEff = Math.min(vulns * P3.scanBonus, 1.0);
  const mineIncome = machines.filter(m => m.task === 'MINE')
    .reduce((s, m) => s + P3.mineBase * getTierMult(m.type, m.tier)[0], 0);
  return `<div class="fleet-stats">
    <span>Income: $${Math.round(mineIncome).toLocaleString()}/s</span>
    <span>Vulns: ${vulns.toFixed(1)}</span>
    <span>Hack eff: ${Math.round(hackEff * 100)}%</span>
  </div>`;
}
