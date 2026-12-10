/**
 * V2 input handling: keyboard arrows + DOM button clicks.
 * Admin panel: F2 toggle, DOM buttons.
 * Splash/dayEnd: Enter or click only (not any key).
 */
import { initAudio, playBootSequence } from '../audio.js';
import { checkKey, checkButton } from './rhythm.js';
import { startDay, nextDay } from './day.js';
import { toggleAdminDom } from './ui/dom-admin.js';
import { hideSplash } from './ui/dom-splash.js';
import { resetLogCounts } from './ui/dom-logs.js';

/**
 * Wire up all DOM event listeners.
 * @param {object} state
 */
export function initInputV2(state) {
  // Keyboard
  window.addEventListener('keydown', (e) => handleKeydownV2(state, e));

  // Symbol buttons (DOM click — no hitTest needed!)
  const buttons = document.querySelectorAll('.sym-btn');
  buttons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state.phase !== 'gameplay' || state.paused) return;
      const idx = parseInt(btn.dataset.idx, 10);
      checkButton(state, idx);
    });
  });

  // Splash: only the [ENTER] button dismisses it
  const splashBtn = document.getElementById('splash-prompt');
  splashBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (state.phase !== 'splash' || !state.splash.showPrompt) return;
    dismissSplash(state);
  });

  // Day-end: only the [NEXT DAY] button advances
  const nextBtn = document.getElementById('de-next-btn');
  nextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (state.phase !== 'dayEnd') return;
    advanceDay(state);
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
    if (e.key !== 'Enter') return;
    if (!state.splash.showPrompt) return;
    dismissSplash(state);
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
    advanceDay(state);
    return;
  }
}

/** Dismiss splash and start the game. */
function dismissSplash(state) {
  initAudio();
  playBootSequence();
  hideSplash();
  resetLogCounts();
  startDay(state);
}

/** Show day-end overlay with current state. */
export function showDayEnd(state) {
  if (typeof document === 'undefined') return; // Node.js test safety
  const el = document.getElementById('day-end-overlay');
  if (!el) return;
  document.getElementById('de-title').textContent = `DAY ${state.day}`;
  document.getElementById('de-earnings').textContent = `+$${state.dayMoney}`;
  document.getElementById('de-hacks').textContent =
    `${state.dayHits} hacks completed`;
  document.getElementById('de-total').textContent = `TOTAL  $${state.money}`;
  el.classList.add('visible');
  // Show 0s on timer when day ends
  const timerText = document.getElementById('timer-text');
  if (timerText) timerText.textContent = '0s';
}

/** Hide day-end overlay and advance. */
function advanceDay(state) {
  document.getElementById('day-end-overlay').classList.remove('visible');
  resetLogCounts();
  nextDay(state);
}
