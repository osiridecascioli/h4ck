/**
 * V2 game loop: update + render by phase.
 * Phases: splash → desktop ↔ hacking
 */
import { updateDay } from './day.js';
import { flushLogLine } from './rhythm.js';
import { updateMacro } from './macro.js';
import { updateMiner, getMinerRate } from './cryptominer.js';
import { updateSplashDom, renderSplashDom, hideSplash } from './ui/dom-splash.js';
import { updateTickerDom } from './ui/dom-ticker.js';
import { renderGameplay } from './ui/dom-render.js';
import { renderExploitLog, renderEarningsLog } from './ui/dom-logs.js';
import { syncWindows } from './ui/dom-windows.js';
import { renderShop } from './ui/dom-shop.js';
import { renderMiner } from './ui/dom-miner.js';
import { renderJobs } from './ui/dom-jobs.js';

const LOG_INTERVAL = 250;
const SPLASH_AUTO_CLOSE_MS = 500;

/**
 * Update v2 game state.
 * @param {object} state
 * @param {number} dt
 */
export function updateV2(state, dt) {
  updateTickerDom(state.ticker, dt);

  if (state.phase === 'splash') {
    updateSplashDom(state.splash, dt);
    // Auto-close splash after ready + delay
    if (state.splash.ready) {
      state.splash.closeTimer = (state.splash.closeTimer || 0) + dt;
      if (state.splash.closeTimer >= SPLASH_AUTO_CLOSE_MS) {
        hideSplash();
        state.phase = 'desktop';
      }
    }
    return;
  }

  if (state.paused) return;

  // Cryptominer runs on desktop
  if (state.phase === 'desktop') {
    updateMiner(state, dt);
    state.minerRateDisplay = getMinerRate(
      state.upgrades.cryptominer, state.upgrades.overclock,
    );
    state.windows.miner = state.upgrades.cryptominer > 0;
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

    // Macro auto-press (after cooldown update so it respects cooldown)
    updateMacro(state, dt);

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

  if (state.phase === 'hacking') {
    renderGameplay(state);
    renderExploitLog(state);
    renderEarningsLog(state);
  }

  // Desktop phase
  if (state.phase === 'desktop') {
    if (state.windows.activityLog) renderEarningsLog(state);
    if (state.windows.shop) renderShop(state);
    if (state.windows.miner) renderMiner(state);
    if (state.windows.jobs) renderJobs(state);
  }
}
