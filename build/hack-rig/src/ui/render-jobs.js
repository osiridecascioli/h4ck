/**
 * Target list rendering: layout, scroll, scrollbar, end day button.
 */
import { COLORS, FONT, LAYOUT } from '../utils/constants.js';
import { roundRect, hitTest } from './render-utils.js';
import { t } from '../config/i18n/i18n.js';
import { drawJobCard } from './render-job-card.js';

const L = LAYOUT;

/** Controlla se il mouse è sopra un box. */
function isHovered(state, box) {
  return state.mouse && hitTest(state.mouse.x, state.mouse.y, box);
}

/** Disegna la lista job nel pannello sinistro. */
export function drawJobs(state, ctx, H) {
  const x0 = 15;
  const w = L.leftW - 30;

  // Label — JOBS [1-N] dinamico
  const jobCount = state.jobs.filter((j) => !j.isDayJob && !j.isFinale).length;
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  ctx.textAlign = 'center';
  ctx.fillText(`JOBS [1-${jobCount}]`, L.leftW / 2, 125);

  // Target cards (scrollable)
  const cardH = 50;
  const gap = 6;
  const startY = 138;
  const clipBottom = 455;
  const scrollBarW = 6;
  const cardW = w - scrollBarW - 4;
  const totalContentH = state.jobs.length * (cardH + gap) - gap;
  const maxScroll = Math.max(0, totalContentH - (clipBottom - startY));
  state.jobScroll = Math.min(state.jobScroll, maxScroll);
  const scroll = state.jobScroll;

  // Clip region per le card
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0 - 2, startY - 2, w + 4, clipBottom - startY + 4);
  ctx.clip();

  state.jobBoxes = [];

  for (let i = 0; i < state.jobs.length; i++) {
    const t = state.jobs[i];
    const y = startY + i * (cardH + gap) - scroll;

    drawJobCard(state, ctx, t, i, x0, y, cardW, cardH);

    // Solo registra hitbox se visibile nell'area clip
    if (y + cardH > startY && y < clipBottom) {
      state.jobBoxes.push({ x: x0, y, w: cardW, h: cardH, index: i });
    }
  }

  ctx.restore();

  drawScrollbar(state, ctx, x0, cardW, scrollBarW, startY, clipBottom, totalContentH, maxScroll, scroll);
  drawEndDayButton(state, ctx, x0, w, H);
}

/** Disegna la scrollbar verticale. */
function drawScrollbar(state, ctx, x0, cardW, barW, startY, clipBottom, totalH, maxScroll, scroll) {
  state.scrollBarThumb = null;
  state.scrollBarTrack = null;
  if (maxScroll <= 0) return;

  const trackX = x0 + cardW + 3;
  const trackH = clipBottom - startY;
  const thumbH = Math.max(20, trackH * (trackH / totalH));
  const thumbY = startY + (scroll / maxScroll) * (trackH - thumbH);
  const thumbHovered = isHovered(state, { x: trackX, y: thumbY, w: barW, h: thumbH });
  ctx.fillStyle = thumbHovered ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.15)';
  roundRect(ctx, trackX, thumbY, barW, thumbH, 3);
  ctx.fill();
  state.scrollBarThumb = { x: trackX, y: thumbY, w: barW, h: thumbH };
  state.scrollBarTrack = { trackH, thumbH, maxScroll };
}

/** Disegna il bottone "End Day" (sempre visibile quando non in hack). */
function drawEndDayButton(state, ctx, x0, w, H) {
  state.buttons.endDay = null;
  if (state.hack) return;

  const noActions = state.actionsLeft <= 0;
  const btnY = H - 80;
  const btn = { x: x0, y: btnY, w, h: 35 };
  const hovered = isHovered(state, btn);

  // Messaggio "nessuna azione" sopra il bottone
  if (noActions) {
    ctx.fillStyle = COLORS.yellow;
    ctx.font = FONT.size(10);
    ctx.textAlign = 'center';
    ctx.fillText(t('jobs.noActions'), L.leftW / 2, btnY - 8);
  }

  ctx.fillStyle = hovered ? 'rgba(0,229,255,0.08)' : COLORS.bgLight;
  roundRect(ctx, x0, btnY, w, 35, 4);
  ctx.fill();
  ctx.strokeStyle = hovered ? COLORS.cyan : COLORS.grayDark;
  ctx.lineWidth = hovered ? 2 : 1;
  roundRect(ctx, x0, btnY, w, 35, 4);
  ctx.stroke();
  ctx.fillStyle = hovered ? COLORS.cyan : COLORS.grayLight;
  ctx.font = FONT.size(12);
  ctx.textAlign = 'center';
  ctx.fillText(t('jobs.endDay'), L.leftW / 2, btnY + 22);
  state.buttons.endDay = btn;
}
