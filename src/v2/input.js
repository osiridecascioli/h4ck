/**
 * V2 input handling: keyboard + DOM clicks.
 * Desktop hub: icons open apps, X closes windows.
 */
import { initAudio, playBootSequence } from '../audio.js';
import { triggerBotnetSplash } from './ui/dom-botnet.js';
import { checkKey, checkButton } from './rhythm.js';
import { startHack, endHack } from './day.js';
import { toggleAdminDom } from './ui/dom-admin.js';
import { resetLogCounts } from './ui/dom-logs.js';
import { hideSplash } from './ui/dom-splash.js';
import { bringToFront } from './ui/dom-windows.js';

/**
 * Wire up all DOM event listeners.
 * @param {object} state
 */
export function initInputV2(state) {
  window.addEventListener('keydown', (e) => handleKeydownV2(state, e));

  // Click-to-focus: last clicked window comes to front
  document.querySelectorAll('.terminal-window').forEach((win) => {
    win.addEventListener('mousedown', () => bringToFront(state, win));
  });

  // Symbol buttons
  document.querySelectorAll('.sym-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state.phase !== 'hacking' || state.paused) return;
      checkButton(state, parseInt(btn.dataset.idx, 10));
    });
  });

  // Splash dismiss: click or Enter inits audio + boot sound
  document.getElementById('splash-overlay').addEventListener('click', () => dismissSplash(state));

  // Desktop icon: hack
  document.getElementById('icon-hack').addEventListener('click', () => {
    if (state.phase !== 'desktop') return;
    resetLogCounts();
    startHack(state);
  });

  // Desktop icon: activity log (reopen)
  document.getElementById('icon-activity').addEventListener('click', () => {
    if (state.phase !== 'desktop') return;
    state.windows.activityLog = 'open';
    state.activityClosedByUser = false;
  });

  // Desktop icon: shop (toggle open/closed)
  document.getElementById('icon-shop').addEventListener('click', () => {
    if (state.phase !== 'desktop') return;
    state.windows.shop = state.windows.shop === 'open' ? 'closed' : 'open';
  });

  // Desktop icon: jobs (toggle open/closed)
  document.getElementById('icon-jobs').addEventListener('click', () => {
    if (state.phase !== 'desktop') return;
    state.windows.jobs = state.windows.jobs === 'open' ? 'closed' : 'open';
  });

  // Desktop icon: miner (open window and start mining)
  document.getElementById('icon-miner').addEventListener('click', () => {
    if (state.phase !== 'desktop') return;
    if (state.windows.miner === 'closed') {
      state.minerLog = [minerBootLine(state)];
    }
    state.windows.miner = state.windows.miner === 'open' ? 'minimized' : 'open';
  });

  // Desktop icon: botnet (open window and start passive hacks, splash on first open)
  document.getElementById('icon-botnet').addEventListener('click', () => {
    if (state.phase !== 'desktop') return;
    if (state.windows.botnet !== 'open') {
      triggerBotnetSplash();
      state.windows.botnet = 'open';
    } else {
      state.windows.botnet = 'minimized';
    }
  });

  // Window close buttons (X) — fully close
  document.querySelectorAll('.win-close').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const win = btn.dataset.win;
      if (win === 'hackSession' && state.phase === 'hacking') {
        endHack(state);
      } else if (win === 'activityLog') {
        state.windows.activityLog = 'closed';
        state.activityClosedByUser = true;
      } else if (win === 'shop') {
        state.windows.shop = 'closed';
      } else if (win === 'miner') {
        state.windows.miner = 'closed';
        state.minerLog = [];
      } else if (win === 'jobs') {
        state.windows.jobs = 'closed';
      } else if (win === 'botnet') {
        state.windows.botnet = 'closed';
      } else if (state.windows[win] != null) {
        state.windows[win] = 'closed';
      }
    });
  });

  // Window minimize buttons (—) — minimize (hide but keep state)
  document.querySelectorAll('.win-minimize').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const win = btn.dataset.win;
      if (state.windows[win] === 'open') {
        state.windows[win] = 'minimized';
      }
    });
  });
}

/**
 * Dismiss splash screen: init audio + transition to desktop.
 * Extracted to module scope so both click and keyboard can call it.
 * @param {object} state
 */
function dismissSplash(state) {
  if (state.phase !== 'splash' || !state.splash.ready) return;
  initAudio();
  playBootSequence();
  hideSplash();
  state.phase = 'desktop';
}

/**
 * Handle keydown for v2.
 * @param {object} state
 * @param {KeyboardEvent} e
 */
export function handleKeydownV2(state, e) {
  if (e.key === 'F2') {
    e.preventDefault();
    toggleAdminDom();
    return;
  }

  // Splash: Enter or Space dismisses
  if (state.phase === 'splash') {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      dismissSplash(state);
    }
    return;
  }

  if (state.phase === 'hacking') {
    if (state.paused) return;
    if (['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      checkKey(state, e.key);
    }
    return;
  }
}

/** Boot message line for the miner window. */
function minerBootLine(state) {
  const v = state.upgrades.cryptominer || 1;
  return `⛏️ Miner v${v} init... READY`;
}
