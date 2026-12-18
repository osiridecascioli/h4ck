/**
 * Phase 3 entry-point setup.
 * Sets state to begin fleet management (megacorp breach) phase.
 */
import CONFIG from './data/config.js';

const P3 = CONFIG.phase3;

/** IDs of windows to reparent into dual-monitor layout (order matters). */
const LEFT_WINS = ['wallet-window', 'fleet-window'];
const RIGHT_WINS = ['detail-window', 'feed-window'];
const BAR_WINS = ['megacorp-panel'];
const FRAME_WINS = ['taskbar'];

/**
 * Transition state to phase3 — max out phase-2 upgrades, seed fleet.
 * Does NOT touch UI — call from admin skip or rack_server gate.
 * @param {object} state
 */
export function enterPhase3(state) {
  state.phase = 'phase3';
  state.money = P3.startingMoney;
  state.day = 14;

  // Max out all phase-2 upgrades
  state.upgrades.cpu        = 3;
  state.upgrades.ram        = 3;
  state.upgrades.decoder    = 3;
  state.upgrades.pipeline   = 2;
  state.upgrades.cryptominer = 3;
  state.upgrades.botnet     = 1;
  state.upgrades.vpn        = 2;
  state.upgrades.overclock  = 2;
  state.upgrades.webAccess  = true;
  state.upgrades.dnsAccess  = true;
  state.upgrades.rack_server = true;

  // Unlock all desktop icons
  for (const key of Object.keys(state.icons)) {
    state.icons[key] = true;
  }

  // Close all phase-2 windows, open phase-3 windows
  for (const key of Object.keys(state.windows)) {
    state.windows[key] = 'closed';
  }
  state.windows.fleet = 'open';
  state.windows.detail = 'closed'; // revealed on first machine click
  state.windows.feed = 'closed';   // revealed on first machine click

  // Wallet visible as widget in left monitor + in MEGACORP bar
  state.walletVisible  = true;
  state.walletDisplay  = P3.startingMoney;

  // Seed fleet with node-01 (balanced, starts mining)
  state.phase3.machines = [{ id: 'node-01', type: 'balanced', task: 'MINE', tier: 0 }];
  state.phase3.megacorp.hp      = P3.megacorp.hp;
  state.phase3.megacorp.damage  = 0;
  state.phase3.megacorp.breached = false;
  state.phase3.selectedSlot = -1; // no selection until player clicks
  state.phase3.vulns     = 0;
  state.phase3.tickAccum = 0;

  // Initial feed lines (onboarding context)
  state.phase3.feed = [
    '[SYSTEM] Fleet initialized — Node-01 online',
    '[SYSTEM] MEGACORP defenses detected — breach required',
    '[MINE] Node-01 generating income...',
  ];
  state.phase3.feedTick = 0;
}

/**
 * Swap DOM frames: hide laptop, show dual-monitor, reparent windows.
 * Safe to call only in browser (not tests). Call after enterPhase3().
 */
export function enterPhase3Dom() {
  const laptop = document.getElementById('laptop-frame');
  const keyboard = document.getElementById('keyboard-base');
  const dual = document.getElementById('dual-frame');
  if (!dual) return;

  if (laptop) laptop.classList.add('hidden');
  if (keyboard) keyboard.classList.add('hidden');
  dual.classList.remove('hidden');

  // Reparent phase-3 windows into dual-monitor containers
  const left = document.getElementById('desktop-left');
  const right = document.getElementById('desktop-right');
  const bar = document.getElementById('dual-bar');

  for (const id of LEFT_WINS) moveInto(id, left);
  for (const id of RIGHT_WINS) moveInto(id, right);
  for (const id of BAR_WINS) moveInto(id, bar);
  for (const id of FRAME_WINS) moveInto(id, dual);
}

/** Move an element into a new parent (if both exist). */
function moveInto(elId, parent) {
  if (!parent) return;
  const el = document.getElementById(elId);
  if (el) parent.appendChild(el);
}
