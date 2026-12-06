/**
 * Day end overlay + game over screen.
 */
import { COLORS, FONT } from '../utils/constants.js';
import { roundRect, hitTest } from './render-utils.js';
import { getDetectionMax, getDailyDetectionDelta, getUnlockedCategories } from '../systems/upgrades.js';

/** Controlla se il mouse è sopra un box. */
function isHovered(state, box) {
  return state.mouse && hitTest(state.mouse.x, state.mouse.y, box);
}

/** Overlay fine giorno: stats, skill tree button, next day button. */
export function drawDayEndOverlay(state, ctx, W, H) {
  ctx.fillStyle = 'rgba(0,0,0,0.80)';
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2;

  // Header
  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(24);
  ctx.textAlign = 'center';
  ctx.fillText(`— END OF DAY ${state.day} —`, cx, H / 2 - 60);

  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.bold(20);
  ctx.fillText(`$${state.money}`, cx, H / 2 - 25);

  // Detection — mostra forecast solo se detection è già attiva
  const detMax = getDetectionMax(state.upgrades);
  const det = state.detection;
  const nd = state.day + 1;
  const willIncrease = nd % 2 === 1 && nd >= 3;
  const detAfter = willIncrease ? det + getDailyDetectionDelta(state.upgrades) : det;

  if (det === 0 && !willIncrease) {
    // Niente da mostrare — detection non è ancora rilevante
  } else {
    const warn = det > detMax * 0.6;
    ctx.font = FONT.size(13);
    if (willIncrease && detAfter !== det) {
      // Mostra "3/5 → 4/5" per rendere chiaro il cambiamento
      ctx.fillStyle = warn ? COLORS.magenta : COLORS.grayLight;
      ctx.fillText(`Detection: ${det}/${detMax}  →  ${detAfter}/${detMax}`, cx, H / 2 + 10);
    } else {
      ctx.fillStyle = warn ? COLORS.magenta : COLORS.grayLight;
      ctx.fillText(`Detection: ${det}/${detMax}`, cx, H / 2 + 10);
    }
  }

  // Skill tree button — solo se ci sono categorie sbloccate
  state.buttons.dayEndSkillTree = null;
  const hasCats = getUnlockedCategories(state.day, state.demoMode).length > 0;
  if (hasCats) {
    const stBtnW = 190;
    const stBtnH = 36;
    const stBtnX = cx - stBtnW / 2;
    const stBtnY = H / 2 + 20;
    const stBtn = { x: stBtnX, y: stBtnY, w: stBtnW, h: stBtnH };
    const stBtnHover = isHovered(state, stBtn);

    ctx.fillStyle = stBtnHover ? 'rgba(136,136,136,0.1)' : 'transparent';
    roundRect(ctx, stBtnX, stBtnY, stBtnW, stBtnH, 4);
    ctx.fill();
    ctx.strokeStyle = COLORS.grayLight;
    ctx.lineWidth = 1;
    roundRect(ctx, stBtnX, stBtnY, stBtnW, stBtnH, 4);
    ctx.stroke();

    ctx.fillStyle = COLORS.grayLight;
    ctx.font = FONT.size(12);
    ctx.fillText('RIG [TAB]', cx, stBtnY + stBtnH / 2 + 4);
    state.buttons.dayEndSkillTree = stBtn;
  }

  // Next day button
  const btnW = 230;
  const btnH = 48;
  const btnX = cx - btnW / 2;
  const btnY = H / 2 + 75;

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
  ctx.fillText(`[ DAY ${state.day + 1} ]`, cx, btnY + btnH / 2 + 5);

  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  ctx.fillText('press ENTER', cx, btnY + btnH + 22);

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
  ctx.fillText('DETECTED', cx, H / 2 - 30);

  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(14);
  ctx.fillText('Detection reached maximum. Game over.', cx, H / 2 + 10);

  ctx.fillStyle = COLORS.gray;
  ctx.font = FONT.size(12);
  ctx.fillText(`Day ${state.day} — $${state.money} earned`, cx, H / 2 + 40);
  ctx.fillText('Refresh to restart', cx, H / 2 + 65);
}
