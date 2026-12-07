/**
 * Desktop widgets: timer bar, calendar widget, money display.
 * Everything is "part of the desktop", not floating HUD.
 */
import { COLORS, FONT } from '../../utils/constants.js';
import { LAPTOP } from './laptop.js';
import { DAY_DURATION_MS } from '../state.js';

/**
 * Draw all desktop widgets.
 * @param {object} state
 * @param {CanvasRenderingContext2D} ctx
 */
export function drawHud(state, ctx) {
  drawTimerBar(state, ctx);
  drawCalendarWidget(state, ctx);
  drawMoney(state, ctx);

  if (state.paused) {
    drawPauseOverlay(state, ctx);
  }
}

/** Timer bar — top of desktop, full width, below bezel. */
function drawTimerBar(state, ctx) {
  const L = LAPTOP;
  const x = L.screenX + 8;
  const y = L.screenY + 8;
  const w = L.screenW - 16;
  const barH = 5;
  const pct = Math.max(0, state.dayTimer / DAY_DURATION_MS);

  // Track
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(x, y, w, barH);

  // Fill — green → yellow → red
  const color = pct > 0.5 ? COLORS.green
    : pct > 0.2 ? COLORS.yellow
    : COLORS.magenta;
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * pct, barH);

  // Time text (right of bar)
  const secs = Math.ceil(state.dayTimer / 1000);
  ctx.textAlign = 'right';
  ctx.font = FONT.size(11);
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText(`${secs}s`, x + w, y + barH + 13);
}

/** Calendar widget — small box, top-right of desktop. */
function drawCalendarWidget(state, ctx) {
  const L = LAPTOP;
  const ww = 80;
  const wh = 36;
  const wx = L.screenX + L.screenW - ww - 12;
  const wy = L.screenY + 24;

  // Widget background
  ctx.fillStyle = 'rgba(10, 15, 10, 0.85)';
  ctx.fillRect(wx, wy, ww, wh);
  ctx.strokeStyle = '#2a3a2a';
  ctx.lineWidth = 1;
  ctx.strokeRect(wx, wy, ww, wh);

  // Day number
  ctx.textAlign = 'center';
  ctx.font = FONT.bold(16);
  ctx.fillStyle = COLORS.text;
  ctx.fillText(`DAY ${state.day}`, wx + ww / 2, wy + 24);
}

/** Money — top-left of desktop, below icons area. */
function drawMoney(state, ctx) {
  const L = LAPTOP;
  ctx.textAlign = 'left';
  ctx.font = FONT.bold(18);
  ctx.fillStyle = COLORS.green;
  ctx.fillText(`$${state.money}`, L.screenX + 14, L.screenY + 36);
}

/** Pause overlay. */
function drawPauseOverlay(state, ctx) {
  const L = LAPTOP;
  ctx.textAlign = 'center';
  ctx.font = FONT.bold(24);
  ctx.fillStyle = COLORS.yellow;
  ctx.fillText('⏸ PAUSED', L.screenX + L.screenW / 2, L.screenY + 44);
}
