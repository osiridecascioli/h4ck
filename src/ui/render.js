import { COLORS, FONT, CANVAS, LAYOUT, PATTERN, TIMING } from '../utils/constants.js';
import { roundRect } from './render-utils.js';

const L = LAYOUT;

/** Render completo — schermo unico, left + right. */
export function render(state, ctx) {
  const W = CANVAS.width;
  const H = CANVAS.height;

  ctx.save();
  if (state.shakeTime > 0) {
    const i = (state.shakeTime / TIMING.shakeDecay) * 6;
    ctx.translate((Math.random() - 0.5) * i * 2, (Math.random() - 0.5) * i * 2);
  }

  // Flash overlay
  if (state.flash) {
    const a = state.flash.time / TIMING.flashDuration * 0.12;
    ctx.fillStyle = state.flash.color === 'green'
      ? `rgba(0,255,65,${a})` : `rgba(255,0,64,${a})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Sfondo
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.015)';
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);

  // Divider
  ctx.fillStyle = COLORS.grayDark;
  ctx.fillRect(L.dividerX - 1, 0, 2, H);

  drawLeft(state, ctx, H);
  drawRight(state, ctx, H);
  drawEffects(state, ctx);

  if (state.showDayEnd) drawDayEndOverlay(state, ctx, W, H);

  ctx.restore();
}

// --- LEFT PANEL ---

function drawLeft(state, ctx, H) {
  const x0 = 15;
  const w = L.leftW - 30;

  // Day header
  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(18);
  ctx.textAlign = 'center';
  ctx.fillText(`DAY ${state.day}`, L.leftW / 2, 35);

  // Money
  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.bold(22);
  ctx.textAlign = 'left';
  ctx.fillText(`$${state.money}`, x0, 70);

  // Actions
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(13);
  ctx.textAlign = 'right';
  ctx.fillText(`ACT: ${state.actionsLeft}/${state.actionsPerDay}`, L.leftW - 15, 70);

  // Combo
  if (state.combo > 0) {
    ctx.fillStyle = COLORS.yellow;
    ctx.font = FONT.bold(13);
    ctx.textAlign = 'center';
    ctx.fillText(`COMBO ×${state.combo}`, L.leftW / 2, 95);
  }

  // Separator
  ctx.strokeStyle = COLORS.grayDark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x0, 108);
  ctx.lineTo(L.leftW - 15, 108);
  ctx.stroke();

  // Label
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  ctx.textAlign = 'center';
  ctx.fillText('TARGETS [1-4]', L.leftW / 2, 125);

  // Target cards
  const cardH = 65;
  const gap = 10;
  const startY = 138;
  state.targetBoxes = [];

  for (let i = 0; i < state.targets.length; i++) {
    const t = state.targets[i];
    const y = startY + i * (cardH + gap);
    const isActive = state.hack && state.hack.targetIndex === i;
    const canClick = !state.hack && state.actionsLeft > 0;

    ctx.fillStyle = isActive ? 'rgba(0,229,255,0.08)' : COLORS.bgLight;
    roundRect(ctx, x0, y, w, cardH, 4);
    ctx.fill();
    ctx.strokeStyle = isActive ? COLORS.cyan : COLORS.grayDark;
    ctx.lineWidth = isActive ? 2 : 1;
    roundRect(ctx, x0, y, w, cardH, 4);
    ctx.stroke();

    // Number key hint
    ctx.fillStyle = isActive ? COLORS.cyan : COLORS.gray;
    ctx.font = FONT.bold(12);
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}`, x0 + 10, y + 22);

    // Name
    ctx.fillStyle = canClick || isActive ? COLORS.white : COLORS.gray;
    ctx.font = FONT.bold(14);
    ctx.fillText(t.name, x0 + 28, y + 22);

    // Tier + cost
    ctx.fillStyle = COLORS.grayLight;
    ctx.font = FONT.size(11);
    ctx.fillText('TIER 1 • 1 ACT', x0 + 28, y + 44);

    // Reward
    ctx.fillStyle = COLORS.green;
    ctx.font = FONT.bold(18);
    ctx.textAlign = 'right';
    ctx.fillText(`$${t.reward}`, x0 + w - 10, y + 35);

    state.targetBoxes.push({ x: x0, y, w, h: cardH, index: i });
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

// --- RIGHT PANEL ---

function drawRight(state, ctx, H) {
  const cx = L.rightX + L.rightW / 2;
  const h = state.hack;

  if (!h) {
    // Idle
    ctx.fillStyle = COLORS.grayDark;
    ctx.font = FONT.size(16);
    ctx.textAlign = 'center';
    ctx.fillText('Select a target to begin.', cx, H / 2);
    state.optionBoxes = [];
    return;
  }

  const { round, detection, feedback, target } = h;

  // Target name
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(13);
  ctx.textAlign = 'center';
  ctx.fillText(`HACKING: ${target.name}`, cx, 35);

  // Detection
  ctx.textAlign = 'right';
  ctx.font = FONT.bold(13);
  const det = [];
  for (let i = 0; i < PATTERN.detectionMax; i++) {
    det.push(i < detection ? '█' : '░');
  }
  ctx.fillStyle = detection >= PATTERN.detectionMax - 1 ? COLORS.magenta : COLORS.grayLight;
  ctx.fillText(`DET ${det.join(' ')}`, L.rightX + L.rightW - 15, 35);

  // Reward
  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.size(13);
  ctx.textAlign = 'left';
  ctx.fillText(`$${target.reward}`, L.rightX + 15, 35);

  // Separator
  ctx.strokeStyle = COLORS.grayDark;
  ctx.beginPath();
  ctx.moveTo(L.rightX + 15, 50);
  ctx.lineTo(L.rightX + L.rightW - 15, 50);
  ctx.stroke();

  // Breach key label
  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(14);
  ctx.textAlign = 'center';
  ctx.fillText('[ BREACH KEY ]', cx, 85);

  // Key pattern
  ctx.fillStyle = COLORS.white;
  ctx.font = FONT.bold(34);
  ctx.fillText(round.key.join('  '), cx, 130);

  // Separator
  ctx.strokeStyle = COLORS.grayDark;
  ctx.beginPath();
  ctx.moveTo(cx - 120, 155);
  ctx.lineTo(cx + 120, 155);
  ctx.stroke();

  // Label
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  ctx.fillText('MATCH PATTERN [1-3]', cx, 175);

  // Options
  const optW = 240;
  const optH = 60;
  const gap = 14;
  const startY = 195;
  state.optionBoxes = [];

  for (let i = 0; i < round.options.length; i++) {
    const x = cx - optW / 2;
    const y = startY + i * (optH + gap);

    let bg = COLORS.bgLight;
    let border = COLORS.grayDark;
    let txt = COLORS.white;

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

// --- EFFECTS ---

function drawEffects(state, ctx) {
  for (const e of state.effects) {
    ctx.globalAlpha = e.alpha;
    ctx.fillStyle = COLORS[e.color] || e.color;
    ctx.font = FONT.bold(22);
    ctx.textAlign = 'center';
    ctx.fillText(e.text, e.x, e.y);
  }
  ctx.globalAlpha = 1;
}

// --- DAY END OVERLAY ---

function drawDayEndOverlay(state, ctx, W, H) {
  // Dim background
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2;

  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(26);
  ctx.textAlign = 'center';
  ctx.fillText(`— END OF DAY ${state.day} —`, cx, 220);

  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.bold(22);
  ctx.fillText(`TOTAL: $${state.money}`, cx, 275);

  // Next day button
  const btnW = 230;
  const btnH = 48;
  const btnX = cx - btnW / 2;
  const btnY = 330;

  ctx.fillStyle = COLORS.bgLight;
  roundRect(ctx, btnX, btnY, btnW, btnH, 4);
  ctx.fill();
  ctx.strokeStyle = COLORS.cyan;
  ctx.lineWidth = 2;
  roundRect(ctx, btnX, btnY, btnW, btnH, 4);
  ctx.stroke();

  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(16);
  ctx.fillText(`[ DAY ${state.day + 1} ]`, cx, btnY + btnH / 2 + 5);

  state.buttons.nextDay = { x: btnX, y: btnY, w: btnW, h: btnH };
}
