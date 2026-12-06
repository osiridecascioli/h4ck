/**
 * Ending screen — report card dopo il finale.
 * Stile terminale, testo verde, sfondo scuro.
 */
import { COLORS, FONT } from '../utils/constants.js';
import { getDetectionMax } from '../systems/upgrades.js';
import { t } from '../config/i18n/i18n.js';

/**
 * Disegna la schermata ending (report card).
 * @param {object} state
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} W - Canvas width
 * @param {number} H - Canvas height
 */
export function drawEnding(state, ctx, W, H) {
  // Sfondo pieno
  ctx.fillStyle = '#050505';
  ctx.fillRect(0, 0, W, H);

  // Scanlines
  ctx.fillStyle = 'rgba(0,255,65,0.03)';
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);

  const cx = W / 2;
  let y = 100;

  // Header
  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.bold(36);
  ctx.textAlign = 'center';
  ctx.fillText(t('ending.title'), cx, y);
  y += 60;

  // Stats
  const stats = state.stats || {};
  const detMax = getDetectionMax(state.upgrades);
  const lines = [
    [t('ending.days'), `${state.day}`],
    [t('ending.earned'), `$${stats.earned || 0}`],
    [t('ending.spent'), `$${stats.spent || 0}`],
    [t('ending.hacked'), `${stats.hacked || 0}`],
    [t('ending.failed'), `${stats.failed || 0}`],
    [t('ending.skipped'), `${stats.skipped || 0}`],
    [t('ending.detection'), `${state.detection}/${detMax}`],
  ];

  ctx.font = FONT.size(18);
  const labelX = cx - 140;
  const valueX = cx + 140;

  for (const [label, value] of lines) {
    ctx.fillStyle = COLORS.grayLight;
    ctx.textAlign = 'right';
    ctx.fillText(label, labelX, y);

    ctx.fillStyle = COLORS.green;
    ctx.textAlign = 'left';
    ctx.fillText(value, valueX - 80, y);
    y += 32;
  }

  // Footer
  y += 30;
  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(14);
  ctx.textAlign = 'center';
  ctx.fillText('> SYSTEM COMPROMISED_', cx, y);

  y += 40;
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(12);
  ctx.fillText(t('ending.restart'), cx, y);
}
