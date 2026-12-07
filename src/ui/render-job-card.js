/**
 * Single target card rendering.
 */
import { COLORS, FONT, JOB_ICONS } from '../utils/constants.js';
import { roundRect, hitTest } from './render-utils.js';

/** Controlla se il mouse è sopra un box. */
function isHovered(state, box) {
  return state.mouse && hitTest(state.mouse.x, state.mouse.y, box);
}

/**
 * Disegna una singola target card.
 * @param {object} state
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} t - Target
 * @param {number} i - Index
 * @param {number} x0 - X origin
 * @param {number} y - Y position
 * @param {number} cardW - Card width
 * @param {number} cardH - Card height
 */
export function drawJobCard(state, ctx, t, i, x0, y, cardW, cardH) {
  const isActive = state.hack && state.hack.jobIndex === i;
  const st = t.status || 'available';
  const selectable = (st === 'available' || st === 'skipped') && st !== 'auto-hacked';
  const canClick = !state.hack && state.actionsLeft > 0 && selectable;
  const box = { x: x0, y, w: cardW, h: cardH };
  const hovered = canClick && isHovered(state, box);

  // Background per stato
  let bgColor = COLORS.bgLight;
  let borderColor = COLORS.grayDark;
  if (t.isDayJob) {
    bgColor = hovered ? 'rgba(136,136,136,0.08)' : COLORS.bg;
    borderColor = hovered ? COLORS.grayLight : COLORS.grayDark;
  } else if (t.isFinale && st === 'available') {
    bgColor = 'rgba(255,221,0,0.06)';
    borderColor = COLORS.yellow;
  } else if (isActive) {
    bgColor = 'rgba(0,229,255,0.08)';
    borderColor = COLORS.cyan;
  } else if (st === 'hacked' || st === 'auto-hacked') {
    bgColor = 'rgba(0,255,65,0.06)';
    borderColor = COLORS.greenDim;
  } else if (st === 'failed') {
    bgColor = 'rgba(255,0,64,0.06)';
    borderColor = 'rgba(255,0,64,0.3)';
  } else if (st === 'skipped') {
    bgColor = COLORS.bg;
    borderColor = COLORS.grayLight;
  } else if (hovered) {
    bgColor = 'rgba(0,229,255,0.04)';
    borderColor = COLORS.cyan;
  }

  ctx.fillStyle = bgColor;
  roundRect(ctx, x0, y, cardW, cardH, 4);
  ctx.fill();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = isActive ? 2 : hovered ? 1.5 : 1;
  roundRect(ctx, x0, y, cardW, cardH, 4);
  ctx.stroke();

  // Number key hint + Name
  ctx.fillStyle = isActive ? COLORS.cyan : selectable ? COLORS.gray : COLORS.grayDark;
  ctx.font = FONT.bold(12);
  ctx.textAlign = 'left';
  ctx.fillText(`${i + 1}`, x0 + 10, y + 20);

  const nameColor = t.isDayJob ? COLORS.grayLight
    : (st === 'hacked' || st === 'auto-hacked') ? COLORS.greenDim
    : st === 'failed' ? COLORS.magenta
    : st === 'skipped' ? COLORS.gray
    : (canClick || isActive) ? COLORS.white : COLORS.gray;
  const icon = t.variant ? (JOB_ICONS[t.variant.id] || '') : '';
  ctx.fillStyle = nameColor;
  ctx.font = FONT.bold(14);
  ctx.fillText(icon ? `${icon} ${t.name}` : t.name, x0 + 28, y + 20);

  // Variant + tier + cost + status (seconda riga)
  ctx.font = FONT.size(10);
  let line2;
  let detRisk = '';
  const tier = t.variant ? t.variant.tier : 1;
  if (t.isDayJob) {
    ctx.fillStyle = COLORS.grayDark;
    line2 = '1 ACT • no combo';
  } else if (t.isFinale) {
    ctx.fillStyle = COLORS.yellow;
    line2 = 'FINALE • ALL ACT';
    if (st === 'hacked') line2 += '  ✓ COMPLETE';
  } else {
    const varLabel = t.variant ? t.variant.label : 'MAIL';
    const actCost = t.variant ? (t.variant.actionCost || 1) : 1;
    ctx.fillStyle = COLORS.grayLight;
    line2 = `T${tier} ${varLabel} • ${actCost} ACT`;
    if (st === 'auto-hacked') line2 += `  ⚡AUTO +$${t.autoReward || 0}`;
    else if (st === 'hacked') line2 += '  DONE';
    else if (st === 'failed') line2 += '  DETECTED';
    else if (st === 'skipped') line2 += '  SKIPPED';
    else if (tier >= 2) detRisk = ` ⚠+${tier} DET`;
  }
  ctx.fillText(line2, x0 + 28, y + 38);
  if (detRisk) {
    const riskX = x0 + 28 + ctx.measureText(line2).width;
    ctx.fillStyle = tier >= 3 ? COLORS.magenta : COLORS.yellow;
    ctx.fillText(detRisk, riskX, y + 38);
  }

  // Reward
  ctx.fillStyle = t.isDayJob ? COLORS.grayLight
    : (st === 'hacked' || st === 'auto-hacked') ? COLORS.greenDim
    : st === 'failed' ? COLORS.grayDark
    : COLORS.green;
  ctx.font = FONT.bold(16);
  ctx.textAlign = 'right';
  ctx.fillText(`$${t.reward}`, x0 + cardW - 10, y + 32);
}
