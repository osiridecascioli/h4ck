/**
 * Fleet Manager UI — Phase 3.
 * Displays machines, task assignment, buy panel, and stats.
 */
import CONFIG from '../data/config.js';
import { TASK_META, TASKS, TYPE_META, BUY_TYPES, DEFAULT_TASK } from '../data/fleet-meta.js';

const P3 = CONFIG.phase3;

let bodyEl = null;
let buyPicking = false;
let prevKey = null;

/** Cache DOM refs and wire event delegation. */
export function initFleetDom(state) {
  bodyEl = document.getElementById('fleet-body');
  if (!bodyEl) return;
  bodyEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-task],[data-buy],#fleet-buy-btn,.fleet-cancel');
    if (!btn) return;
    if (btn.dataset.task != null) {
      cycleTask(state, parseInt(btn.dataset.task, 10));
      dirty();
    } else if (btn.id === 'fleet-buy-btn') {
      buyPicking = true;
      dirty();
    } else if (btn.dataset.buy) {
      buyMachine(state, btn.dataset.buy);
      dirty();
    } else if (btn.classList.contains('fleet-cancel')) {
      buyPicking = false;
      dirty();
    }
  });
}

/** Force next render to rebuild DOM. */
function dirty() { prevKey = null; }

/** Buy a machine of `type`, deduct cost, auto-assign best task. */
function buyMachine(state, type) {
  const idx = state.phase3.machines.length;
  if (idx >= P3.maxMachines) return;
  const cost = P3.slotCosts[idx];
  if (state.money < cost) return;
  state.money -= cost;
  state.phase3.machines.push({
    id: `node-0${idx + 1}`,
    type,
    task: DEFAULT_TASK[type] || 'MINE',
  });
  buyPicking = false;
}

/** Cycle to the next task. */
function cycleTask(state, i) {
  const cur = state.phase3.machines[i].task;
  state.phase3.machines[i].task = TASKS[(TASKS.indexOf(cur) + 1) % TASKS.length];
}

/** Build a cache key from current fleet state. */
function cacheKey(state) {
  const { machines, vulns } = state.phase3;
  const mTasks = machines.map(m => `${m.type}:${m.task}`).join(',');
  const afford = state.money >= (P3.slotCosts[machines.length] || Infinity);
  return `${mTasks}|${machines.length}|${afford}|${buyPicking}|${vulns.toFixed(1)}`;
}

/** Render one machine row with tooltip on task button. */
function machineRowHtml(m, i) {
  const tm = TASK_META[m.task];
  const typ = TYPE_META[m.type];
  return `<div class="fleet-row" data-idx="${i}">
    <span class="fleet-node" title="${typ.tip}">${typ.icon} ${m.id}</span>
    <span class="fleet-type" title="${typ.tip}">(${typ.label})</span>
    <button class="fleet-task ${tm.cls}" data-task="${i}" title="${tm.tip}">${tm.icon} ${m.task}</button>
  </div>`;
}

/** Render the full fleet window body. Skips if nothing changed. */
export function renderFleet(state) {
  if (!bodyEl || state.phase !== 'phase3') return;
  const key = cacheKey(state);
  if (key === prevKey) return;
  prevKey = key;

  const { machines, vulns } = state.phase3;
  let html = machines.map((m, i) => machineRowHtml(m, i)).join('');
  html += '<div class="fleet-divider"></div>';

  const nextIdx = machines.length;
  if (nextIdx < P3.maxMachines) {
    const cost = P3.slotCosts[nextIdx];
    const canAfford = state.money >= cost;
    if (buyPicking) {
      html += `<div class="fleet-pick">`;
      for (const t of BUY_TYPES) {
        const tm = TYPE_META[t];
        const dis = canAfford ? '' : ' disabled';
        html += `<button class="fleet-type-btn"${dis} data-buy="${t}" title="${tm.tip}">${tm.icon} ${tm.label}</button>`;
      }
      html += `<button class="fleet-cancel">✕</button></div>`;
    } else {
      const dis = canAfford ? '' : ' disabled';
      html += `<button class="fleet-buy${canAfford ? ' affordable' : ''}"${dis} id="fleet-buy-btn">
        + Buy Node  <span class="fleet-cost">$${cost.toLocaleString()}</span>
      </button>`;
    }
  } else {
    html += `<div class="fleet-maxed">Fleet full (${P3.maxMachines}/${P3.maxMachines})</div>`;
  }

  const hackEff = Math.min(vulns * P3.scanBonus, 1.0);
  const mineIncome = machines.filter(m => m.task === 'MINE')
    .reduce((s, m) => s + P3.mineBase * P3.machineTypes[m.type].mult[0], 0);
  html += `<div class="fleet-stats">
    <span>Income: $${Math.round(mineIncome).toLocaleString()}/tick</span>
    <span>Vulns: ${vulns.toFixed(1)}</span>
    <span>Hack eff: ${Math.round(hackEff * 100)}%</span>
  </div>`;

  bodyEl.innerHTML = html;
}
