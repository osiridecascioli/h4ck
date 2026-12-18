/**
 * Machine Detail panel — right monitor, phase 3.
 * Shows selected machine's mults, task picker, upgrade, output.
 */
import CONFIG from '../data/config.js';
import {
  TASK_META, TASKS, TYPE_META, TIER_LABELS, MAX_TIER, getTierMult, TOOLTIPS,
} from '../data/fleet-meta.js';
import { upgradeMachine } from '../phase3-tick.js';

const P3 = CONFIG.phase3;
const MULT_ORDER = P3.multOrder; // ['mine','launder','hack','scan']

let bodyEl = null;
let titleEl = null;
let prevKey = null;

/** Cache DOM refs and wire event delegation. */
export function initDetailDom(state) {
  bodyEl = document.getElementById('detail-body');
  titleEl = document.getElementById('detail-title');
  if (!bodyEl) return;
  bodyEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dtask],[data-dupgrade]');
    if (!btn) return;
    const idx = state.phase3.selectedSlot;
    if (btn.dataset.dtask != null) {
      state.phase3.machines[idx].task = btn.dataset.dtask;
      prevKey = null;
    } else if (btn.dataset.dupgrade != null) {
      upgradeMachine(state, idx);
      prevKey = null;
    }
  });
}

/** Render the detail panel. Skips if nothing changed. */
export function renderDetail(state) {
  if (!bodyEl || state.phase !== 'phase3') return;
  const { machines, selectedSlot, vulns } = state.phase3;
  const m = machines[selectedSlot];
  if (!m) return;

  const key = `${selectedSlot}:${m.type}:${m.task}:${m.tier}:${Math.floor(state.money)}`;
  if (key === prevKey) return;
  prevKey = key;

  const typ = TYPE_META[m.type];
  const mult = getTierMult(m.type, m.tier);

  // Title + purpose
  if (titleEl) titleEl.textContent = `${m.id} — ${typ.label} ${TIER_LABELS[m.tier]}`;

  let html = `<div class="det-purpose">${typ.purpose}</div>`;

  // Mult table
  html += '<div class="det-mults">';
  for (let i = 0; i < 4; i++) {
    const task = TASKS[i];
    const tm = TASK_META[task];
    const active = m.task === task ? ' det-active' : '';
    html += `<div class="det-mult-row${active}">
      <span class="det-mult-icon ${tm.cls}">${tm.icon}</span>
      <span class="det-mult-name">${MULT_ORDER[i].toUpperCase()}</span>
      <span class="det-mult-val">${mult[i].toFixed(1)}x</span>
    </div>`;
  }
  html += '</div>';

  // Task picker
  html += '<div class="det-tasks">';
  for (const task of TASKS) {
    const tm = TASK_META[task];
    const sel = m.task === task ? ' det-task-sel' : '';
    html += `<button class="det-task-btn ${tm.cls}${sel}" data-dtask="${task}" title="${tm.tip}">${tm.icon} ${task}</button>`;
  }
  html += '</div>';

  // Upgrade section
  html += upgradeHtml(m, state.money);

  // Output estimate
  html += outputHtml(m, mult, vulns);

  bodyEl.innerHTML = html;
}

/** Build upgrade section HTML. */
function upgradeHtml(m, money) {
  if (m.tier >= MAX_TIER) {
    return '<div class="det-upgrade det-maxed">MAX TIER</div>';
  }
  const cost = m.tier === 0 ? P3.tierCosts.v2 : P3.tierCosts.v3;
  const nextTier = m.tier + 1;
  const curMult = getTierMult(m.type, m.tier);
  const nxtMult = getTierMult(m.type, nextTier);
  const canAfford = money >= cost;
  const dis = canAfford ? '' : ' disabled';

  let html = `<div class="det-upgrade">
    <button class="det-upgrade-btn${canAfford ? ' affordable' : ''}"${dis} data-dupgrade="1" title="${TOOLTIPS.upgrade}">
      ⬆ Upgrade to ${TIER_LABELS[nextTier]} — $${cost.toLocaleString()}
    </button><div class="det-upgrade-preview">`;
  for (let i = 0; i < 4; i++) {
    if (nxtMult[i] !== curMult[i]) {
      html += `<span>${MULT_ORDER[i].toUpperCase()}: ${curMult[i].toFixed(1)}x → <span class="det-new">${nxtMult[i].toFixed(1)}x</span></span> `;
    }
  }
  return html + '</div></div>';
}

/** Build output estimate. */
function outputHtml(m, mult, vulns) {
  const task = m.task;
  let val = '';
  if (task === 'MINE') {
    val = `⛏️ $${Math.round(P3.mineBase * mult[0]).toLocaleString()}/s`;
  } else if (task === 'SCAN') {
    val = `🔍 ${(P3.scanRate * mult[3]).toFixed(2)} vulns/s`;
  } else if (task === 'HACK') {
    const eff = Math.min(vulns * P3.scanBonus, 1.0);
    val = `⚔️ ${(P3.hackBase * mult[2] * eff).toFixed(1)} dmg/s`;
  } else if (task === 'LAUNDER') {
    val = `🧹 ${(P3.launderReduction * mult[1] * 100).toFixed(0)}% patching reduction`;
  }
  return `<div class="det-output">${val}</div>`;
}
