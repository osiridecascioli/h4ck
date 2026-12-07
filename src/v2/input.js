/**
 * V2 input handling: keyboard arrows + mouse clicks on buttons.
 * Admin panel: F2 toggle, click handling.
 * Splash/dayEnd: Enter or click only (not any key).
 */
import { initAudio, playBootSequence } from '../audio.js';
import { checkKey, checkButton } from './rhythm.js';
import { startDay, nextDay } from './day.js';
import { toggleAdminV2, handleAdminClickV2 } from './ui/admin.js';

/**
 * Handle keydown for v2.
 * @param {object} state
 * @param {KeyboardEvent} e
 */
export function handleKeydownV2(state, e) {
  // F2 toggles admin panel (always available)
  if (e.key === 'F2') {
    e.preventDefault();
    toggleAdminV2();
    return;
  }

  if (state.phase === 'splash') {
    if (e.key !== 'Enter') return;
    if (!state.splash.showPrompt) return;
    initAudio();
    playBootSequence();
    startDay(state);
    return;
  }

  if (state.phase === 'gameplay') {
    if (state.paused) return;
    if (['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      checkKey(state, e.key);
    }
    return;
  }

  if (state.phase === 'dayEnd') {
    if (e.key !== 'Enter') return;
    nextDay(state);
    return;
  }
}

/**
 * Handle click for v2.
 * @param {object} state
 * @param {number} x - canvas x
 * @param {number} y - canvas y
 */
export function handleClickV2(state, x, y) {
  if (handleAdminClickV2(state, x, y)) return;

  if (state.phase === 'splash') {
    if (!state.splash.showPrompt) return;
    initAudio();
    playBootSequence();
    startDay(state);
    return;
  }

  if (state.phase === 'gameplay') {
    if (state.paused) return;
    for (let i = 0; i < state.buttons.length; i++) {
      const btn = state.buttons[i];
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        checkButton(state, i);
        return;
      }
    }
    return;
  }

  if (state.phase === 'dayEnd') {
    nextDay(state);
    return;
  }
}
