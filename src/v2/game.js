/**
 * V2 game loop logic: update + render dispatcher by phase.
 * DOM-based rendering — no canvas for UI elements.
 */
import { updateDay } from './day.js';
import { flushLogLine } from './rhythm.js';
import { updateSplashDom, renderSplashDom } from './ui/dom-splash.js';
import { updateTickerDom } from './ui/dom-ticker.js';
import { renderGameplay } from './ui/dom-render.js';
import { renderExploitLog, renderEarningsLog } from './ui/dom-logs.js';

const LOG_INTERVAL = 250; // ms between log lines

/**
 * Update v2 game state.
 * @param {object} state
 * @param {number} dt - ms since last frame
 */
export function updateV2(state, dt) {
  // Ticker always updates
  updateTickerDom(state.ticker, dt);

  if (state.phase === 'splash') {
    updateSplashDom(state.splash, dt);
    return;
  }

  // Pause stops gameplay updates (but not rendering)
  if (state.paused) return;

  if (state.phase === 'gameplay') {
    updateDay(state, dt);

    // Flash decay
    if (state.flash) {
      state.flash.timer -= dt;
      if (state.flash.timer <= 0) state.flash = null;
    }

    // Cooldown decay (wrong input penalty)
    if (state.cooldown > 0) {
      state.cooldown = Math.max(0, state.cooldown - dt);
    }

    // Trickle log lines from queue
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

  if (state.phase === 'gameplay') {
    renderGameplay(state);
    renderExploitLog(state);
    renderEarningsLog(state);
  }

  // dayEnd rendering is handled by showDayEnd/hideDayEnd in input.js
}
