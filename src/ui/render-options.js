/** Pattern options rendering: choose phase with options, feedback, skip button. */
import { COLORS, FONT } from '../utils/constants.js';
import { roundRect, hitTest } from './render-utils.js';
import { t } from '../config/i18n/i18n.js';

function isHovered(state, box) { return state.mouse && hitTest(state.mouse.x, state.mouse.y, box); }

/** Scale font size and spacing so pattern fits within card. */
function fitPattern(symCount) {
  if (symCount <= 4) return { fSize: 32, sp: '   ' };
  if (symCount === 5) return { fSize: 28, sp: '  ' };
  return { fSize: symCount === 6 ? 22 : 18, sp: ' ' };
}
/** Dimensioni opzioni in base al numero. */
function optLayout(count) {
  const many = count > 4;
  return { optW: 320, optH: many ? 56 : 70, gap: many ? 10 : 16, startY: 250 };
}

/** Fase scelta: pattern nascosto + opzioni + skip. */
export function drawChoose(state, ctx, h, cx) {
  const { round } = h;

  // Pattern nascosto
  ctx.fillStyle = COLORS.grayDark;
  ctx.font = FONT.size(16);
  ctx.textAlign = 'center';
  ctx.fillText(t('hack.keyHidden'), cx, 100);

  const keyLen = round.key.length;
  const hiddenSize = keyLen >= 6 ? 28 : 42;
  const hiddenSpace = keyLen >= 6 ? '  ' : '   ';
  ctx.font = FONT.bold(hiddenSize);
  ctx.fillText(round.key.map(() => '?').join(hiddenSpace), cx, 170);

  ctx.strokeStyle = COLORS.grayDark;
  ctx.beginPath();
  ctx.moveTo(cx - 150, 198);
  ctx.lineTo(cx + 150, 198);
  ctx.stroke();
  ctx.fillStyle = COLORS.textDim;
  ctx.font = FONT.size(13);
  const visCount = round.options.length - (h.hiddenOptions ? h.hiddenOptions.size : 0);
  ctx.fillText(t('hack.matchPattern', { n: visCount }), cx, 225);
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
      ctx.font = FONT.bold(10);
      ctx.textAlign = 'right';
      ctx.fillText(t('hack.markedWrong'), x + optW - 12, y + 16);
    }

    // Key hint
    ctx.fillStyle = COLORS.gray;
    ctx.font = FONT.bold(14);
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}`, x + 14, y + optH / 2 + 5);

    // Pattern — scala font per stare dentro la card
    const symCount = round.options[i].length;
    const { fSize, sp } = fitPattern(symCount);
    ctx.fillStyle = colors.txt;
    ctx.font = FONT.bold(fSize);
    ctx.textAlign = 'center';
    ctx.fillText(round.options[i].join(sp), cx + 8, y + optH / 2 + 8);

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
  const skipW = 150, skipH = 36;
  const skipX = cx - skipW / 2;
  const skipY = startY + h.round.options.length * (optH + gap) + 10;
  const skipBox = { x: skipX, y: skipY, w: skipW, h: skipH };
  const skipHover = isHovered(state, skipBox);

  ctx.fillStyle = skipHover ? 'rgba(136,136,136,0.1)' : 'transparent';
  roundRect(ctx, skipX, skipY, skipW, skipH, 4); ctx.fill();
  ctx.strokeStyle = COLORS.gray; ctx.lineWidth = 1;
  roundRect(ctx, skipX, skipY, skipW, skipH, 4); ctx.stroke();
  ctx.fillStyle = COLORS.textDim;
  ctx.font = FONT.size(13);
  ctx.textAlign = 'center';
  ctx.fillText(t('hack.skipHack'), cx, skipY + skipH / 2 + 5);

  state.buttons.skip = skipBox;
}
