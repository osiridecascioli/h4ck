/**
 * V2 input handling: keyboard + DOM clicks.
 * Desktop hub: icons open apps, X closes windows.
 */
import { initAudio, playBootSequence } from '../audio.js';
import { checkKey, checkButton } from './rhythm.js';
import { startHack, endHack } from './day.js';
import { toggleAdminDom } from './ui/dom-admin.js';
import { hideSplash } from './ui/dom-splash.js';
import { resetLogCounts } from './ui/dom-logs.js';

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

  // Splash button
  document.getElementById('splash-prompt').addEventListener('click', (e) => {
    e.stopPropagation();
    if (state.phase !== 'splash' || !state.splash.showPrompt) return;
    dismissSplash(state);
  });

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
  });

  // Window close buttons
  document.querySelectorAll('.win-close').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const win = btn.dataset.win;
      if (win === 'hackSession' && state.phase === 'hacking') {
        endHack(state); // closing hack = day ends
      } else if (win === 'activityLog') {
        state.windows.activityLog = false;
      }
      // exploitRunner close not needed (covered by hack)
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

  if (state.phase === 'splash') {
    if (e.key !== 'Enter' || !state.splash.showPrompt) return;
    dismissSplash(state);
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
  // Desktop phase: no keyboard shortcuts needed
}

/** Dismiss splash → desktop. */
function dismissSplash(state) {
  initAudio();
  playBootSequence();
  hideSplash();
  state.phase = 'desktop';
}
