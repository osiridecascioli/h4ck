import { COLORS, FONT, CANVAS } from '../utils/constants.js';
import { roundRect, hitTest } from './render-utils.js';
import { UPGRADE_DEFS } from '../systems/upgrades.js';
import { generateTargets } from '../systems/targets.js';

const PANEL_W = 220;
const PANEL_H = 280;
const PANEL_X = CANVAS.width - PANEL_W - 10;
const PANEL_Y = 10;

/** Stato interno del pannello admin. */
const admin = {
  open: true,
  buttons: [],
};

/** Toggle visibilità. */
export function toggleAdmin() {
  admin.open = !admin.open;
}

/** Il pannello è aperto? */
export function isAdminOpen() {
  return admin.open;
}

/** Gestisce click sul pannello. Restituisce true se il click è stato consumato. */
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

/** Gestisce input tastiera admin. Restituisce true se consumato. */
export function handleAdminKey(state, key) {
  if (!admin.open) return false;
  // Nessun keybinding specifico per ora
  return false;
}

/** Render del pannello admin. */
export function renderAdmin(state, ctx) {
  if (!admin.open) return;

  const x = PANEL_X;
  const y = PANEL_Y;

  // Sfondo
  ctx.fillStyle = 'rgba(0,0,0,0.9)';
  roundRect(ctx, x, y, PANEL_W, PANEL_H, 6);
  ctx.fill();
  ctx.strokeStyle = '#ff6600';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, PANEL_W, PANEL_H, 6);
  ctx.stroke();

  // Header
  ctx.fillStyle = '#ff6600';
  ctx.font = FONT.bold(12);
  ctx.textAlign = 'center';
  ctx.fillText('ADMIN [ ` ]', x + PANEL_W / 2, y + 20);

  // Bottoni
  admin.buttons = [];
  const btnW = PANEL_W - 24;
  const btnH = 30;
  const gap = 8;
  const startY = y + 38;

  const actions = [
    { label: '+ $5000', action: (s) => { s.money += 5000; } },
    { label: '+ $50000', action: (s) => { s.money += 50000; } },
    { label: 'Skip to Day +1', action: (s) => {
      s.day += 1;
      s.actionsLeft = s.actionsPerDay;
      s.combo = 0;
      s.targets = generateTargets();
      s.showDayEnd = false;
      s.hack = null;
    }},
    { label: 'Skip to Day +5', action: (s) => {
      s.day += 5;
      s.actionsLeft = s.actionsPerDay;
      s.combo = 0;
      s.targets = generateTargets();
      s.showDayEnd = false;
      s.hack = null;
    }},
    { label: 'Unlock All Upgrades', action: (s) => {
      for (const u of UPGRADE_DEFS) {
        s.upgrades.add(u.id);
      }
      // Applica effetti RAM
      const ramCount = UPGRADE_DEFS.filter((u) => u.id.startsWith('ram') && !s.upgrades.has(u.id)).length;
      s.actionsPerDay = 3 + UPGRADE_DEFS.filter((u) => u.id === 'ram_v2').length;
      s.actionsLeft = s.actionsPerDay;
    }},
    { label: 'Reset Game', action: (s) => {
      s.money = 0;
      s.day = 1;
      s.actionsLeft = 3;
      s.actionsPerDay = 3;
      s.combo = 0;
      s.upgrades.clear();
      s.targets = generateTargets();
      s.showDayEnd = false;
      s.hack = null;
      s.effects = [];
    }},
  ];

  for (let i = 0; i < actions.length; i++) {
    const a = actions[i];
    const bx = x + 12;
    const by = startY + i * (btnH + gap);
    const box = { x: bx, y: by, w: btnW, h: btnH, action: a.action };

    const hovered = hitTest(
      state.mouse ? state.mouse.x : -1,
      state.mouse ? state.mouse.y : -1,
      box
    );

    ctx.fillStyle = hovered ? 'rgba(255,102,0,0.15)' : COLORS.bgLight;
    roundRect(ctx, bx, by, btnW, btnH, 3);
    ctx.fill();
    ctx.strokeStyle = hovered ? '#ff6600' : COLORS.grayDark;
    ctx.lineWidth = 1;
    roundRect(ctx, bx, by, btnW, btnH, 3);
    ctx.stroke();

    ctx.fillStyle = hovered ? '#ff6600' : COLORS.grayLight;
    ctx.font = FONT.size(11);
    ctx.textAlign = 'center';
    ctx.fillText(a.label, bx + btnW / 2, by + btnH / 2 + 4);

    admin.buttons.push(box);
  }
}
