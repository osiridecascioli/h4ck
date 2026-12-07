import { getConfig } from '../config/config.js';
import { COLORS, FONT, CANVAS } from '../utils/constants.js';
import { roundRect, hitTest } from './render-utils.js';
import { UPGRADE_DEFS, getDailyDetectionDelta, getJobPoolSize } from '../systems/upgrades.js';
import { generateJobs } from '../systems/jobs.js';
import { resetGame } from '../game.js';

const BAR_H = 28;
const BAR_Y = CANVAS.height - BAR_H;

/** Admin abilitato solo su localhost / 127.0.0.1 / file:// */
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0', ''];
const isLocal = typeof location !== 'undefined' && LOCAL_HOSTS.includes(location.hostname);
const admin = { open: isLocal, enabled: isLocal, buttons: [] };

export function toggleAdmin() { if (admin.enabled) admin.open = !admin.open; }
export function isAdminOpen() { return admin.open; }

export function handleAdminClick(state, mx, my) {
  if (!admin.open) return false;
  for (const btn of admin.buttons) {
    if (hitTest(mx, my, btn)) { btn.action(state); return true; }
  }
  return false;
}

export function handleAdminKey(state, key) { return false; }

/** Avanza N giorni con detection. */
function adminAdvanceDays(s, n) {
  for (let i = 0; i < n; i++) {
    s.detection = Math.max(0, s.detection + getDailyDetectionDelta(s.upgrades));
  }
  s.day += n; s.actionsLeft = s.actionsPerDay; s.combo = 0;
  s.jobs = generateJobs(s.day, getJobPoolSize(s.upgrades), s.demoMode);
  s.showDayEnd = false; s.showRig = false; s.hack = null;
}

const ACTIONS = [
  { label: '+$1k', action: (s) => { s.money += 1000; } },
  { label: '+$10k', action: (s) => { s.money += 10000; } },
  { label: 'Day+1', action: (s) => adminAdvanceDays(s, 1) },
  { label: 'Day+5', action: (s) => adminAdvanceDays(s, 5) },
  { label: 'All Upgr', action: (s) => {
    for (const u of UPGRADE_DEFS()) s.upgrades.add(u.id);
    const cfg = getConfig().days;
    s.actionsPerDay = cfg.actionsPerDay.default + 4; s.actionsLeft = s.actionsPerDay;
  }},
  { label: 'Det=0', action: (s) => { s.detection = 0; } },
  { label: 'Reset', action: (s) => { resetGame(s); s.demoMode = false; } },
];

/** Disegna un bottone admin, ritorna la X dopo il bottone. */
function drawBtn(state, ctx, label, action, curX, btnY, btnH, pad, style) {
  const textW = ctx.measureText(label).width;
  const btnW = textW + pad * 2;
  const mx = state.mouse ? state.mouse.x : -1;
  const my = state.mouse ? state.mouse.y : -1;
  const box = { x: curX, y: btnY, w: btnW, h: btnH, action };
  const hovered = hitTest(mx, my, box);

  const bg = style.bg || (hovered ? 'rgba(255,102,0,0.2)' : COLORS.bgLight);
  const border = style.border || (hovered ? '#ff6600' : COLORS.grayDark);
  const text = style.text || (hovered ? '#ff6600' : COLORS.grayLight);

  ctx.fillStyle = bg; roundRect(ctx, curX, btnY, btnW, btnH, 3); ctx.fill();
  ctx.strokeStyle = border; ctx.lineWidth = 1;
  roundRect(ctx, curX, btnY, btnW, btnH, 3); ctx.stroke();
  ctx.fillStyle = text; ctx.textAlign = 'center';
  ctx.fillText(label, curX + btnW / 2, btnY + 14);
  admin.buttons.push(box);
  return curX + btnW + 6;
}

const DEFAULT_STYLE = {};

export function renderAdmin(state, ctx) {
  if (!admin.open) return;

  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  ctx.fillRect(0, BAR_Y, CANVAS.width, BAR_H);
  ctx.strokeStyle = '#ff6600'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, BAR_Y); ctx.lineTo(CANVAS.width, BAR_Y); ctx.stroke();

  admin.buttons = [];
  ctx.font = FONT.size(10);
  ctx.fillStyle = '#ff6600'; ctx.textAlign = 'left';
  ctx.fillText('ADMIN [F2]', 8, BAR_Y + 18);

  let curX = 90;
  const btnH = 20;
  const btnY = BAR_Y + 4;
  const pad = 10;

  for (const a of ACTIONS) {
    curX = drawBtn(state, ctx, a.label, a.action, curX, btnY, btnH, pad, DEFAULT_STYLE);
  }

  // DEMO toggle
  const on = !!state.demoMode;
  const demoStyle = on
    ? { bg: 'rgba(0,255,65,0.15)', border: COLORS.green, text: COLORS.green }
    : DEFAULT_STYLE;
  curX = drawBtn(state, ctx, on ? 'DEMO:ON' : 'DEMO:OFF',
    (s) => { s.demoMode = !s.demoMode; }, curX, btnY, btnH, pad, demoStyle);

  // SOLVE toggle
  const sol = !!state.autoSolve;
  const solStyle = sol
    ? { bg: 'rgba(0,255,65,0.15)', border: COLORS.green, text: COLORS.green }
    : DEFAULT_STYLE;
  drawBtn(state, ctx, sol ? 'SOLVE:ON' : 'SOLVE:OFF',
    (s) => { s.autoSolve = !s.autoSolve; }, curX, btnY, btnH, pad, solStyle);
}
