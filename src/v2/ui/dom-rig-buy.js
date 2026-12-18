/**
 * Rig purchase handler — extracted from dom-rig.js.
 * Handles buy logic, reboot animation, and rack_server → phase 3 transition.
 */
import { buyUpgrade } from '../upgrades.js';
import { playUpgradeBuy } from '../../audio.js';
import { hideTooltip } from './tooltip.js';
import { logPurchase } from '../data/run-log.js';
import { runReboot } from './dom-reboot.js';
import { showSplashP3 } from './dom-splash-p3.js';
import { enterPhase3, enterPhase3Dom } from '../phase3-setup.js';

/**
 * Handle purchase click on a rig node.
 * @param {object} upg - Upgrade definition
 * @param {object} state - Game state
 * @param {function} forceRender - Callback to re-render the rig
 */
export function handleBuy(upg, state, forceRender) {
  const wasPc = state.upgrades.cpu >= 1 && state.upgrades.ram >= 1;
  if (!buyUpgrade(state, upg)) return;

  playUpgradeBuy();
  state.walletDisplay = state.money;
  addPurchaseLine(state, upg);
  logPurchase(state.day, upg.id, upg.cost);
  forceRender();

  // Rack server → unified boot + briefing → phase 3 gameplay
  if (upg.id === 'rack_server') {
    hideTooltip();
    closeAllWindows(state);
    state.paused = true;
    showSplashP3(() => {
      enterPhase3(state);
      enterPhase3Dom();
      state.paused = false;
    });
    return;
  }

  // PC upgrade: first CPU+RAM → reboot animation
  const isPc = state.upgrades.cpu >= 1 && state.upgrades.ram >= 1;
  if (isPc && !wasPc) {
    hideTooltip();
    closeAllWindows(state);
    state.minerLog = [];
    state.paused = true;
    runReboot(state.upgrades, () => { state.paused = false; }, state);
  }
}

/** Close all windows. */
function closeAllWindows(state) {
  for (const key of Object.keys(state.windows)) {
    state.windows[key] = 'closed';
  }
}

/** Add purchase line to activity log (amber). */
function addPurchaseLine(state, upg) {
  state.earningsLog.push({
    text: `🔧 INSTALLED ${upg.name}... -$${upg.cost.toLocaleString()}`,
    purchase: true,
  });
}
