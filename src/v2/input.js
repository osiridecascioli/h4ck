/**
 * V2 input handling: keyboard arrows + mouse clicks on buttons.
 */
import { initAudio, playBootSequence } from '../audio.js';
import { checkKey, checkButton } from './rhythm.js';
import { startDay, nextDay } from './day.js';

/**
 * Handle keydown for v2.
 * @param {object} state
 * @param {KeyboardEvent} e
 */
export function handleKeydownV2(state, e) {
  if (state.phase === 'splash') {
    if (e.key === 'Alt' || e.key === 'Tab' || e.key === 'Meta' || e.key === 'Control') return;
    if (!state.splash.showPrompt) return;
    initAudio();
    playBootSequence();
    startDay(state);
    return;
  }

  if (state.phase === 'gameplay') {
    // Arrow keys for rhythm input
    if (['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      checkKey(state, e.key);
    }
    return;
  }

  if (state.phase === 'dayEnd') {
    // Any key to continue
    if (e.key === 'Alt' || e.key === 'Tab' || e.key === 'Meta' || e.key === 'Control') return;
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
  if (state.phase === 'splash') {
    if (!state.splash.showPrompt) return;
    initAudio();
    playBootSequence();
    startDay(state);
    return;
  }

  if (state.phase === 'gameplay') {
    // Check rhythm buttons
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
