import { COLORS, FONT } from '../utils/constants.js';
import { drawButton } from './render-utils.js';

/**
 * Render della schermata risultato hack.
 */
export function renderResult(state, ctx, W, H) {
  const r = state.lastResult;

  if (r.success) {
    // Successo
    ctx.fillStyle = COLORS.green;
    ctx.font = FONT.bold(36);
    ctx.textAlign = 'center';
    ctx.fillText('>> BREACH COMPLETE <<', W / 2, 180);

    // Reward
    ctx.fillStyle = COLORS.white;
    ctx.font = FONT.bold(28);
    ctx.fillText(`+ $${r.reward}`, W / 2, 240);

    // Combo info
    if (r.multiplier > 1) {
      ctx.fillStyle = COLORS.yellow;
      ctx.font = FONT.size(18);
      ctx.fillText(`COMBO x${r.combo}  •  MULTIPLIER x${r.multiplier}`, W / 2, 280);

      ctx.fillStyle = COLORS.grayLight;
      ctx.font = FONT.size(14);
      ctx.fillText(`(base $${r.baseReward} × ${r.multiplier})`, W / 2, 310);
    }
  } else {
    // Fallimento
    ctx.fillStyle = COLORS.magenta;
    ctx.font = FONT.bold(36);
    ctx.textAlign = 'center';
    ctx.fillText('>> DETECTED <<', W / 2, 180);

    ctx.fillStyle = COLORS.white;
    ctx.font = FONT.size(18);
    ctx.fillText('Connection terminated. No reward.', W / 2, 240);

    ctx.fillStyle = COLORS.grayLight;
    ctx.font = FONT.size(14);
    ctx.fillText('Combo reset.', W / 2, 275);
  }

  // Bottone continua
  state.buttons.dismiss = drawButton(ctx, '[ CONTINUE ]', W / 2, 400, 200, 50, r.success ? COLORS.green : COLORS.grayLight);
}
