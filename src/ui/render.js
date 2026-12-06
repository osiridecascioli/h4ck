/**
 * Render coordinator — chiama i sotto-moduli per ogni area dello schermo.
 */
import { COLORS, FONT, CANVAS, LAYOUT, TIMING } from '../utils/constants.js';
import { VERSION } from '../version.js';
import { renderAdmin } from './admin-panel.js';
import { renderSkillTree } from './skill-tree.js';
import { drawHud, drawRig } from './render-hud.js';
import { drawTargets } from './render-targets.js';
import { drawPattern } from './render-pattern.js';
import { drawDayEndOverlay, drawGameOver } from './render-day-end.js';
import { drawEnding } from './render-ending.js';
import { showReportButton, hideReportButton } from './report.js';

const L = LAYOUT;

/** Render completo — schermo unico, left + right. */
export function render(state, ctx) {
  const W = CANVAS.width;
  const H = CANVAS.height;

  ctx.save();
  if (state.shakeTime > 0) {
    const i = (state.shakeTime / TIMING.shakeDecay) * 6;
    ctx.translate((Math.random() - 0.5) * i * 2, (Math.random() - 0.5) * i * 2);
  }

  // Flash overlay
  if (state.flash) {
    const a = state.flash.time / TIMING.flashDuration * 0.12;
    ctx.fillStyle = state.flash.color === 'green'
      ? `rgba(0,255,65,${a})` : `rgba(255,0,64,${a})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Sfondo
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.015)';
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);

  // Divider
  ctx.fillStyle = COLORS.grayDark;
  ctx.fillRect(L.dividerX - 1, 0, 2, H);

  // Left panel
  drawHud(state, ctx);
  drawTargets(state, ctx, H);
  drawRig(state, ctx, 15, L.leftW - 30);

  // Right panel
  drawPattern(state, ctx, H);

  // Effects
  drawEffects(state, ctx);

  // Overlays
  if (state.finaleComplete) { drawEnding(state, ctx, W, H); }
  else if (state.showDayEnd) drawDayEndOverlay(state, ctx, W, H);
  if (state.showSkillTree) renderSkillTree(state, ctx);
  if (state.gameOver) drawGameOver(state, ctx, W, H);

  // Version tag — angolo basso destra
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  ctx.textAlign = 'right';
  ctx.fillText(VERSION, W - 10, H - 10);

  renderAdmin(state, ctx);

  // Report button — solo a fine partita
  if (state.finaleComplete || state.gameOver) showReportButton(state);
  else hideReportButton();

  ctx.restore();
}

/** Flying text effects. */
function drawEffects(state, ctx) {
  for (const e of state.effects) {
    ctx.globalAlpha = e.alpha;
    ctx.fillStyle = COLORS[e.color] || e.color;
    ctx.font = FONT.bold(22);
    ctx.textAlign = 'center';
    ctx.fillText(e.text, e.x, e.y);
  }
  ctx.globalAlpha = 1;
}
