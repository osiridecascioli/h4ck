/** Pattern options rendering: choose phase with options, feedback, skip button. */
import { COLORS, FONT } from '../utils/constants.js';
import { roundRect, hitTest } from './render-utils.js';
import { t } from '../config/i18n/i18n.js';

function isHovered(state, box) { return state.mouse && hitTest(state.mouse.x, state.mouse.y, box); }

/** Dimensioni opzioni in base al numero. */
function optLayout(count) {
  const many = count > 4;
  return { optW: 240, optH: many ? 48 : 60, gap: many ? 8 : 14, startY: 205 };
}

/** Fase scelta: pattern nascosto + opzioni + skip. */
export function drawChoose(state, ctx, h, cx) {
  const { round } = h;

  // Pattern nascosto
  ctx.fillStyle = COLORS.grayDark;
  ctx.font = FONT.size(14);
  ctx.textAlign = 'center';
  ctx.fillText(t('hack.keyHidden'), cx, 85);

  const keyLen = round.key.length;
  const hiddenSize = keyLen >= 6 ? 26 : 34;
  const hiddenSpace = keyLen >= 6 ? ' ' : '  ';
  ctx.font = FONT.bold(hiddenSize);
  ctx.fillText(round.key.map(() => '?').join(hiddenSpace), cx, 140);

  ctx.strokeStyle = COLORS.grayDark;
  ctx.beginPath();
  ctx.moveTo(cx - 120, 165);
  ctx.lineTo(cx + 120, 165);
  ctx.stroke();
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  const visCount = round.options.length - (h.hiddenOptions ? h.hiddenOptions.size : 0);
  ctx.fillText(t('hack.matchPattern', { n: visCount }), cx, 185);
  drawOptions(state, ctx, h, cx);
  drawSkipButton(state, ctx, h, cx);
}

/** Disegna le opzioni di risposta. */
function drawOptions(state, ctx, h, cx) {
  const { round, feedback } = h;
  const { optW, optH, gap, startY } = optLayout(round.options.length);
  state.optionBoxes = [];

  const markedWrong = h.markedWrong || new Set();
  const hiddenOpts = h.hiddenOptions || new Set();
  let visibleIdx = 0;

  for (let i = 0; i < round.options.length; i++) {
    if (hiddenOpts.has(i)) continue;

    const x = cx - optW / 2;
    const y = startY + visibleIdx * (optH + gap);
    visibleIdx++;

    const isMarked = markedWrong.has(i);
    const optBox = { x, y, w: optW, h: optH };
    const optHover = !feedback && !isMarked && isHovered(state, optBox);

    const colors = getOptionColors(feedback, i, round.correctIndex, isMarked, optHover);
    const isSolveHint = state.autoSolve && !feedback && i === round.correctIndex;

    ctx.fillStyle = colors.bg;
    roundRect(ctx, x, y, optW, optH, 4);
    ctx.fill();
    ctx.strokeStyle = isSolveHint ? COLORS.green : colors.border;
    ctx.lineWidth = isSolveHint ? 3 : 1.5;
    roundRect(ctx, x, y, optW, optH, 4);
    ctx.stroke();

    // Marked badge
    if (isMarked && !feedback) {
      ctx.fillStyle = COLORS.magenta;
      ctx.font = FONT.bold(9);
      ctx.textAlign = 'right';
      ctx.fillText(t('hack.markedWrong'), x + optW - 10, y + 14);
    }

    // Key hint
    ctx.fillStyle = COLORS.gray;
    ctx.font = FONT.bold(12);
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}`, x + 12, y + optH / 2 + 4);

    // Pattern — scala font se troppi simboli
    const symCount = round.options[i].length;
    const fontSize = symCount >= 6 ? 20 : 26;
    const spacing = symCount >= 6 ? ' ' : '  ';
    ctx.fillStyle = colors.txt;
    ctx.font = FONT.bold(fontSize);
    ctx.textAlign = 'center';
    ctx.fillText(round.options[i].join(spacing), cx + 8, y + optH / 2 + 8);

    state.optionBoxes.push({ x, y, w: optW, h: optH, index: i });
  }
}

/** Colori opzione in base a stato. */
function getOptionColors(feedback, i, correctIdx, isMarked, hover) {
  let bg = isMarked ? 'rgba(255,0,64,0.04)'
    : hover ? 'rgba(0,229,255,0.04)' : COLORS.bgLight;
  let border = isMarked ? 'rgba(255,0,64,0.25)'
    : hover ? COLORS.cyan : COLORS.grayDark;
  let txt = isMarked ? COLORS.grayDark : COLORS.white;

  if (feedback && feedback.index === i) {
    if (feedback.type === 'correct') {
      bg = 'rgba(0,255,65,0.15)'; border = COLORS.green; txt = COLORS.green;
    } else {
      bg = 'rgba(255,0,64,0.15)'; border = COLORS.magenta; txt = COLORS.magenta;
    }
  } else if (feedback && feedback.type === 'wrong' && i === correctIdx) {
    border = COLORS.greenDim; txt = COLORS.greenDim;
  }
  return { bg, border, txt };
}

/** Disegna il bottone skip. */
function drawSkipButton(state, ctx, h, cx) {
  if (h.feedback) { state.buttons.skip = null; return; }

  const { optH, gap, startY } = optLayout(h.round.options.length);
  const skipW = 120;
  const skipH = 32;
  const skipX = cx - skipW / 2;
  const skipY = startY + h.round.options.length * (optH + gap) + 10;
  const skipBox = { x: skipX, y: skipY, w: skipW, h: skipH };
  const skipHover = isHovered(state, skipBox);

  ctx.fillStyle = skipHover ? 'rgba(136,136,136,0.1)' : 'transparent';
  roundRect(ctx, skipX, skipY, skipW, skipH, 4);
  ctx.fill();
  ctx.strokeStyle = COLORS.gray;
  ctx.lineWidth = 1;
  roundRect(ctx, skipX, skipY, skipW, skipH, 4);
  ctx.stroke();

  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(12);
  ctx.textAlign = 'center';
  ctx.fillText(t('hack.skipHack'), cx, skipY + skipH / 2 + 4);

  state.buttons.skip = skipBox;
}
