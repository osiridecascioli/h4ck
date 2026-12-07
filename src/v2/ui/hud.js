/**
 * Desktop widgets: timer bar, calendar widget, wallet window.
 * Everything is a "desktop app" — no floating text.
 */
import { COLORS, FONT } from '../../utils/constants.js';
import { LAPTOP } from './laptop.js';
import { DAY_DURATION_MS } from '../state.js';
import { drawTerminalFrame } from './terminal-win.js';

/**
 * Draw all desktop widgets.
 * @param {object} state
 * @param {CanvasRenderingContext2D} ctx
 */
export function drawHud(state, ctx) {
  drawTimerBar(state, ctx);
  drawCalendarWidget(state, ctx);
  drawWalletWindow(state, ctx);

  if (state.paused) {
    drawPauseOverlay(ctx);
  }
}

/** Timer bar — top of desktop, full width. Seconds on the LEFT. */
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

  // Fill
  const color = pct > 0.5 ? COLORS.green
    : pct > 0.2 ? COLORS.yellow
    : COLORS.magenta;
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * pct, barH);

  // Time text — LEFT side (away from calendar widget)
  const secs = Math.ceil(state.dayTimer / 1000);
  ctx.textAlign = 'left';
  ctx.font = FONT.size(11);
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText(`${secs}s`, x, y + barH + 14);
}

/** Calendar widget — top-right, looks like a desktop app. */
function drawCalendarWidget(state, ctx) {
  const L = LAPTOP;
  const ww = 90;
  const wh = 44;
  const wx = L.screenX + L.screenW - ww - 12;
  const wy = L.screenY + 22;

  // Widget background
  ctx.fillStyle = 'rgba(8, 12, 8, 0.9)';
  ctx.fillRect(wx, wy, ww, wh);
  ctx.strokeStyle = '#2a4a2a';
  ctx.lineWidth = 1;
  ctx.strokeRect(wx, wy, ww, wh);

  // Top accent bar (like a mini title bar)
  ctx.fillStyle = '#1a2a1a';
  ctx.fillRect(wx, wy, ww, 14);

  // Calendar icon + "cal" label
  ctx.font = FONT.size(9);
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.greenDim;
  ctx.fillText('📅 cal', wx + 4, wy + 11);

  // Day number (centered, prominent)
  ctx.textAlign = 'center';
  ctx.font = FONT.bold(18);
  ctx.fillStyle = COLORS.text;
  ctx.fillText(`DAY ${state.day}`, wx + ww / 2, wy + 36);
}

/** Wallet window — small terminal window, below desktop icons. */
function drawWalletWindow(state, ctx) {
  const L = LAPTOP;
  const win = { x: L.screenX + 12, y: L.screenY + 310, w: 130, h: 56, title: 'wallet' };
  drawTerminalFrame(ctx, win, '#1a3a1a');

  // Money amount
  ctx.textAlign = 'center';
  ctx.font = FONT.bold(20);
  ctx.fillStyle = COLORS.green;
  ctx.fillText(`$${state.money}`, win.x + win.w / 2, win.y + 44);
}

/** Pause overlay. */
function drawPauseOverlay(ctx) {
  const L = LAPTOP;
  ctx.textAlign = 'center';
  ctx.font = FONT.bold(24);
  ctx.fillStyle = COLORS.yellow;
  ctx.fillText('⏸ PAUSED', L.screenX + L.screenW / 2, L.screenY + 44);
}
