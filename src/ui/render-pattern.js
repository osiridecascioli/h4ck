/**
 * Pattern/hack area rendering: idle, memorize, choose, options, skip.
 */
import { COLORS, FONT, LAYOUT } from '../utils/constants.js';
import { roundRect, hitTest } from './render-utils.js';
import { getMemorizeTime } from '../game.js';

const L = LAYOUT;

/** Controlla se il mouse è sopra un box. */
function isHovered(state, box) {
  return state.mouse && hitTest(state.mouse.x, state.mouse.y, box);
}

/** Disegna il pannello destro (hack area). */
export function drawPattern(state, ctx, H) {
  const cx = L.rightX + L.rightW / 2;
  const h = state.hack;

  if (!h) {
    drawIdle(state, ctx, cx, H);
    return;
  }

  drawHackHeader(ctx, h, cx);

  if (h.phase === 'memorize') {
    drawMemorize(state, ctx, h, cx);
  } else {
    drawChoose(state, ctx, h, cx);
  }
}

/** Stato idle — cursore lampeggiante. */
function drawIdle(state, ctx, cx, H) {
  const msgs = [
    'Awaiting target selection...',
    'Ready for breach.',
    'Standing by.',
  ];
  const msgIdx = state.day % msgs.length;
  const blink = Math.floor(performance.now() / 530) % 2 === 0;
  const cursor = blink ? '█' : ' ';

  ctx.fillStyle = COLORS.grayDark;
  ctx.font = FONT.size(14);
  ctx.textAlign = 'center';
  ctx.fillText(`> ${msgs[msgIdx]}${cursor}`, cx, H / 2 - 10);

  ctx.fillStyle = COLORS.gray;
  ctx.font = FONT.size(11);
  ctx.fillText('[1-4] select target', cx, H / 2 + 20);

  state.optionBoxes = [];
  state.upgradeBoxes = [];
}

/** Header comune durante hack: target name + reward + separator. */
function drawHackHeader(ctx, h, cx) {
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(13);
  ctx.textAlign = 'center';
  ctx.fillText(`HACKING: ${h.target.name}`, cx, 35);

  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.size(13);
  ctx.textAlign = 'left';
  ctx.fillText(`$${h.target.reward}`, L.rightX + 15, 35);

  ctx.strokeStyle = COLORS.grayDark;
  ctx.beginPath();
  ctx.moveTo(L.rightX + 15, 50);
  ctx.lineTo(L.rightX + L.rightW - 15, 50);
  ctx.stroke();
}

/** Fase memorizzazione: mostra pattern + timer. */
function drawMemorize(state, ctx, h, cx) {
  const { round } = h;

  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(14);
  ctx.textAlign = 'center';
  ctx.fillText('[ MEMORIZE ]', cx, 85);

  ctx.fillStyle = COLORS.white;
  ctx.font = FONT.bold(34);
  ctx.fillText(round.key.join('  '), cx, 140);

  // Timer bar
  const barW = 200;
  const barH = 4;
  const barX = cx - barW / 2;
  const barY = 170;
  const totalTime = getMemorizeTime(state);
  const pct = Math.max(0, h.memorizeTimer / totalTime);
  ctx.fillStyle = COLORS.grayDark;
  ctx.fillRect(barX, barY, barW, barH);
  ctx.fillStyle = pct > 0.3 ? COLORS.cyan : COLORS.magenta;
  ctx.fillRect(barX, barY, barW * pct, barH);

  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  ctx.fillText(`${Math.ceil(h.memorizeTimer / 1000)}s`, cx, barY + 20);

  ctx.fillStyle = COLORS.gray;
  ctx.font = FONT.size(10);
  ctx.fillText('[SPACE] skip timer', cx, barY + 38);

  state.optionBoxes = [];
  state.buttons.skip = null;
}

/** Fase scelta: pattern nascosto + opzioni. */
function drawChoose(state, ctx, h, cx) {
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

  // Options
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

  // Skip button
  if (!feedback) {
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
  } else {
    state.buttons.skip = null;
  }
}
