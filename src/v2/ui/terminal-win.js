/**
 * Terminal window drawing utility + background windows.
 * Three overlapping windows create the "hacker desktop" look.
 */
import { COLORS, FONT } from '../../utils/constants.js';
import { LAPTOP } from './laptop.js';

const LINE_H = 15;
const TITLE_H = 22;

/** Window positions (back-to-front draw order). */
export const WINS = {
  exploit: { x: 210, y: 65, w: 320, h: 260, title: 'exploit_runner' },
  log:     { x: 230, y: 210, w: 400, h: 260, title: 'activity_log' },
  main:    { x: 400, y: 90, w: 500, h: 400, title: 'hack_session — bash' },
};

/**
 * Draw a terminal window frame.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} win - { x, y, w, h, title }
 * @param {string} [borderColor] - border color override
 */
export function drawTerminalFrame(ctx, win, borderColor = '#1a3a1a') {
  // Window body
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
  ctx.font = FONT.size(10);
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.greenDim;
  ctx.fillText(win.title, win.x + 8, win.y + 15);

  // Window buttons (decorative)
  const btnY = win.y + 7;
  const btnX = win.x + win.w - 36;
  ['#555', '#555', '#555'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(btnX + i * 12, btnY, 3, 0, Math.PI * 2);
    ctx.fill();
  });
}

/** Draw the exploit_runner background window. */
export function drawExploitWindow(state, ctx) {
  const w = WINS.exploit;
  drawTerminalFrame(ctx, w, '#1a2a1a');

  const lines = state.exploitLog.slice(-12);
  ctx.font = FONT.size(9);
  ctx.textAlign = 'left';
  const startY = w.y + TITLE_H + 12;

  lines.forEach((entry, i) => {
    const alpha = 0.15 + (i / lines.length) * 0.35;
    ctx.fillStyle = `rgba(0,180,40,${alpha})`;
    ctx.fillText(entry.text, w.x + 8, startY + i * LINE_H);
  });
}

/** Draw the activity_log window. */
export function drawLogWindow(state, ctx) {
  const w = WINS.log;
  drawTerminalFrame(ctx, w, '#1a3020');

  const lines = state.hackLog.slice(-12);
  ctx.font = FONT.size(10);
  ctx.textAlign = 'left';
  const startY = w.y + TITLE_H + 14;

  lines.forEach((entry, i) => {
    const alpha = 0.25 + (i / lines.length) * 0.55;
    ctx.fillStyle = `rgba(0,204,51,${alpha})`;
    ctx.fillText(entry.text, w.x + 8, startY + i * LINE_H);
  });
}

/** Content height of terminal title bar. */
export const TITLE_BAR_H = TITLE_H;
