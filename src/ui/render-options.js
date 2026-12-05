/**
 * Pattern options rendering: choose phase with options, feedback, skip button.
 */
import { COLORS, FONT } from '../utils/constants.js';
import { roundRect, hitTest } from './render-utils.js';

/** Controlla se il mouse è sopra un box. */
function isHovered(state, box) {
  return state.mouse && hitTest(state.mouse.x, state.mouse.y, box);
}

/** Fase scelta: pattern nascosto + opzioni + skip. */
export function drawChoose(state, ctx, h, cx) {
  const { round, feedback } = h;

  // Pattern nascosto
  ctx.fillStyle = COLORS.grayDark;
  ctx.font = FONT.size(14);
  ctx.textAlign = 'center';
  ctx.fillText('[ KEY HIDDEN ]', cx, 85);

  const hidden = round.key.map(() => '?').join('  ');
  ctx.fillStyle = COLORS.grayDark;
  ctx.font = FONT.bold(34);
  ctx.fillText(hidden, cx, 140);

  // Separator
  ctx.strokeStyle = COLORS.grayDark;
  ctx.beginPath();
  ctx.moveTo(cx - 120, 165);
  ctx.lineTo(cx + 120, 165);
  ctx.stroke();

  // Label
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  ctx.fillText('MATCH PATTERN [1-3]', cx, 185);

  drawOptions(state, ctx, h, cx);
  drawSkipButton(state, ctx, h, cx);
}

/** Disegna le opzioni di risposta. */
function drawOptions(state, ctx, h, cx) {
  const { round, feedback } = h;
  const optW = 240;
  const optH = 60;
  const gap = 14;
  const startY = 205;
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

    let bg = isMarked ? 'rgba(255,0,64,0.04)'
      : optHover ? 'rgba(0,229,255,0.04)' : COLORS.bgLight;
    let border = isMarked ? 'rgba(255,0,64,0.25)'
      : optHover ? COLORS.cyan : COLORS.grayDark;
    let txt = isMarked ? COLORS.grayDark : COLORS.white;

    if (feedback && feedback.index === i) {
      if (feedback.type === 'correct') {
        bg = 'rgba(0,255,65,0.15)';
        border = COLORS.green;
        txt = COLORS.green;
      } else {
        bg = 'rgba(255,0,64,0.15)';
        border = COLORS.magenta;
        txt = COLORS.magenta;
      }
    } else if (feedback && feedback.type === 'wrong' && i === round.correctIndex) {
      border = COLORS.greenDim;
      txt = COLORS.greenDim;
    }

    ctx.fillStyle = bg;
    roundRect(ctx, x, y, optW, optH, 4);
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, y, optW, optH, 4);
    ctx.stroke();

    // Marked badge
    if (isMarked && !feedback) {
      ctx.fillStyle = COLORS.magenta;
      ctx.font = FONT.bold(9);
      ctx.textAlign = 'right';
      ctx.fillText('✗ WRONG', x + optW - 10, y + 14);
    }

    // Key hint
    ctx.fillStyle = COLORS.gray;
    ctx.font = FONT.bold(12);
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}`, x + 12, y + optH / 2 + 4);

    // Pattern
    ctx.fillStyle = txt;
    ctx.font = FONT.bold(26);
    ctx.textAlign = 'center';
    ctx.fillText(round.options[i].join('  '), cx + 8, y + optH / 2 + 8);

    state.optionBoxes.push({ x, y, w: optW, h: optH, index: i });
  }
}

/** Disegna il bottone skip. */
function drawSkipButton(state, ctx, h, cx) {
  const { round, feedback } = h;
  if (feedback) {
    state.buttons.skip = null;
    return;
  }

  const optH = 60;
  const gap = 14;
  const startY = 205;
  const skipW = 120;
  const skipH = 32;
  const skipX = cx - skipW / 2;
  const skipY = startY + round.options.length * (optH + gap) + 10;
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
  ctx.fillText('SKIP [S]', cx, skipY + skipH / 2 + 4);

  state.buttons.skip = skipBox;
}
