/**
 * V2 Admin console — minimal debug panel (top-right).
 * Pause + Hint buttons only.
 */
import { COLORS, FONT, CANVAS } from '../../utils/constants.js';

const BAR_W = 240;
const BAR_H = 28;
const BAR_X = CANVAS.width - BAR_W;
const BAR_Y = 0;
const BTN_H = 20;
const BTN_Y = BAR_Y + 4;
const PAD = 8;

/** Admin enabled only on localhost. */
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0', ''];
const isLocal = typeof location !== 'undefined'
  && LOCAL_HOSTS.includes(location.hostname);

const admin = { open: isLocal, enabled: isLocal, buttons: [] };

/** Toggle admin panel visibility (F2). */
export function toggleAdminV2() {
  if (admin.enabled) admin.open = !admin.open;
}

/** Check if admin panel is open. */
export function isAdminOpenV2() { return admin.open; }

/** Handle click on admin buttons. Returns true if consumed. */
export function handleAdminClickV2(state, mx, my) {
  if (!admin.open) return false;
  for (const btn of admin.buttons) {
    if (mx >= btn.x && mx <= btn.x + btn.w
      && my >= btn.y && my <= btn.y + btn.h) {
      btn.action(state);
      return true;
    }
  }
  return false;
}

/** Render the admin bar (top-right). */
export function renderAdminV2(state, ctx) {
  if (!admin.open) return;

  // Bar background
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  ctx.fillRect(BAR_X, BAR_Y, BAR_W, BAR_H);
  ctx.strokeStyle = '#ff6600';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(BAR_X, BAR_Y + BAR_H);
  ctx.lineTo(CANVAS.width, BAR_Y + BAR_H);
  ctx.stroke();

  admin.buttons = [];
  ctx.font = FONT.size(10);

  // Label
  ctx.fillStyle = '#ff6600';
  ctx.textAlign = 'left';
  ctx.fillText('ADMIN', BAR_X + 8, BAR_Y + 18);

  let curX = BAR_X + 56;

  // Pause toggle
  curX = drawAdminBtn(state, ctx, state.paused ? 'PLAY' : 'PAUSE',
    (s) => { s.paused = !s.paused; }, curX, state.paused);

  // Hint toggle
  drawAdminBtn(state, ctx, state.hintActive ? 'HINT:ON' : 'HINT',
    (s) => { s.hintActive = !s.hintActive; }, curX, state.hintActive);
}

/** Draw a single admin button. Returns next X position. */
function drawAdminBtn(state, ctx, label, action, x, active) {
  ctx.font = FONT.size(10);
  const textW = ctx.measureText(label).width;
  const btnW = textW + PAD * 2;
  const mx = state.mouse ? state.mouse.x : -1;
  const my = state.mouse ? state.mouse.y : -1;
  const box = { x, y: BTN_Y, w: btnW, h: BTN_H, action };
  const hovered = mx >= x && mx <= x + btnW && my >= BTN_Y && my <= BTN_Y + BTN_H;

  const bg = active ? 'rgba(0,255,65,0.15)' : (hovered ? 'rgba(255,102,0,0.2)' : COLORS.bgLight);
  const border = active ? COLORS.green : (hovered ? '#ff6600' : COLORS.grayDark);
  const color = active ? COLORS.green : (hovered ? '#ff6600' : COLORS.grayLight);

  ctx.fillStyle = bg;
  ctx.fillRect(x, BTN_Y, btnW, BTN_H);
  ctx.strokeStyle = border;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, BTN_Y, btnW, BTN_H);

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + btnW / 2, BTN_Y + 14);

  admin.buttons.push(box);
  return x + btnW + 6;
}
