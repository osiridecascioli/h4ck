/**
 * Laptop frame — visual container for the hack screen.
 * Draws a laptop shape: screen area + keyboard/base below.
 */
import { COLORS, CANVAS } from '../../utils/constants.js';

const CW = CANVAS.width;
const CH = CANVAS.height;

/** Laptop geometry (centered, leaves room for ticker at bottom). */
export const LAPTOP = {
  // Screen (inner area where gameplay happens)
  screenX: 200,
  screenY: 50,
  screenW: 880,
  screenH: 500,
  // Bezel around screen
  bezelPad: 12,
  // Keyboard/base below screen
  baseY: 562,     // screenY + screenH + bezelPad
  baseH: 80,
  // Corner radius
  radius: 14,
};

/** Draw the laptop frame (bezel + keyboard base). */
export function drawLaptop(ctx) {
  const L = LAPTOP;
  const bx = L.screenX - L.bezelPad;
  const by = L.screenY - L.bezelPad;
  const bw = L.screenW + L.bezelPad * 2;
  const bh = L.screenH + L.bezelPad * 2;

  // Screen bezel (dark gray rounded rect)
  ctx.fillStyle = '#1a1a1a';
  drawRoundRect(ctx, bx, by, bw, bh, L.radius);
  ctx.fill();

  // Screen border (subtle)
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 2;
  drawRoundRect(ctx, bx, by, bw, bh, L.radius);
  ctx.stroke();

  // Screen background (dark terminal)
  ctx.fillStyle = '#050510';
  ctx.fillRect(L.screenX, L.screenY, L.screenW, L.screenH);

  // Keyboard base
  const kbX = bx - 30;
  const kbW = bw + 60;
  ctx.fillStyle = '#141414';
  drawRoundRect(ctx, kbX, L.baseY, kbW, L.baseH, 8);
  ctx.fill();
  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = 1;
  drawRoundRect(ctx, kbX, L.baseY, kbW, L.baseH, 8);
  ctx.stroke();

  // Keyboard keys hint (decorative)
  drawKeyboardHint(ctx, kbX + 60, L.baseY + 15, kbW - 120);
}

/** Draw decorative keyboard lines. */
function drawKeyboardHint(ctx, x, y, w) {
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 1;
  for (let row = 0; row < 3; row++) {
    const ry = y + row * 18;
    ctx.beginPath();
    ctx.moveTo(x, ry);
    ctx.lineTo(x + w, ry);
    ctx.stroke();
  }
}

/** Desktop icons (decorative, non-interactive). */
export function drawDesktopIcons(ctx) {
  const L = LAPTOP;
  const icons = ['📁', '📄', '🔒', '📡'];
  ctx.font = '18px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.grayDark;
  icons.forEach((icon, i) => {
    const ix = L.screenX + 40;
    const iy = L.screenY + 40 + i * 50;
    ctx.fillText(icon, ix, iy);
  });
}

/** Utility: trace a rounded rect path. */
function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}
