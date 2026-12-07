/**
 * V2 game loop logic: update + render dispatcher by phase.
 */
import { updateSplash, drawSplash } from '../ui/render-splash.js';
import { updateTicker, drawTicker } from '../ui/render-ticker.js';
import { updateDay } from './day.js';
import { flushLogLine } from './rhythm.js';

const LOG_INTERVAL = 250; // ms between log lines
import { drawLaptop, drawDesktopIcons } from './ui/laptop.js';
import { drawHud } from './ui/hud.js';
import { drawHackScreen } from './ui/hack-screen.js';
import { drawDayEnd } from './ui/day-end.js';
import { renderAdminV2 } from './ui/admin.js';
import { COLORS, CANVAS } from '../utils/constants.js';

/**
 * Update v2 game state.
 * @param {object} state
 * @param {number} dt - ms since last frame
 */
export function updateV2(state, dt) {
  // Ticker always updates
  updateTicker(state.ticker, dt);

  if (state.phase === 'splash') {
    updateSplash(state.splash, dt);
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
 * Render v2 game.
 * @param {object} state
 * @param {CanvasRenderingContext2D} ctx
 */
export function renderV2(state, ctx) {
  // Clear
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);

  if (state.phase === 'splash') {
    drawSplash(state.splash, ctx);
    return;
  }

  // Laptop frame + desktop icons (drawn before windows so they peek behind)
  drawLaptop(ctx);
  drawDesktopIcons(ctx);

  if (state.phase === 'gameplay') {
    drawHackScreen(state, ctx);
    drawHud(state, ctx); // HUD on top of everything
  }

  if (state.phase === 'dayEnd') {
    drawDayEnd(state, ctx);
  }

  // Ticker always on top
  drawTicker(state, ctx);

  // Admin overlay (topmost)
  renderAdminV2(state, ctx);
}
