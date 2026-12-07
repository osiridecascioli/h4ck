/**
 * Terminal window drawing utility + background windows.
 * Three overlapping windows create the "hacker desktop" look.
 *
 * Layout: icons at left (x~240), HUD at top (~80px).
 * Background windows stay center-right, below HUD zone.
 */
import { COLORS, FONT } from '../../utils/constants.js';

const LINE_H = 15;
const TITLE_H = 22;

/**
 * Window positions (back-to-front draw order).
 * exploit + log start at x>=310 (clear of icons) and y>=170 (clear of HUD).
 * main window is taller and starts higher (HUD overlays on top).
 */
export const WINS = {
  exploit: { x: 310, y: 170, w: 300, h: 230, title: 'exploit_runner' },
  log:     { x: 340, y: 270, w: 370, h: 220, title: 'activity_log' },
  main:    { x: 420, y: 100, w: 500, h: 390, title: 'hack_session — bash' },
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
  ctx.font = FONT.size(10);
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.greenDim;
  ctx.fillText(win.title, win.x + 8, win.y + 15);

  // Window buttons (decorative circles)
  const btnY = win.y + 7;
  const btnX = win.x + win.w - 36;
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#555';
    ctx.beginPath();
    ctx.arc(btnX + i * 12, btnY, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draw the exploit_runner background window.
 * Text at uniform opacity — readable at a glance, not competing.
 */
export function drawExploitWindow(state, ctx) {
  const w = WINS.exploit;
  drawTerminalFrame(ctx, w, '#1a2a1a');

  const lines = state.exploitLog.slice(-12);
  ctx.font = FONT.size(9);
  ctx.textAlign = 'left';
  const startY = w.y + TITLE_H + 12;

  // Uniform opacity — no gradient, clearly visible as flavour text
  ctx.fillStyle = 'rgba(0,180,60,0.55)';
  lines.forEach((entry, i) => {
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

  // Slight fade on older lines, newest fully visible
  lines.forEach((entry, i) => {
    const alpha = 0.4 + (i / Math.max(lines.length - 1, 1)) * 0.5;
    ctx.fillStyle = `rgba(0,204,51,${alpha})`;
    ctx.fillText(entry.text, w.x + 8, startY + i * LINE_H);
  });
}

/** Title bar height constant. */
export const TITLE_BAR_H = TITLE_H;
