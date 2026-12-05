import { COLORS, FONT } from '../utils/constants.js';
import { drawButton } from './render-utils.js';

/**
 * Render della schermata fine giorno.
 */
export function renderDayEnd(state, ctx, W, H) {
  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(28);
  ctx.textAlign = 'center';
  ctx.fillText(`— END OF DAY ${state.day} —`, W / 2, 160);

  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(16);
  ctx.fillText('All actions spent. Day complete.', W / 2, 210);

  // Riepilogo
  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.bold(22);
  ctx.fillText(`TOTAL: $${state.money}`, W / 2, 280);

  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(14);
  ctx.fillText(`Hacks completed today: ${state.combo}`, W / 2, 320);

  // Bottone next day
  state.buttons.nextDay = drawButton(ctx, `[ START DAY ${state.day + 1} ]`, W / 2, 420, 240, 50, COLORS.cyan);
}
