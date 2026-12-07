/**
 * Terminal window drawing utility.
 * 4 windows drawn back-to-front:
 *   exploit_runner → activity_log → wallet → hack_session
 */
import { COLORS, FONT } from '../../utils/constants.js';

const LINE_H = 14;
const TITLE_H = 22;

/**
 * Window positions (final layout).
 * exploit: left, cuts desktop icons in half, tall.
 * earnings: right, sticks out past hack_session.
 * wallet: bottom-right, corner hidden by hack_session.
 * main: center, largest, always in front.
 */
export const WINS = {
  exploit:  { x: 228, y: 78,  w: 360, h: 440, title: 'exploit_runner' },
  earnings: { x: 770, y: 72,  w: 300, h: 450, title: 'activity_log' },
  wallet:   { x: 910, y: 484, w: 150, h: 56,  title: 'wallet' },
  main:     { x: 310, y: 85,  w: 640, h: 420, title: '' },
};

/**
 * Draw a terminal window frame.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} win - { x, y, w, h, title }
 * @param {string} [borderColor]
 */
export function drawTerminalFrame(ctx, win, borderColor = '#1a3a1a') {
  ctx.fillStyle = 'rgba(2, 8, 4, 0.92)';
  ctx.fillRect(win.x, win.y, win.w, win.h);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1;
  ctx.strokeRect(win.x, win.y, win.w, win.h);

  // Title bar
  ctx.fillStyle = '#0a1a0a';
  ctx.fillRect(win.x, win.y, win.w, TITLE_H);
  ctx.strokeStyle = borderColor;
  ctx.strokeRect(win.x, win.y, win.w, TITLE_H);

  if (win.title) {
    ctx.font = FONT.size(10);
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.greenDim;
    ctx.fillText(win.title, win.x + 8, win.y + 15);
  }

  // Decorative window buttons
  const btnY = win.y + 7;
  const btnX = win.x + win.w - 36;
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#555';
    ctx.beginPath();
    ctx.arc(btnX + i * 12, btnY, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Draw the exploit_runner window (technobabble, back-left). */
export function drawExploitWindow(state, ctx) {
  const w = WINS.exploit;
  drawTerminalFrame(ctx, w, '#1a3020');

  const lines = state.exploitLog.slice(-28);
  ctx.font = FONT.size(9);
  ctx.textAlign = 'left';
  const startY = w.y + TITLE_H + 12;

  ctx.fillStyle = 'rgba(0,190,55,0.55)';
  lines.forEach((entry, i) => {
    ctx.fillText(entry.text, w.x + 6, startY + i * LINE_H);
  });
}

/** Draw the activity_log window (earnings, back-right). */
export function drawEarningsWindow(state, ctx) {
  const w = WINS.earnings;
  drawTerminalFrame(ctx, w, '#1a3020');

  const lines = state.earningsLog.slice(-28);
  ctx.font = FONT.size(10);
  ctx.textAlign = 'left';
  const startY = w.y + TITLE_H + 14;

  lines.forEach((entry, i) => {
    ctx.fillStyle = COLORS.green;
    ctx.fillText(entry.text, w.x + 6, startY + i * LINE_H);
  });
}

/** Draw the wallet window (bottom-right, small). */
export function drawWalletWindow(state, ctx) {
  const w = WINS.wallet;
  drawTerminalFrame(ctx, w, '#1a3a1a');

  ctx.textAlign = 'center';
  ctx.font = FONT.bold(20);
  ctx.fillStyle = COLORS.green;
  ctx.fillText(`$${state.money}`, w.x + w.w / 2, w.y + 44);
}

/** Title bar height constant. */
export const TITLE_BAR_H = TITLE_H;
