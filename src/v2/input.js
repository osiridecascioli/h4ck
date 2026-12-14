/**
 * V2 input handling: keyboard + DOM clicks.
 * Desktop hub: icons open apps, X closes windows.
 */
import { initAudio, playBootSequence } from '../audio.js';
import { checkKey, checkButton } from './rhythm.js';
import { startHack, endHack } from './day.js';
import { toggleAdminDom } from './ui/dom-admin.js';
import { resetLogCounts } from './ui/dom-logs.js';
import { hideSplash } from './ui/dom-splash.js';

/**
 * Wire up all DOM event listeners.
 * @param {object} state
 */
export function initInputV2(state) {
  window.addEventListener('keydown', (e) => handleKeydownV2(state, e));

  // Symbol buttons
  document.querySelectorAll('.sym-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state.phase !== 'hacking' || state.paused) return;
      checkButton(state, parseInt(btn.dataset.idx, 10));
    });
  });

  // Splash dismiss: click or Enter inits audio + boot sound
  function dismissSplash() {
    if (state.phase !== 'splash' || !state.splash.ready) return;
    initAudio();
    playBootSequence();
    hideSplash();
    state.phase = 'desktop';
  }

  document.getElementById('splash-overlay').addEventListener('click', dismissSplash);

  // Desktop icon: hack
  document.getElementById('icon-hack').addEventListener('click', () => {
    if (state.phase !== 'desktop') return;
    resetLogCounts();
    startHack(state);
  });

  // Desktop icon: activity log (reopen)
  document.getElementById('icon-activity').addEventListener('click', () => {
    if (state.phase !== 'desktop') return;
    state.windows.activityLog = true;
    state.activityClosedByUser = false;
  });

  // Desktop icon: shop
  document.getElementById('icon-shop').addEventListener('click', () => {
    if (state.phase !== 'desktop') return;
    state.windows.shop = !state.windows.shop;
  });

  // Desktop icon: jobs
  document.getElementById('icon-jobs').addEventListener('click', () => {
    if (state.phase !== 'desktop') return;
    state.windows.jobs = !state.windows.jobs;
  });

  // Window close buttons
  document.querySelectorAll('.win-close').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const win = btn.dataset.win;
      if (win === 'hackSession' && state.phase === 'hacking') {
        endHack(state);
      } else if (win === 'activityLog') {
        state.windows.activityLog = false;
        state.activityClosedByUser = true;
      } else if (win === 'shop') {
        state.windows.shop = false;
      } else if (win === 'miner') {
        state.windows.miner = false;
      } else if (win === 'jobs') {
        state.windows.jobs = false;
      } else if (win === 'botnet') {
        state.windows.botnet = false;
      }
    });
  });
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
      dismissSplash();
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
