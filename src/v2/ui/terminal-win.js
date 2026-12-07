/**
 * Terminal window drawing utility.
 * Three windows: exploit_runner (left, behind) + activity_log (right, behind)
 *              + hack_session (center, front).
 */
import { COLORS, FONT } from '../../utils/constants.js';

const LINE_H = 14;
const TITLE_H = 22;

/**
 * Window positions.
 * exploit: left, partially covers desktop icons, doesn't touch bottom.
 * earnings: right of hack_session, behind it.
 * main: center, largest, in front. 15% wider than before.
 */
export const WINS = {
  exploit:  { x: 215, y: 180, w: 350, h: 310, title: 'exploit_runner' },
  earnings: { x: 800, y: 150, w: 260, h: 320, title: 'activity_log' },
  main:     { x: 340, y: 100, w: 575, h: 390, title: '' },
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

  // Title text
  if (win.title) {
    ctx.font = FONT.size(10);
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.greenDim;
    ctx.fillText(win.title, win.x + 8, win.y + 15);
  }

  // Window buttons (decorative)
  const btnY = win.y + 7;
  const btnX = win.x + win.w - 36;
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#555';
    ctx.beginPath();
    ctx.arc(btnX + i * 12, btnY, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Draw the exploit_runner window (technobabble, left-center). */
export function drawExploitWindow(state, ctx) {
  const w = WINS.exploit;
  drawTerminalFrame(ctx, w, '#1a3020');

  const lines = state.exploitLog.slice(-20);
  ctx.font = FONT.size(9);
  ctx.textAlign = 'left';
  const startY = w.y + TITLE_H + 12;

  ctx.fillStyle = 'rgba(0,190,55,0.55)';
  lines.forEach((entry, i) => {
    ctx.fillText(entry.text, w.x + 6, startY + i * LINE_H);
  });
}

/** Draw the activity_log window (earnings, right side). */
export function drawEarningsWindow(state, ctx) {
  const w = WINS.earnings;
  drawTerminalFrame(ctx, w, '#1a2a3a');

  const lines = state.earningsLog.slice(-18);
  ctx.font = FONT.size(10);
  ctx.textAlign = 'left';
  const startY = w.y + TITLE_H + 14;

  lines.forEach((entry, i) => {
    ctx.fillStyle = COLORS.green;
    ctx.fillText(entry.text, w.x + 6, startY + i * LINE_H);
  });
}

/** Title bar height constant. */
export const TITLE_BAR_H = TITLE_H;
