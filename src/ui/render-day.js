import { COLORS, FONT } from '../utils/constants.js';
import { roundRect } from './render-utils.js';

/**
 * Render della schermata giorno — target disponibili, soldi, azioni.
 */
export function renderDay(state, ctx, W, H) {
  // Header
  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(20);
  ctx.textAlign = 'center';
  ctx.fillText(`— DAY ${state.day} —`, W / 2, 50);

  // Soldi e azioni
  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.bold(18);
  ctx.textAlign = 'left';
  ctx.fillText(`$ ${state.money}`, 30, 90);

  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(14);
  ctx.textAlign = 'right';
  ctx.fillText(`ACTIONS: ${state.actionsLeft} / ${state.actionsPerDay}`, W - 30, 90);

  // Combo indicator
  if (state.combo > 0) {
    ctx.fillStyle = COLORS.yellow;
    ctx.font = FONT.bold(14);
    ctx.textAlign = 'center';
    ctx.fillText(`COMBO x${state.combo}`, W / 2, 90);
  }

  // Separatore
  ctx.strokeStyle = COLORS.grayDark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(30, 110);
  ctx.lineTo(W - 30, 110);
  ctx.stroke();

  // Label
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(14);
  ctx.textAlign = 'center';
  ctx.fillText('SELECT TARGET', W / 2, 140);

  // Target list
  const cardW = 340;
  const cardH = 80;
  const gap = 15;
  const startY = 165;

  state.targetBoxes = [];

  for (let i = 0; i < state.targets.length; i++) {
    const target = state.targets[i];
    const x = W / 2 - cardW / 2;
    const y = startY + i * (cardH + gap);

    const canAfford = state.actionsLeft > 0;
    const borderColor = canAfford ? COLORS.grayDark : COLORS.grayDark;
    const nameColor = canAfford ? COLORS.white : COLORS.gray;

    // Card
    ctx.fillStyle = COLORS.bgLight;
    roundRect(ctx, x, y, cardW, cardH, 4);
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, y, cardW, cardH, 4);
    ctx.stroke();

    // Target name
    ctx.fillStyle = nameColor;
    ctx.font = FONT.bold(16);
    ctx.textAlign = 'left';
    ctx.fillText(target.name, x + 20, y + 30);

    // Difficulty label
    ctx.fillStyle = COLORS.grayLight;
    ctx.font = FONT.size(12);
    ctx.fillText('TIER 1  •  1 ACTION', x + 20, y + 55);

    // Reward
    ctx.fillStyle = COLORS.green;
    ctx.font = FONT.bold(20);
    ctx.textAlign = 'right';
    ctx.fillText(`$${target.reward}`, x + cardW - 20, y + 42);

    state.targetBoxes.push({ x, y, w: cardW, h: cardH, index: i });
  }

  // End day button (se il giocatore vuole finire prima)
  if (state.actionsLeft > 0 && state.actionsLeft < state.actionsPerDay) {
    const btnW = 180;
    const btnH = 40;
    const btnX = W / 2 - btnW / 2;
    const btnY = H - 60;

    ctx.fillStyle = COLORS.bgLight;
    roundRect(ctx, btnX, btnY, btnW, btnH, 4);
    ctx.fill();
    ctx.strokeStyle = COLORS.grayLight;
    ctx.lineWidth = 1;
    roundRect(ctx, btnX, btnY, btnW, btnH, 4);
    ctx.stroke();

    ctx.fillStyle = COLORS.grayLight;
    ctx.font = FONT.size(14);
    ctx.textAlign = 'center';
    ctx.fillText('[ END DAY ]', W / 2, btnY + btnH / 2 + 5);

    state.buttons.endDay = { x: btnX, y: btnY, w: btnW, h: btnH };
  } else {
    state.buttons.endDay = null;
  }
}
