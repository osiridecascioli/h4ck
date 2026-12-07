/**
 * Hack screen: current symbol + 4 clickable buttons.
 * Drawn inside the laptop screen area.
 */
import { COLORS, FONT } from '../../utils/constants.js';
import { LAPTOP } from './laptop.js';
import { KEY_MAP } from '../state.js';

const BTN_W = 100;
const BTN_H = 70;
const BTN_GAP = 24;

/**
 * Draw the rhythm-hack area: big symbol + response buttons.
 * Also populates state.buttons with hitboxes for click handling.
 * @param {object} state
 * @param {CanvasRenderingContext2D} ctx
 */
export function drawHackScreen(state, ctx) {
  const L = LAPTOP;
  const cx = L.screenX + L.screenW / 2;
  const cy = L.screenY + L.screenH / 2 - 20;

  // Terminal window background
  const termX = L.screenX + 120;
  const termY = L.screenY + 80;
  const termW = L.screenW - 240;
  const termH = L.screenH - 120;
  ctx.fillStyle = 'rgba(0, 10, 5, 0.85)';
  ctx.fillRect(termX, termY, termW, termH);
  ctx.strokeStyle = COLORS.greenDim;
  ctx.lineWidth = 1;
  ctx.strokeRect(termX, termY, termW, termH);

  // Terminal title bar
  ctx.fillStyle = '#0a1a0a';
  ctx.fillRect(termX, termY, termW, 24);
  ctx.font = FONT.size(11);
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.greenDim;
  ctx.fillText('hack_session — bash', termX + 8, termY + 16);

  // Current symbol (big, centered)
  if (state.currentSymbol) {
    drawCurrentSymbol(state, ctx, cx, cy);
  }

  // Response buttons (bottom of terminal)
  drawButtons(state, ctx, cx, termY + termH - 90);
}

/** Draw the main symbol with optional flash effect. */
function drawCurrentSymbol(state, ctx, cx, cy) {
  const hasFlash = state.flash && state.flash.timer > 0;

  // Flash glow
  if (hasFlash) {
    ctx.shadowColor = COLORS.green;
    ctx.shadowBlur = 30;
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = FONT.bold(72);
  ctx.fillStyle = hasFlash ? COLORS.green : COLORS.text;
  ctx.fillText(state.currentSymbol, cx, cy);

  // Money flash text
  if (hasFlash) {
    ctx.font = FONT.bold(22);
    ctx.fillStyle = COLORS.green;
    ctx.fillText('+$50', cx, cy - 60);
  }

  ctx.shadowBlur = 0;
  ctx.textBaseline = 'alphabetic';
}

/** Draw the 4 input buttons and store hitboxes in state. */
function drawButtons(state, ctx, cx, y) {
  const totalW = KEY_MAP.length * BTN_W + (KEY_MAP.length - 1) * BTN_GAP;
  const startX = cx - totalW / 2;

  state.buttons = [];

  KEY_MAP.forEach((km, i) => {
    const bx = startX + i * (BTN_W + BTN_GAP);
    const isActive = km.symbol === state.currentSymbol;

    // Button background
    ctx.fillStyle = isActive ? 'rgba(0,255,65,0.12)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(bx, y, BTN_W, BTN_H);
    ctx.strokeStyle = isActive ? COLORS.green : COLORS.grayDark;
    ctx.lineWidth = isActive ? 2 : 1;
    ctx.strokeRect(bx, y, BTN_W, BTN_H);

    // Symbol
    ctx.textAlign = 'center';
    ctx.font = FONT.bold(28);
    ctx.fillStyle = isActive ? COLORS.green : COLORS.textDim;
    ctx.fillText(km.symbol, bx + BTN_W / 2, y + 32);

    // Key label
    ctx.font = FONT.size(12);
    ctx.fillStyle = COLORS.gray;
    ctx.fillText(km.label, bx + BTN_W / 2, y + 56);

    // Store hitbox
    state.buttons.push({ x: bx, y, w: BTN_W, h: BTN_H });
  });
}
