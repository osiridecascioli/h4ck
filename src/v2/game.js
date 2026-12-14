/**
 * V2 game loop: update + render by phase.
 * Phases: splash → desktop ↔ hacking
 */
import { updateDay } from './day.js';
import { flushLogLine, updateAutoComplete } from './rhythm.js'; // updateAutoComplete: botnet auto-hack
import { updateMiner, getMinerRate } from './cryptominer.js';
import { updateSplashDom, renderSplashDom, hideSplash } from './ui/dom-splash.js';
import { updateTickerDom } from './ui/dom-ticker.js';
import { renderGameplay } from './ui/dom-render.js';
import { renderExploitLog, renderEarningsLog } from './ui/dom-logs.js';
import { syncWindows } from './ui/dom-windows.js';
import { renderRig } from './ui/dom-rig.js';
import { renderMiner } from './ui/dom-miner.js';
import { renderJobs } from './ui/dom-jobs.js';
import { renderBotnet } from './ui/dom-botnet.js';
import { renderTaskbar } from './ui/dom-taskbar.js';

const LOG_INTERVAL = 250;

/**
 * Update v2 game state.
 * @param {object} state
 * @param {number} dt
 */
export function updateV2(state, dt) {
  updateTickerDom(state.ticker, dt);

  if (state.phase === 'splash') {
    updateSplashDom(state.splash, dt);
    // Splash waits for user gesture (Enter/click) — see input.js
    return;
  }

  if (state.paused) return;

  // Cryptominer runs on desktop — only when window is open or minimized
  if (state.phase === 'desktop') {
    if (state.upgrades.cryptominer > 0) {
      state.icons.miner = true;
      if (state.windows.miner !== 'closed') {
        updateMiner(state, dt);
        state.minerRateDisplay = getMinerRate(
          state.upgrades.cryptominer, state.upgrades.overclock,
        );
      }
    }
    // Botnet: unlock icon on purchase
    if (state.upgrades.botnet > 0) {
      state.icons.botnet = true;
    }
  }

  if (state.phase === 'hacking') {
    updateDay(state, dt);

    if (state.flash) {
      state.flash.timer -= dt;
      if (state.flash.timer <= 0) state.flash = null;
    }

    if (state.cooldown > 0) {
      state.cooldown = Math.max(0, state.cooldown - dt);
    }

    // Decoder auto-complete animation
    updateAutoComplete(state, dt);

    if (state.logQueue.length > 0) {
      state.logTimer -= dt;
      if (state.logTimer <= 0) {
        flushLogLine(state);
        state.logTimer = LOG_INTERVAL;
      }
    }
  }
}

/**
 * Render v2 game to DOM.
 * @param {object} state
 */
export function renderV2(state) {
  if (state.phase === 'splash') {
    renderSplashDom(state.splash);
    return;
  }

  // Sync window/icon visibility every frame
  syncWindows(state);
  renderTaskbar(state);

  if (state.phase === 'hacking') {
    renderGameplay(state);
    renderExploitLog(state);
    renderEarningsLog(state);
  }

  // Desktop phase
  if (state.phase === 'desktop') {
    if (state.windows.activityLog === 'open') renderEarningsLog(state);
    if (state.windows.shop === 'open') renderRig(state);
    if (state.windows.miner === 'open') renderMiner(state);
    if (state.windows.jobs === 'open') renderJobs(state);
    if (state.windows.botnet === 'open') renderBotnet(state);
  }
}
