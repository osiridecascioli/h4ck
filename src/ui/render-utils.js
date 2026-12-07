import { COLORS, FONT } from '../utils/constants.js';

/**
 * Disegna un rettangolo con angoli arrotondati (solo path).
 */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Disegna un bottone e restituisce la hitbox.
 * @returns {{ x: number, y: number, w: number, h: number }}
 */
export function drawButton(ctx, text, cx, cy, w, h, color) {
  const x = cx - w / 2;
  const y = cy - h / 2;
  ctx.fillStyle = COLORS.bgLight;
  roundRect(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = color || COLORS.green;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 4);
  ctx.stroke();
  ctx.fillStyle = color || COLORS.green;
  ctx.font = FONT.bold(16);
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, cy + 5);
  return { x, y, w, h };
}

/**
 * Disegna sfondo + scanlines.
 */
export function drawBackground(ctx, W, H) {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.015)';
  for (let y = 0; y < H; y += 3) {
    ctx.fillRect(0, y, W, 1);
  }
}

/**
 * Verifica se un punto è dentro una hitbox.
 */
export function hitTest(mx, my, box) {
  return box && mx >= box.x && mx <= box.x + box.w && my >= box.y && my <= box.y + box.h;
}

/**
 * Controlla se il mouse dello state è sopra un box.
 */
export function isHovered(state, box) {
  return state.mouse && hitTest(state.mouse.x, state.mouse.y, box);
}
