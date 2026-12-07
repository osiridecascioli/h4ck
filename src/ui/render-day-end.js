/** Day end overlay + game over screen. */
import { COLORS, FONT } from '../utils/constants.js';
import { roundRect, hitTest } from './render-utils.js';
import { getDetectionMax, getDailyDetectionDelta, getUnlockedCategories } from '../systems/upgrades.js';
import { getConfig } from '../config/config.js';
import { t } from '../config/i18n/i18n.js';

/** Controlla se il mouse è sopra un box. */
function isHovered(state, box) {
  return state.mouse && hitTest(state.mouse.x, state.mouse.y, box);
}

/** Overlay fine giorno: stats, rig button, next day button. */
export function drawDayEndOverlay(state, ctx, W, H) {
  ctx.fillStyle = 'rgba(0,0,0,0.80)';
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2;
  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(24);
  ctx.textAlign = 'center';
  ctx.fillText(t('dayEnd.title', { day: state.day }), cx, H / 2 - 60);

  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.bold(20);
  ctx.fillText(`$${state.money}`, cx, H / 2 - 25);
  const detMax = getDetectionMax(state.upgrades);
  const det = state.detection;
  let extraY = 0;
  if (det > 0) {
    const warn = det > detMax * 0.6;
    let detColor = warn ? COLORS.magenta : COLORS.grayLight;
    // Pulse se detection è salita durante il giorno (3 cicli in ~1.5s)
    if (state.detGainedToday > 0 && state.dayEndTime) {
      const elapsed = performance.now() - state.dayEndTime;
      if (elapsed < 1500) {
        const pulse = Math.sin(elapsed * 0.013) * 0.5 + 0.5; // 0-1 oscillation ~2Hz
        detColor = pulse > 0.5 ? COLORS.magenta : detColor;
      }
    }
    ctx.fillStyle = detColor;
    ctx.font = FONT.size(14);
    ctx.fillText(t('dayEnd.detection', { det, max: detMax }), cx, H / 2 + 5);
    extraY += 22;
  }
  const cfg = getConfig();
  const baseGrowth = state.demoMode
    ? (state.day % 2 === 1 && state.day >= cfg.demo.detGraceEnd ? 1 : 0)
    : (cfg.detection.growth[String(state.day)] || 0);
  if (baseGrowth > 0) {
    const delta = getDailyDetectionDelta(state.upgrades, baseGrowth);
    const lethal = det + delta >= detMax;
    if (lethal) {
      ctx.fillStyle = COLORS.magenta;
      ctx.font = FONT.bold(14);
      ctx.fillText(t('dayEnd.detLethal'), cx, H / 2 + 5 + extraY);
    } else {
      const sign = delta >= 0 ? `+${delta}` : `${delta}`;
      ctx.fillStyle = delta > 0 ? COLORS.magenta : COLORS.green;
      ctx.font = FONT.bold(14);
      ctx.fillText(t('dayEnd.detWarn', { delta: sign }), cx, H / 2 + 5 + extraY);
    }
    extraY += 22;
  }
  const baseY = H / 2 + 15 + extraY;
  state.buttons.dayEndRig = null;
  const hasCats = getUnlockedCategories(state.day, state.demoMode).length > 0;
  if (hasCats) {
    const stBtn = { x: cx - 95, y: baseY, w: 190, h: 36 };
    const hov = isHovered(state, stBtn);
    ctx.fillStyle = hov ? 'rgba(136,136,136,0.1)' : 'transparent';
    roundRect(ctx, stBtn.x, stBtn.y, stBtn.w, stBtn.h, 4);
    ctx.fill();
    ctx.strokeStyle = hov ? COLORS.cyan : COLORS.grayLight;
    ctx.lineWidth = 1;
    roundRect(ctx, stBtn.x, stBtn.y, stBtn.w, stBtn.h, 4);
    ctx.stroke();
    ctx.fillStyle = hov ? COLORS.cyan : COLORS.grayLight;
    ctx.font = FONT.size(12);
    ctx.fillText(t('dayEnd.rigTab'), cx, stBtn.y + 22);
    state.buttons.dayEndRig = stBtn;
  }
  const btnW = 230;
  const btnH = 48;
  const btnX = cx - btnW / 2;
  const btnY = baseY + (hasCats ? 50 : 0);

  const dayBtn = { x: btnX, y: btnY, w: btnW, h: btnH };
  const dayBtnHover = isHovered(state, dayBtn);

  ctx.fillStyle = dayBtnHover ? 'rgba(0,229,255,0.1)' : COLORS.bgLight;
  roundRect(ctx, btnX, btnY, btnW, btnH, 4);
  ctx.fill();
  ctx.strokeStyle = COLORS.cyan;
  ctx.lineWidth = 2;
  roundRect(ctx, btnX, btnY, btnW, btnH, 4);
  ctx.stroke();
  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(16);
  ctx.textAlign = 'center';
  ctx.fillText(t('dayEnd.nextDay', { day: state.day + 1 }), cx, btnY + btnH / 2 + 5);
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  ctx.fillText(t('dayEnd.pressEnter'), cx, btnY + btnH + 22);

  state.buttons.nextDay = dayBtn;
}

/** Schermata game over. */
export function drawGameOver(state, ctx, W, H) {
  ctx.fillStyle = 'rgba(0,0,0,0.92)';
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2;
  ctx.fillStyle = COLORS.magenta;
  ctx.font = FONT.bold(32);
  ctx.textAlign = 'center';
  ctx.fillText(t('dayEnd.detected'), cx, H / 2 - 30);

  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(14);
  ctx.fillText(t('dayEnd.gameOver'), cx, H / 2 + 10);

  ctx.fillStyle = COLORS.textDim;
  ctx.font = FONT.size(12);
  ctx.fillText(t('dayEnd.daySummary', { day: state.day, money: state.money }), cx, H / 2 + 40);

  // Restart button
  const btnW = 200;
  const btnH = 42;
  const btnX = cx - btnW / 2;
  const btnY = H / 2 + 65;
  const btn = { x: btnX, y: btnY, w: btnW, h: btnH };
  const hovered = isHovered(state, btn);

  ctx.fillStyle = hovered ? 'rgba(255,0,64,0.1)' : COLORS.bgLight;
  roundRect(ctx, btnX, btnY, btnW, btnH, 4);
  ctx.fill();
  ctx.strokeStyle = hovered ? COLORS.magenta : COLORS.gray;
  ctx.lineWidth = hovered ? 2 : 1;
  roundRect(ctx, btnX, btnY, btnW, btnH, 4);
  ctx.stroke();

  ctx.fillStyle = hovered ? COLORS.magenta : COLORS.grayLight;
  ctx.font = FONT.bold(14);
  ctx.fillText(t('dayEnd.restart'), cx, btnY + btnH / 2 + 5);
  state.buttons.restart = btn;
}
