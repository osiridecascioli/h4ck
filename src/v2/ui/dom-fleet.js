/**
 * Fleet Manager UI — Phase 3.
 * Displays machines, task assignment, buy panel, and stats.
 */
import CONFIG from '../data/config.js';
import { DEFAULT_TASK } from '../data/fleet-meta.js';
import { machineRowHtml, buySection, emptySlotHtml, statsHtml } from './dom-fleet-html.js';

const P3 = CONFIG.phase3;

let bodyEl = null;
let counterEl = null;
let buyPicking = false;
let prevKey = null;

/** Cache DOM refs and wire event delegation. */
export function initFleetDom(state) {
  bodyEl = document.getElementById('fleet-body');
  counterEl = document.getElementById('fleet-counter');
  if (!bodyEl) return;
  bodyEl.addEventListener('click', (e) => {
    const row = e.target.closest('[data-idx]');
    const btn = e.target.closest('[data-buy],#fleet-buy-btn,.fleet-cancel');
    // Row click = select machine (unless clicking a buy/cancel button)
    if (row && !btn) {
      selectSlot(state, parseInt(row.dataset.idx, 10));
      dirty();
      return;
    }
    if (!btn) return;
    if (btn.id === 'fleet-buy-btn') {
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

/** Select a machine slot; activate right monitor on first selection. */
function selectSlot(state, idx) {
  const wasOff = state.phase3.selectedSlot < 0;
  state.phase3.selectedSlot = idx;
  if (wasOff) activateRightMonitor(state);
}

/** Reveal the right monitor: open detail+feed, animate screen on. */
function activateRightMonitor(state) {
  state.windows.detail = 'open';
  state.windows.feed = 'open';
  const screen = document.getElementById('desktop-right');
  if (screen) {
    screen.classList.add('monitor-wake');
    setTimeout(() => screen.classList.remove('monitor-wake'), 400);
  }
}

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
    tier: 0,
  });
  selectSlot(state, idx); // auto-select newly bought machine
  buyPicking = false;
}

/** Build a cache key from current fleet state. */
function cacheKey(state) {
  const { machines, vulns, selectedSlot } = state.phase3;
  const mKey = machines.map(m => `${m.type}:${m.task}:${m.tier}`).join(',');
  const afford = state.money >= (P3.slotCosts[machines.length] || Infinity);
  return `${mKey}|${machines.length}|${Math.floor(state.money)}|${afford}|${buyPicking}|${vulns.toFixed(1)}|${selectedSlot}`;
}

/** Render the full fleet window body. Skips if nothing changed. */
export function renderFleet(state) {
  if (!bodyEl || state.phase !== 'phase3') return;
  const key = cacheKey(state);
  if (key === prevKey) return;
  prevKey = key;

  const { machines, vulns } = state.phase3;
  const count = machines.length;

  if (counterEl) counterEl.textContent = `[${count}/${P3.maxMachines}]`;

  const sel = state.phase3.selectedSlot;
  let html = machines.map((m, i) => machineRowHtml(m, i, i === sel)).join('');

  html += emptySlotHtml(count);
  html += '<div class="fleet-divider"></div>';
  html += buySection(state, count, buyPicking);
  html += statsHtml(machines, vulns);

  bodyEl.innerHTML = html;
}
