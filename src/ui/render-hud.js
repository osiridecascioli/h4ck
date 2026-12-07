/**
 * HUD rendering: day, money, actions, detection, combo, rig status.
 */
import { COLORS, FONT, LAYOUT } from '../utils/constants.js';
import { hitTest } from './render-utils.js';
import { getDetectionMax, getUnlockedCategories } from '../systems/upgrades.js';
import { t } from '../config/i18n/i18n.js';

const L = LAYOUT;

/** Disegna l'HUD nella parte alta del pannello sinistro. */
export function drawHud(state, ctx) {
  const x0 = 20;

  // Day header
  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(22);
  ctx.textAlign = 'center';
  ctx.fillText(`${t('hud.day')} ${state.day}`, L.leftW / 2, 42);

  // Demo mode indicator
  if (state.demoMode) {
    ctx.fillStyle = COLORS.green;
    ctx.font = FONT.bold(11);
    ctx.textAlign = 'right';
    ctx.fillText(t('hud.demo'), L.leftW - 20, 24);
  }

  // Money
  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.bold(26);
  ctx.textAlign = 'left';
  ctx.fillText(`$${state.money}`, x0, 82);

  // Actions — quadratini pieni/vuoti + conteggio se 5+
  ctx.font = FONT.bold(12);
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText(t('hud.actions'), L.leftW - 20, 72);
  const blockSize = 16;
  const blockGap = 5;
  const showCount = state.actionsPerDay >= 5;
  const countText = showCount ? `${state.actionsLeft}/${state.actionsPerDay}` : '';
  const countW = showCount ? ctx.measureText(countText).width + 6 : 0;
  const totalBlocksW = state.actionsPerDay * (blockSize + blockGap) - blockGap + countW;
  const blocksX = L.leftW - 20 - totalBlocksW;
  for (let i = 0; i < state.actionsPerDay; i++) {
    const bx = blocksX + i * (blockSize + blockGap);
    const by = 78;
    ctx.fillStyle = i < state.actionsLeft ? COLORS.cyan : COLORS.grayDark;
    ctx.fillRect(bx, by, blockSize, blockSize);
  }
  if (showCount) {
    ctx.fillStyle = COLORS.textDim;
    ctx.font = FONT.bold(12);
    ctx.textAlign = 'left';
    ctx.fillText(countText, blocksX + totalBlocksW - countW + 6, 92);
  }

  // Detection bar — nascosta finché non è rilevante
  const showDetection = state.detection > 0 || state.day >= 3;
  if (showDetection) {
    const detMax = getDetectionMax(state.upgrades);
    const detPct = state.detection / detMax;
    const detColor = detPct > 0.7 ? COLORS.magenta : detPct > 0.4 ? COLORS.yellow : COLORS.cyan;
    ctx.fillStyle = detColor;
    ctx.font = FONT.bold(14);
    ctx.textAlign = 'left';
    ctx.fillText('DET', x0, 114);
    const detBarX = x0 + 38;
    const detBarW = 100;
    const detBarH = 12;
    const detBarY = 103;
    ctx.fillStyle = COLORS.grayDark;
    ctx.fillRect(detBarX, detBarY, detBarW, detBarH);
    ctx.fillStyle = detColor;
    ctx.fillRect(detBarX, detBarY, detBarW * detPct, detBarH);
    ctx.fillStyle = detColor;
    ctx.font = FONT.bold(14);
    ctx.fillText(`${state.detection}/${detMax}`, detBarX + detBarW + 6, 114);
  }

  // Combo
  if (state.combo > 0) {
    ctx.fillStyle = COLORS.yellow;
    ctx.font = FONT.bold(15);
    ctx.textAlign = 'right';
    ctx.fillText(`${t('hud.combo')} ×${state.combo}`, L.leftW - 20, 114);
  }

  // Separator
  ctx.strokeStyle = COLORS.grayDark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x0, 130);
  ctx.lineTo(L.leftW - 20, 130);
  ctx.stroke();
}

/** Disegna lo stato rig in basso nel pannello sinistro. */
export function drawRig(state, ctx, x0, w) {
  // RIG tab nella IDLE solo dal giorno 3+ (prima volta nel DAY-END del giorno 2)
  state.buttons.rigTab = null;
  if (state.day < 3) return;
  if (getUnlockedCategories(state.day, state.demoMode).length === 0) return;

  const y = 560;

  // Separator
  ctx.strokeStyle = COLORS.grayDark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.lineTo(x0 + w, y);
  ctx.stroke();

  // Label — cliccabile
  const lblW = 160;
  const lblH = 20;
  const lblX = L.leftW / 2 - lblW / 2;
  const lblY = y + 2;
  const rigBtn = { x: lblX, y: lblY, w: lblW, h: lblH };
  state.buttons.rigTab = rigBtn;
  const hovered = state.mouse && hitTest(state.mouse.x, state.mouse.y, rigBtn);

  ctx.fillStyle = hovered ? COLORS.cyan : COLORS.grayLight;
  ctx.font = FONT.bold(11);
  ctx.textAlign = 'center';
  ctx.fillText(t('hud.rigTab'), L.leftW / 2, y + 16);

  // Count upgrades owned
  const count = state.upgrades.size;
  const dots = [];
  for (let i = 0; i < 19; i++) {
    dots.push(i < count ? '█' : '░');
  }
  ctx.fillStyle = count > 12 ? COLORS.cyan : count > 6 ? COLORS.green : COLORS.grayLight;
  ctx.font = FONT.size(9);
  ctx.fillText(dots.join(' '), L.leftW / 2, y + 32);
}
