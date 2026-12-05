import { COLORS, FONT, PATTERN } from '../utils/constants.js';
import { roundRect } from './render-utils.js';

/**
 * Render della schermata hacking — pattern matching minigame.
 */
export function renderHacking(state, ctx, W, H) {
  const { round, currentTarget, feedback, detection } = state;

  // HUD hacking
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(14);
  ctx.textAlign = 'center';
  ctx.fillText(`TARGET: ${currentTarget.name}`, W / 2, 40);

  // Detection bar
  ctx.textAlign = 'right';
  ctx.font = FONT.bold(14);
  const detIcons = [];
  for (let i = 0; i < PATTERN.detectionMax; i++) {
    detIcons.push(i < detection ? '█' : '░');
  }
  ctx.fillStyle = detection >= PATTERN.detectionMax - 1 ? COLORS.magenta : COLORS.grayLight;
  ctx.fillText(`DETECTION  ${detIcons.join(' ')}`, W - 20, 40);

  // Reward in palio
  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.size(14);
  ctx.textAlign = 'left';
  ctx.fillText(`REWARD: $${currentTarget.reward}`, 20, 40);

  // Separatore
  ctx.strokeStyle = COLORS.grayDark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 55);
  ctx.lineTo(W, 55);
  ctx.stroke();

  // Label "BREACH KEY"
  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(16);
  ctx.textAlign = 'center';
  ctx.fillText('[ BREACH KEY ]', W / 2, 100);

  // Pattern chiave
  const keyStr = round.key.join('  ');
  ctx.fillStyle = COLORS.white;
  ctx.font = FONT.bold(36);
  ctx.fillText(keyStr, W / 2, 150);

  // Separatore
  ctx.strokeStyle = COLORS.grayDark;
  ctx.beginPath();
  ctx.moveTo(W * 0.2, 180);
  ctx.lineTo(W * 0.8, 180);
  ctx.stroke();

  // Label
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(14);
  ctx.fillText('SELECT MATCHING PATTERN', W / 2, 210);

  // Opzioni
  const optionW = 260;
  const optionH = 70;
  const gap = 20;
  const startY = 235;

  state.optionBoxes = [];

  for (let i = 0; i < round.options.length; i++) {
    const x = W / 2 - optionW / 2;
    const y = startY + i * (optionH + gap);
    const option = round.options[i];
    const label = String.fromCharCode(65 + i);

    let bgColor = COLORS.bgLight;
    let borderColor = COLORS.grayDark;
    let textColor = COLORS.white;

    if (feedback && feedback.index === i) {
      if (feedback.type === 'correct') {
        bgColor = 'rgba(0, 255, 65, 0.15)';
        borderColor = COLORS.green;
        textColor = COLORS.green;
      } else {
        bgColor = 'rgba(255, 0, 64, 0.15)';
        borderColor = COLORS.magenta;
        textColor = COLORS.magenta;
      }
    } else if (feedback && feedback.type === 'wrong' && i === round.correctIndex) {
      borderColor = COLORS.greenDim;
      textColor = COLORS.greenDim;
    }

    ctx.fillStyle = bgColor;
    roundRect(ctx, x, y, optionW, optionH, 4);
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, y, optionW, optionH, 4);
    ctx.stroke();

    ctx.fillStyle = COLORS.grayLight;
    ctx.font = FONT.size(14);
    ctx.textAlign = 'left';
    ctx.fillText(`${label})`, x + 15, y + optionH / 2 + 5);

    const optStr = option.join('  ');
    ctx.fillStyle = textColor;
    ctx.font = FONT.bold(28);
    ctx.textAlign = 'center';
    ctx.fillText(optStr, W / 2 + 10, y + optionH / 2 + 9);

    state.optionBoxes.push({ x, y, w: optionW, h: optionH, index: i });
  }
}
