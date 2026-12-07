/**
 * Hack screen: 3 overlapping terminal windows + symbol prompt + buttons.
 * Back-to-front: exploit_runner → activity_log → hack_session.
 */
import { COLORS, FONT } from '../../utils/constants.js';
import { KEY_MAP } from '../state.js';
import {
  WINS, drawTerminalFrame, drawExploitWindow, drawEarningsWindow,
  drawWalletWindow, TITLE_BAR_H,
} from './terminal-win.js';

const BTN_W = 100;
const BTN_H = 70;
const BTN_GAP = 24;

/**
 * Draw the hack screen (2 windows).
 * @param {object} state
 * @param {CanvasRenderingContext2D} ctx
 */
export function drawHackScreen(state, ctx) {
  // Draw order (back to front): exploit → earnings → wallet → hack_session
  drawExploitWindow(state, ctx);
  drawEarningsWindow(state, ctx);
  drawWalletWindow(state, ctx);

  // hack_session (front, always on top)
  const w = { ...WINS.main, title: `hack_session — ${state.job.name}` };
  drawTerminalFrame(ctx, w, COLORS.greenDim);

  const cx = w.x + w.w / 2;

  // Hack operation text (below title bar)
  if (state.hackOp) {
    ctx.font = FONT.size(12);
    ctx.fillStyle = COLORS.grayLight;
    ctx.textAlign = 'center';
    ctx.fillText(state.hackOp, cx, w.y + TITLE_BAR_H + 24);
  }

  // Current symbol (centered)
  const symbolY = w.y + w.h / 2 - 30;
  if (state.currentSymbol) {
    drawCurrentSymbol(state, ctx, cx, symbolY);
  }

  // Buttons (bottom of main window)
  const btnY = w.y + w.h - BTN_H - 20;
  drawButtons(state, ctx, cx, btnY);
}

/** Draw the main symbol with optional flash effect. */
function drawCurrentSymbol(state, ctx, cx, cy) {
  const hasFlash = state.flash && state.flash.timer > 0;

  if (hasFlash) {
    ctx.shadowColor = COLORS.green;
    ctx.shadowBlur = 30;
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = FONT.bold(72);
  ctx.fillStyle = hasFlash ? COLORS.green : COLORS.text;
  ctx.fillText(state.currentSymbol, cx, cy);

  if (hasFlash && state.flash.reward) {
    ctx.font = FONT.bold(22);
    ctx.fillStyle = COLORS.green;
    ctx.fillText(`+$${state.flash.reward}`, cx, cy - 60);
  }

  ctx.shadowBlur = 0;
  ctx.textBaseline = 'alphabetic';
}

/** Draw the 4 input buttons with visible key labels. */
function drawButtons(state, ctx, cx, y) {
  const totalW = KEY_MAP.length * BTN_W + (KEY_MAP.length - 1) * BTN_GAP;
  const startX = cx - totalW / 2;
  const hintIdx = state.hintActive
    ? KEY_MAP.findIndex((k) => k.symbol === state.currentSymbol)
    : -1;

  state.buttons = [];

  KEY_MAP.forEach((km, i) => {
    const bx = startX + i * (BTN_W + BTN_GAP);
    const isHint = i === hintIdx;

    ctx.fillStyle = isHint ? 'rgba(0,255,65,0.12)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(bx, y, BTN_W, BTN_H);
    ctx.strokeStyle = isHint ? COLORS.green : COLORS.grayDark;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, y, BTN_W, BTN_H);

    // Symbol
    ctx.textAlign = 'center';
    ctx.font = FONT.bold(26);
    ctx.fillStyle = isHint ? COLORS.green : COLORS.textDim;
    ctx.fillText(km.symbol, bx + BTN_W / 2, y + 28);

    // Key label
    ctx.font = FONT.bold(16);
    ctx.fillStyle = COLORS.text;
    ctx.fillText(km.label, bx + BTN_W / 2, y + 56);

    state.buttons.push({ x: bx, y, w: BTN_W, h: BTN_H });
  });
}
