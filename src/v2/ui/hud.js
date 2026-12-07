/**
 * HUD overlay: money, day number, timer bar.
 * Drawn inside the laptop screen area.
 */
import { COLORS, FONT } from '../../utils/constants.js';
import { LAPTOP } from './laptop.js';
import { DAY_DURATION_MS } from '../state.js';

const PAD = 16;

/**
 * Draw the HUD inside the laptop screen.
 * @param {object} state
 * @param {CanvasRenderingContext2D} ctx
 */
export function drawHud(state, ctx) {
  const L = LAPTOP;
  const sx = L.screenX + PAD;
  const sy = L.screenY + PAD;
  const sw = L.screenW - PAD * 2;

  // Money (top-left)
  ctx.textAlign = 'left';
  ctx.font = FONT.bold(20);
  ctx.fillStyle = COLORS.green;
  ctx.fillText(`$${state.money}`, sx, sy + 16);

  // Day (top-right)
  ctx.textAlign = 'right';
  ctx.font = FONT.size(16);
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText(`DAY ${state.day}`, sx + sw, sy + 16);

  // Timer bar (below top line)
  drawTimerBar(state, ctx, sx, sy + 32, sw);

  // Target name
  ctx.textAlign = 'left';
  ctx.font = FONT.size(13);
  ctx.fillStyle = COLORS.grayLight;
  ctx.fillText(`TARGET: ${state.target.name}`, sx, sy + 60);

  // Pause indicator
  if (state.paused) {
    ctx.textAlign = 'center';
    ctx.font = FONT.bold(24);
    ctx.fillStyle = COLORS.yellow;
    ctx.fillText('⏸ PAUSED', L.screenX + L.screenW / 2, sy + 60);
  }
}

/**
 * Draw the countdown timer bar.
 */
function drawTimerBar(state, ctx, x, y, w) {
  const pct = Math.max(0, state.dayTimer / DAY_DURATION_MS);
  const barH = 6;

  // Track
  ctx.fillStyle = COLORS.grayDark;
  ctx.fillRect(x, y, w, barH);

  // Fill — green → yellow → red
  const color = pct > 0.5 ? COLORS.green
    : pct > 0.2 ? COLORS.yellow
    : COLORS.magenta;
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * pct, barH);

  // Time text
  const secs = Math.ceil(state.dayTimer / 1000);
  ctx.textAlign = 'right';
  ctx.font = FONT.size(12);
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText(`${secs}s`, x + w, y + barH + 14);
}
