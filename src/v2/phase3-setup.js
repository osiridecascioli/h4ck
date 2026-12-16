/**
 * Phase 3 entry-point setup.
 * Sets state to begin fleet management (megacorp breach) phase.
 */
import CONFIG from './data/config.js';

const P3 = CONFIG.phase3;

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

  // Close all phase-2 windows
  for (const key of Object.keys(state.windows)) {
    if (key !== 'fleet') state.windows[key] = 'closed';
  }

  // Open fleet window
  state.windows.fleet = 'open';

  // Show wallet with starting money
  state.walletVisible  = true;
  state.walletDisplay  = P3.startingMoney;

  // Seed fleet with node-01 (balanced, starts mining)
  state.phase3.machines = [{ id: 'node-01', type: 'balanced', task: 'MINE' }];
  state.phase3.megacorp.hp      = P3.megacorp.hp;
  state.phase3.megacorp.damage  = 0;
  state.phase3.megacorp.breached = false;
  state.phase3.vulns     = 0;
  state.phase3.tickAccum = 0;
}
