import { COLORS, FONT, CANVAS } from '../utils/constants.js';
import { roundRect, hitTest } from './render-utils.js';
import { UPGRADE_DEFS } from '../systems/upgrades.js';
import { generateTargets } from '../systems/targets.js';

const BAR_H = 28;
const BAR_Y = CANVAS.height - BAR_H;

const admin = {
  open: true,
  buttons: [],
};

export function toggleAdmin() {
  admin.open = !admin.open;
}

export function isAdminOpen() {
  return admin.open;
}

export function handleAdminClick(state, mx, my) {
  if (!admin.open) return false;
  for (const btn of admin.buttons) {
    if (hitTest(mx, my, btn)) {
      btn.action(state);
      return true;
    }
  }
  return false;
}

export function handleAdminKey(state, key) {
  return false;
}

const ACTIONS = [
  { label: '+$5k', action: (s) => { s.money += 5000; } },
  { label: '+$50k', action: (s) => { s.money += 50000; } },
  { label: 'Day+1', action: (s) => {
    s.day += 1; s.actionsLeft = s.actionsPerDay; s.combo = 0;
    s.targets = generateTargets(); s.showDayEnd = false; s.hack = null;
  }},
  { label: 'Day+5', action: (s) => {
    s.day += 5; s.actionsLeft = s.actionsPerDay; s.combo = 0;
    s.targets = generateTargets(); s.showDayEnd = false; s.hack = null;
  }},
  { label: 'All Upgr', action: (s) => {
    for (const u of UPGRADE_DEFS) s.upgrades.add(u.id);
    // RAM totale: +1 +1 +2 = 4 extra
    s.actionsPerDay = 3 + 4;
    s.actionsLeft = s.actionsPerDay;
  }},
  { label: 'Det=0', action: (s) => { s.detection = 0; } },
  { label: 'Reset', action: (s) => {
    s.money = 0; s.day = 1; s.actionsLeft = 3; s.actionsPerDay = 3;
    s.combo = 0; s.detection = 0; s.upgrades.clear();
    s.targets = generateTargets(); s.showDayEnd = false;
    s.showSkillTree = false; s.gameOver = false;
    s.hack = null; s.effects = [];
  }},
];

export function renderAdmin(state, ctx) {
  if (!admin.open) return;

  // Barra in basso
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  ctx.fillRect(0, BAR_Y, CANVAS.width, BAR_H);
  ctx.strokeStyle = '#ff6600';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, BAR_Y);
  ctx.lineTo(CANVAS.width, BAR_Y);
  ctx.stroke();

  admin.buttons = [];
  ctx.font = FONT.size(10);

  // Label
  ctx.fillStyle = '#ff6600';
  ctx.textAlign = 'left';
  ctx.fillText('ADMIN [F2]', 8, BAR_Y + 18);

  // Bottoni inline
  let curX = 90;
  const btnH = 20;
  const btnY = BAR_Y + 4;
  const pad = 10; // padding orizzontale dentro il bottone
  const gap = 6;

  for (const a of ACTIONS) {
    const textW = ctx.measureText(a.label).width;
    const btnW = textW + pad * 2;
    const box = { x: curX, y: btnY, w: btnW, h: btnH, action: a.action };

    const hovered = hitTest(
      state.mouse ? state.mouse.x : -1,
      state.mouse ? state.mouse.y : -1,
      box
    );

    ctx.fillStyle = hovered ? 'rgba(255,102,0,0.2)' : COLORS.bgLight;
    roundRect(ctx, curX, btnY, btnW, btnH, 3);
    ctx.fill();
    ctx.strokeStyle = hovered ? '#ff6600' : COLORS.grayDark;
    ctx.lineWidth = 1;
    roundRect(ctx, curX, btnY, btnW, btnH, 3);
    ctx.stroke();

    ctx.fillStyle = hovered ? '#ff6600' : COLORS.grayLight;
    ctx.textAlign = 'center';
    ctx.fillText(a.label, curX + btnW / 2, btnY + 14);

    admin.buttons.push(box);
    curX += btnW + gap;
  }
}
