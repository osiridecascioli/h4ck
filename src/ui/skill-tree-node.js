/**
 * Skill tree node + tooltip rendering.
 */
import { COLORS, FONT, CANVAS } from '../utils/constants.js';
import { roundRect } from './render-utils.js';
import { t } from '../config/i18n/i18n.js';

const W = CANVAS.width;
const H = CANVAS.height;

/** Disegna un nodo upgrade nella griglia. */
export function drawNode(ctx, u, nx, ny, nw, nh, owned, canBuy, hov, keyHint) {
  // Background
  if (owned) ctx.fillStyle = 'rgba(0,255,65,0.08)';
  else if (hov) ctx.fillStyle = 'rgba(0,229,255,0.08)';
  else ctx.fillStyle = COLORS.bgLight;
  roundRect(ctx, nx, ny, nw, nh, 3);
  ctx.fill();

  // Border
  if (owned) ctx.strokeStyle = COLORS.greenDim;
  else if (hov) ctx.strokeStyle = COLORS.cyan;
  else ctx.strokeStyle = canBuy ? COLORS.gray : COLORS.grayDark;
  ctx.lineWidth = owned ? 1.5 : 1;
  roundRect(ctx, nx, ny, nw, nh, 3);
  ctx.stroke();

  // Name
  ctx.fillStyle = owned ? COLORS.greenDim : canBuy ? COLORS.white : COLORS.gray;
  ctx.font = FONT.bold(11);
  ctx.textAlign = 'left';
  ctx.fillText(u.name, nx + 6, ny + 15);

  // Short desc
  ctx.fillStyle = owned ? COLORS.greenDim : COLORS.grayLight;
  ctx.font = FONT.size(9);
  ctx.fillText(u.short, nx + 6, ny + 28);

  // Key hint badge
  if (keyHint) {
    ctx.fillStyle = COLORS.cyan;
    ctx.font = FONT.bold(10);
    ctx.textAlign = 'right';
    ctx.fillText(`[${keyHint}]`, nx + nw - 4, ny + 14);
  }

  // Cost / status
  if (owned) {
    ctx.fillStyle = COLORS.greenDim;
    ctx.font = FONT.bold(10);
    ctx.textAlign = 'right';
    ctx.fillText(t('skillTree.owned'), nx + nw - 6, ny + 42);
  } else {
    ctx.fillStyle = canBuy ? COLORS.green : COLORS.magenta;
    ctx.font = FONT.bold(11);
    ctx.textAlign = 'right';
    ctx.fillText(`$${u.cost}`, nx + nw - 6, ny + 42);
  }
}

/** Disegna tooltip sotto il nodo hoverato. */
export function drawTooltip(ctx, u, box) {
  const pad = 10;
  const desc = t(`upgrades.${u.id}.desc`);
  const sub = u.name + (u.cost ? ` — $${u.cost}` : '');

  // Misura larghezza testo per adattare il tooltip
  ctx.font = FONT.size(10);
  const descW = ctx.measureText(desc).width;
  ctx.font = FONT.size(9);
  const subW = ctx.measureText(sub).width;
  const tipW = Math.max(descW, subW) + pad * 2;
  const tipH = 36;
  let tipX = box.x + box.w / 2 - tipW / 2;
  let tipY = box.y + box.h + 6;

  // Clamp dentro il canvas
  if (tipX < 8) tipX = 8;
  if (tipX + tipW > W - 8) tipX = W - 8 - tipW;
  if (tipY + tipH > H - 8) tipY = box.y - tipH - 6;

  ctx.fillStyle = 'rgba(10,10,10,0.95)';
  roundRect(ctx, tipX, tipY, tipW, tipH, 4);
  ctx.fill();
  ctx.strokeStyle = COLORS.cyan;
  ctx.lineWidth = 1;
  roundRect(ctx, tipX, tipY, tipW, tipH, 4);
  ctx.stroke();

  ctx.fillStyle = COLORS.white;
  ctx.font = FONT.size(10);
  ctx.textAlign = 'left';
  ctx.fillText(desc, tipX + pad, tipY + 14);

  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(9);
  ctx.fillText(sub, tipX + pad, tipY + 28);
}
