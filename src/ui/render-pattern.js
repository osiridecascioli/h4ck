/**
 * Pattern/hack area rendering: idle, memorize, choose delegation.
 */
import { COLORS, FONT, LAYOUT } from '../utils/constants.js';
import { getMemorizeTime } from '../game.js';
import { drawChoose } from './render-options.js';
import { t } from '../config/i18n/i18n.js';

const L = LAYOUT;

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
  const msgs = [t('hack.idle1'), t('hack.idle2'), t('hack.idle3')];
  const msgIdx = state.day % msgs.length;
  const blink = Math.floor(performance.now() / 530) % 2 === 0;
  const cursor = blink ? '█' : ' ';

  ctx.fillStyle = COLORS.textDim;
  ctx.font = FONT.size(14);
  ctx.textAlign = 'center';
  ctx.fillText(`> ${msgs[msgIdx]}${cursor}`, cx, H / 2 - 10);

  ctx.fillStyle = COLORS.gray;
  ctx.font = FONT.size(11);
  ctx.fillText(t('hack.selectHint', { n: state.jobs.length }), cx, H / 2 + 20);

  state.optionBoxes = [];
  state.upgradeBoxes = [];
}

/** Header comune durante hack: target name + reward + separator. */
function drawHackHeader(ctx, h, cx) {
  ctx.fillStyle = h.isFinale ? COLORS.yellow : COLORS.text;
  ctx.font = FONT.size(13);
  ctx.textAlign = 'center';
  ctx.fillText(`${t('hack.hacking')} ${h.job.name}`, cx, 35);

  if (h.isFinale) {
    ctx.fillStyle = COLORS.yellow;
    ctx.font = FONT.bold(12);
    ctx.textAlign = 'left';
    ctx.fillText(`${t('hack.round')} ${h.finaleRound + 1}/${h.totalRounds}`, L.rightX + 15, 35);
  } else {
    ctx.fillStyle = COLORS.green;
    ctx.font = FONT.size(13);
    ctx.textAlign = 'left';
    ctx.fillText(`$${h.job.reward}`, L.rightX + 15, 35);
  }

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
  ctx.fillText(t('hack.memorize'), cx, 85);

  const symCount = round.key.length;
  const fontSize = symCount >= 6 ? 26 : 34;
  const spacing = symCount >= 6 ? ' ' : '  ';
  ctx.fillStyle = COLORS.white;
  ctx.font = FONT.bold(fontSize);
  ctx.fillText(round.key.join(spacing), cx, 140);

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

  ctx.fillStyle = COLORS.textDim;
  ctx.font = FONT.size(11);
  ctx.fillText(`${Math.ceil(h.memorizeTimer / 1000)}s`, cx, barY + 20);

  // Clickable skip button
  const skipW = 140;
  const skipH = 28;
  const skipX = cx - skipW / 2;
  const skipY = barY + 26;
  const skipBox = { x: skipX, y: skipY, w: skipW, h: skipH };

  ctx.strokeStyle = COLORS.gray;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(skipX, skipY, skipW, skipH, 4);
  ctx.stroke();
  ctx.fillStyle = COLORS.gray;
  ctx.font = FONT.size(10);
  ctx.fillText(t('hack.skipTimer'), cx, skipY + skipH / 2 + 4);

  state.optionBoxes = [];
  state.buttons.skipMemo = skipBox;
}
