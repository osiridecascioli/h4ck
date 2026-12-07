/**
 * Day-end report screen.
 * Green = money/success. White = everything else. Gray = decorative only.
 */
import { COLORS, FONT, CANVAS } from '../../utils/constants.js';

const CW = CANVAS.width;
const CH = CANVAS.height;

/**
 * Draw the day-end report overlay.
 * @param {object} state
 * @param {CanvasRenderingContext2D} ctx
 */
export function drawDayEnd(state, ctx) {
  // Dim overlay
  ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
  ctx.fillRect(0, 0, CW, CH);

  const cx = CW / 2;
  const startY = CH / 2 - 110;

  // Day title (white, medium)
  ctx.textAlign = 'center';
  ctx.font = FONT.bold(20);
  ctx.fillStyle = COLORS.text;
  ctx.fillText(`DAY ${state.day}`, cx, startY);

  // Divider
  ctx.strokeStyle = COLORS.grayDark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 120, startY + 14);
  ctx.lineTo(cx + 120, startY + 14);
  ctx.stroke();

  // Earnings — GREEN, big, hero number
  ctx.font = FONT.bold(44);
  ctx.fillStyle = COLORS.green;
  ctx.fillText(`+$${state.dayMoney}`, cx, startY + 70);

  // Hack count (white, medium)
  ctx.font = FONT.size(16);
  ctx.fillStyle = COLORS.text;
  ctx.fillText(`${state.dayHits} hacks completed`, cx, startY + 105);

  // Total (white, smaller)
  ctx.font = FONT.size(13);
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText(`TOTAL  $${state.money}`, cx, startY + 138);

  // Continue prompt (white, blinking, clearly visible)
  const blink = Math.floor(Date.now() / 500) % 2 === 0;
  if (blink) {
    ctx.font = FONT.size(14);
    ctx.fillStyle = COLORS.text;
    ctx.fillText('[ PRESS ANY KEY ]', cx, startY + 195);
  }
}
