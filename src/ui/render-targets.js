/**
 * Target list rendering: cards con scroll e scrollbar.
 */
import { COLORS, FONT, LAYOUT } from '../utils/constants.js';
import { roundRect, hitTest } from './render-utils.js';

const L = LAYOUT;

/** Controlla se il mouse è sopra un box. */
function isHovered(state, box) {
  return state.mouse && hitTest(state.mouse.x, state.mouse.y, box);
}

/** Disegna la lista target nel pannello sinistro. */
export function drawTargets(state, ctx, H) {
  const x0 = 15;
  const w = L.leftW - 30;

  // Label
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  ctx.textAlign = 'center';
  ctx.fillText('TARGETS [1-4]', L.leftW / 2, 125);

  // Target cards (scrollable)
  const cardH = 50;
  const gap = 6;
  const startY = 138;
  const clipBottom = 455;
  const scrollBarW = 6;
  const cardW = w - scrollBarW - 4;
  const totalContentH = state.targets.length * (cardH + gap) - gap;
  const maxScroll = Math.max(0, totalContentH - (clipBottom - startY));
  state.targetScroll = Math.min(state.targetScroll, maxScroll);
  const scroll = state.targetScroll;

  // Clip region per le card
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0 - 2, startY - 2, w + 4, clipBottom - startY + 4);
  ctx.clip();

  state.targetBoxes = [];

  for (let i = 0; i < state.targets.length; i++) {
    const t = state.targets[i];
    const y = startY + i * (cardH + gap) - scroll;
    const isActive = state.hack && state.hack.targetIndex === i;
    const st = t.status || 'available';
    const selectable = (st === 'available' || st === 'skipped') && st !== 'auto-hacked';
    const canClick = !state.hack && state.actionsLeft > 0 && selectable;
    const box = { x: x0, y, w: cardW, h: cardH };
    const hovered = canClick && isHovered(state, box);

    // Background per stato
    let bgColor = COLORS.bgLight;
    let borderColor = COLORS.grayDark;
    if (isActive) {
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

    // Number key hint + Name (stessa riga)
    ctx.fillStyle = isActive ? COLORS.cyan : selectable ? COLORS.gray : COLORS.grayDark;
    ctx.font = FONT.bold(11);
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}`, x0 + 8, y + 16);

    const nameColor = (st === 'hacked' || st === 'auto-hacked') ? COLORS.greenDim
      : st === 'failed' ? COLORS.magenta
      : st === 'skipped' ? COLORS.gray
      : (canClick || isActive) ? COLORS.white : COLORS.gray;
    ctx.fillStyle = nameColor;
    ctx.font = FONT.bold(12);
    ctx.fillText(t.name, x0 + 24, y + 16);

    // Variant + tier + cost + status (seconda riga)
    const varLabel = t.variant ? t.variant.label : 'MAIL';
    const tier = t.variant ? t.variant.tier : 1;
    const actCost = t.variant ? (t.variant.actionCost || 1) : 1;
    ctx.fillStyle = COLORS.grayLight;
    ctx.font = FONT.size(9);
    let line2 = `T${tier} ${varLabel} • ${actCost} ACT`;
    if (st === 'auto-hacked') line2 += `  ⚡AUTO +$${t.autoReward || 0}`;
    else if (st === 'hacked') line2 += '  DONE';
    else if (st === 'failed') line2 += '  DETECTED';
    else if (st === 'skipped') line2 += '  SKIPPED';
    ctx.fillText(line2, x0 + 24, y + 32);

    // Reward
    ctx.fillStyle = (st === 'hacked' || st === 'auto-hacked') ? COLORS.greenDim
      : st === 'failed' ? COLORS.grayDark
      : COLORS.green;
    ctx.font = FONT.bold(14);
    ctx.textAlign = 'right';
    ctx.fillText(`$${t.reward}`, x0 + cardW - 8, y + 26);

    // Solo registra hitbox se visibile nell'area clip
    if (y + cardH > startY && y < clipBottom) {
      state.targetBoxes.push({ x: x0, y, w: cardW, h: cardH, index: i });
    }
  }

  ctx.restore();

  // Scroll indicator (fuori dal clip, a destra delle card)
  state.scrollBarThumb = null;
  state.scrollBarTrack = null;
  if (maxScroll > 0) {
    const trackX = x0 + cardW + 3;
    const trackH = clipBottom - startY;
    const thumbH = Math.max(20, trackH * (trackH / totalContentH));
    const thumbY = startY + (scroll / maxScroll) * (trackH - thumbH);
    const thumbHovered = isHovered(state, { x: trackX, y: thumbY, w: scrollBarW, h: thumbH });
    ctx.fillStyle = thumbHovered ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.15)';
    roundRect(ctx, trackX, thumbY, scrollBarW, thumbH, 3);
    ctx.fill();
    state.scrollBarThumb = { x: trackX, y: thumbY, w: scrollBarW, h: thumbH };
    state.scrollBarTrack = { trackH, thumbH, maxScroll };
  }

  // End day button
  state.buttons.endDay = null;
  if (!state.hack && state.actionsLeft > 0 && state.actionsLeft < state.actionsPerDay) {
    const btnY = H - 50;
    ctx.fillStyle = COLORS.bgLight;
    roundRect(ctx, x0, btnY, w, 35, 4);
    ctx.fill();
    ctx.strokeStyle = COLORS.grayDark;
    ctx.lineWidth = 1;
    roundRect(ctx, x0, btnY, w, 35, 4);
    ctx.stroke();
    ctx.fillStyle = COLORS.grayLight;
    ctx.font = FONT.size(12);
    ctx.textAlign = 'center';
    ctx.fillText('[ END DAY ]', L.leftW / 2, btnY + 22);
    state.buttons.endDay = { x: x0, y: btnY, w, h: 35 };
  }
}
