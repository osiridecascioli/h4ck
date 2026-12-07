/**
 * Day-end report screen.
 * Shows earnings summary, then continues on key/click.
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
  ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
  ctx.fillRect(0, 0, CW, CH);

  const cx = CW / 2;
  const startY = CH / 2 - 90;

  // Title
  ctx.textAlign = 'center';
  ctx.font = FONT.bold(28);
  ctx.fillStyle = COLORS.green;
  ctx.fillText(`DAY ${state.day} COMPLETE`, cx, startY);

  // Divider line
  ctx.strokeStyle = COLORS.grayDark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 150, startY + 15);
  ctx.lineTo(cx + 150, startY + 15);
  ctx.stroke();

  // Stats
  ctx.font = FONT.size(18);
  ctx.fillStyle = COLORS.text;
  ctx.fillText(`Hacks: ${state.dayHits}`, cx, startY + 55);

  ctx.font = FONT.bold(22);
  ctx.fillStyle = COLORS.green;
  ctx.fillText(`+$${state.dayMoney}`, cx, startY + 90);

  // Total
  ctx.font = FONT.size(15);
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText(`Total: $${state.money}`, cx, startY + 125);

  // Continue prompt (blinking)
  const blink = Math.floor(Date.now() / 500) % 2 === 0;
  if (blink) {
    ctx.font = FONT.size(14);
    ctx.fillStyle = COLORS.grayLight;
    ctx.fillText('[ PRESS ANY KEY OR CLICK ]', cx, startY + 175);
  }
}
