/**
 * Hack screen: symbol prompt, response buttons, operation text, log.
 * Drawn inside the laptop screen area.
 */
import { COLORS, FONT } from '../../utils/constants.js';
import { LAPTOP } from './laptop.js';
import { KEY_MAP } from '../state.js';

const BTN_W = 100;
const BTN_H = 70;
const BTN_GAP = 24;
const LOG_LINE_H = 16;

/** Terminal window geometry. */
export const TERM = {
  x: 0, y: 0, w: 0, h: 0,
};

function computeTerm() {
  const L = LAPTOP;
  TERM.x = L.screenX + 120;
  TERM.y = L.screenY + 80;
  TERM.w = L.screenW - 240;
  TERM.h = L.screenH - 120;
}

/**
 * Draw the rhythm-hack area.
 * @param {object} state
 * @param {CanvasRenderingContext2D} ctx
 */
export function drawHackScreen(state, ctx) {
  computeTerm();
  const cx = LAPTOP.screenX + LAPTOP.screenW / 2;

  // Terminal window
  ctx.fillStyle = 'rgba(0, 10, 5, 0.85)';
  ctx.fillRect(TERM.x, TERM.y, TERM.w, TERM.h);
  ctx.strokeStyle = COLORS.greenDim;
  ctx.lineWidth = 1;
  ctx.strokeRect(TERM.x, TERM.y, TERM.w, TERM.h);

  // Title bar
  ctx.fillStyle = '#0a1a0a';
  ctx.fillRect(TERM.x, TERM.y, TERM.w, 24);
  ctx.font = FONT.size(11);
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.greenDim;
  ctx.fillText('hack_session — bash', TERM.x + 8, TERM.y + 16);

  // Hack operation text (below title bar)
  if (state.hackOp) {
    ctx.font = FONT.size(12);
    ctx.fillStyle = COLORS.grayLight;
    ctx.textAlign = 'center';
    ctx.fillText(state.hackOp, cx, TERM.y + 50);
  }

  // Current symbol
  const symbolY = TERM.y + TERM.h / 2 - 40;
  if (state.currentSymbol) {
    drawCurrentSymbol(state, ctx, cx, symbolY);
  }

  // Buttons (vertically centered in bottom area)
  const btnAreaTop = symbolY + 60;
  const btnAreaBot = TERM.y + TERM.h - 10;
  const btnY = btnAreaTop + (btnAreaBot - btnAreaTop - BTN_H) / 2;
  drawButtons(state, ctx, cx, btnY);

  // Log window (behind terminal, bottom-left of screen)
  drawLog(state, ctx);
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

  // Money flash (variable reward)
  if (hasFlash && state.flash.reward) {
    ctx.font = FONT.bold(22);
    ctx.fillStyle = COLORS.green;
    ctx.fillText(`+$${state.flash.reward}`, cx, cy - 60);
  }

  ctx.shadowBlur = 0;
  ctx.textBaseline = 'alphabetic';
}

/** Draw the 4 input buttons — all identical until pressed. */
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

    // All buttons look the same (fix #2) — only hint differs
    ctx.fillStyle = isHint ? 'rgba(0,255,65,0.12)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(bx, y, BTN_W, BTN_H);
    ctx.strokeStyle = isHint ? COLORS.green : COLORS.grayDark;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, y, BTN_W, BTN_H);

    // Symbol
    ctx.textAlign = 'center';
    ctx.font = FONT.bold(28);
    ctx.fillStyle = isHint ? COLORS.green : COLORS.textDim;
    ctx.fillText(km.symbol, bx + BTN_W / 2, y + 32);

    // Key label
    ctx.font = FONT.size(12);
    ctx.fillStyle = COLORS.gray;
    ctx.fillText(km.label, bx + BTN_W / 2, y + 56);

    state.buttons.push({ x: bx, y, w: BTN_W, h: BTN_H });
  });
}

/** Draw the scrolling log (tail -f). */
function drawLog(state, ctx) {
  const L = LAPTOP;
  const logX = L.screenX + 16;
  const logY = L.screenY + L.screenH - 10 - LOG_LINE_H * 4;
  const lines = state.hackLog.slice(-4);

  ctx.font = FONT.size(10);
  ctx.textAlign = 'left';
  lines.forEach((entry, i) => {
    const alpha = 0.3 + (i / lines.length) * 0.4;
    ctx.fillStyle = `rgba(0,204,51,${alpha})`;
    ctx.fillText(entry.text, logX, logY + i * LOG_LINE_H);
  });
}
