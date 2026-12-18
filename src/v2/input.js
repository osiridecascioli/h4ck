/**
 * V2 input handling: keyboard + DOM clicks.
 * Desktop hub: icons open apps, X closes windows.
 */
import { initAudio, playBootSequence } from '../audio.js';
import { triggerBotnetSplash } from './ui/dom-botnet.js';
import { checkKey, checkButton } from './rhythm.js';
import { startHack } from './day.js';
import { toggleAdminDom } from './ui/dom-admin.js';
import { resetLogCounts } from './ui/dom-logs.js';
import { hideSplash } from './ui/dom-splash.js';
import { bringToFront } from './ui/dom-windows.js';
import { handleManualHackKey } from './ui/dom-manual-hack.js';
import { initWindowButtons } from './input-windows.js';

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

  // Desktop icons
  initDesktopIcons(state);

  // Window close/minimize buttons
  initWindowButtons(state);
}

/** Wire desktop icon click handlers. */
function initDesktopIcons(state) {
  document.getElementById('icon-hack').addEventListener('click', () => {
    if (state.phase !== 'desktop') return;
    resetLogCounts();
    startHack(state);
  });
  document.getElementById('icon-activity').addEventListener('click', () => {
    if (state.phase !== 'desktop') return;
    state.windows.activityLog = 'open';
    state.activityClosedByUser = false;
  });
  document.getElementById('icon-shop').addEventListener('click', () => {
    if (state.phase !== 'desktop') return;
    state.windows.shop = state.windows.shop === 'open' ? 'closed' : 'open';
  });
  document.getElementById('icon-jobs').addEventListener('click', () => {
    if (state.phase !== 'desktop') return;
    state.windows.jobs = state.windows.jobs === 'open' ? 'closed' : 'open';
  });
  document.getElementById('icon-miner').addEventListener('click', () => {
    if (state.phase !== 'desktop') return;
    if (state.windows.miner === 'closed') {
      state.minerLog = [minerBootLine(state)];
    }
    state.windows.miner = state.windows.miner === 'open' ? 'minimized' : 'open';
  });
  document.getElementById('icon-botnet').addEventListener('click', () => {
    if (state.phase !== 'desktop') return;
    if (state.windows.botnet !== 'open') {
      triggerBotnetSplash();
      state.windows.botnet = 'open';
    } else {
      state.windows.botnet = 'minimized';
    }
  });
}

/**
 * Dismiss splash screen: init audio + transition to desktop.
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

  // Phase 3: manual hack (arrow keys)
  if (state.phase === 'phase3') {
    handleManualHackKey(state, e);
    return;
  }
}

/** Boot message line for the miner window. */
function minerBootLine(state) {
  const v = state.upgrades.cryptominer || 1;
  return `⛏️ Miner v${v} init... READY`;
}
