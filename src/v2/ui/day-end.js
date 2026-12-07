/**
 * Day-end report screen.
 * Clean hierarchy: title → big earnings → secondary stats → prompt.
 * Aesthetic: Midnight Protocol — white primary, size for hierarchy.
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

  // Day title (small, secondary)
  ctx.textAlign = 'center';
  ctx.font = FONT.size(14);
  ctx.fillStyle = COLORS.grayLight;
  ctx.fillText(`DAY ${state.day}`, cx, startY);

  // Divider
  ctx.strokeStyle = COLORS.grayDark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 100, startY + 12);
  ctx.lineTo(cx + 100, startY + 12);
  ctx.stroke();

  // Big earnings (the hero number)
  ctx.font = FONT.bold(42);
  ctx.fillStyle = COLORS.text;
  ctx.fillText(`+$${state.dayMoney}`, cx, startY + 65);

  // Hack count (smaller, dimmer)
  ctx.font = FONT.size(15);
  ctx.fillStyle = COLORS.grayLight;
  ctx.fillText(`${state.dayHits} hacks`, cx, startY + 100);

  // Total (secondary info)
  ctx.font = FONT.size(13);
  ctx.fillStyle = COLORS.gray;
  ctx.fillText(`TOTAL  $${state.money}`, cx, startY + 135);

  // Continue prompt (blinking, well separated)
  const blink = Math.floor(Date.now() / 500) % 2 === 0;
  if (blink) {
    ctx.font = FONT.size(12);
    ctx.fillStyle = COLORS.grayDark;
    ctx.fillText('press any key', cx, startY + 195);
  }
}
