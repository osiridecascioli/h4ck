/**
 * Skill Tree UI — overlay con 7 categorie, accessibile con Tab.
 */
import { COLORS, FONT, CANVAS } from '../utils/constants.js';
import { roundRect, hitTest } from './render-utils.js';
import {
  UPGRADE_CATEGORIES,
  getUpgradesByCategory,
  getUnlockedCategories,
} from '../systems/upgrades.js';

const W = CANVAS.width;
const H = CANVAS.height;

/** Controlla se il mouse è sopra un box. */
function isHovered(state, box) {
  return state.mouse && hitTest(state.mouse.x, state.mouse.y, box);
}

/** Tronca testo se supera maxW, aggiungendo '…'. */
function truncate(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + '…').width > maxW) {
    t = t.slice(0, -1);
  }
  return t + '…';
}

/**
 * Renderizza la skill tree come overlay.
 * Popola state.skillTreeBoxes con hitbox { x, y, w, h, id }.
 */
export function renderSkillTree(state, ctx) {
  // Overlay scuro
  ctx.fillStyle = 'rgba(0,0,0,0.88)';
  ctx.fillRect(0, 0, W, H);

  state.skillTreeBoxes = [];

  // Header
  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(20);
  ctx.textAlign = 'center';
  ctx.fillText('— SKILL TREE —', W / 2, 35);

  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.bold(16);
  ctx.fillText(`$${state.money}`, W / 2, 58);

  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  ctx.fillText('[TAB] close    [click/number] buy', W / 2, 76);

  // Filtra categorie sbloccate per giorno
  const unlockedIds = getUnlockedCategories(state.day);
  const visibleCats = UPGRADE_CATEGORIES.filter((c) => unlockedIds.includes(c.id));
  const cols = visibleCats.length;
  const colW = 118;
  const gap = 5;
  const totalW = cols * colW + (cols - 1) * gap;
  const startX = (W - totalW) / 2;
  const headerY = 92;
  const nodeH = 56;
  const nodeGap = 6;
  const nodeStartY = headerY + 24;

  for (let c = 0; c < cols; c++) {
    const cat = visibleCats[c];
    const cx = startX + c * (colW + gap);
    const upgrades = getUpgradesByCategory(cat.id);

    // Category header
    ctx.fillStyle = cat.color;
    ctx.font = FONT.bold(13);
    ctx.textAlign = 'center';
    ctx.fillText(cat.label, cx + colW / 2, headerY + 12);

    // Nodes
    for (let n = 0; n < upgrades.length; n++) {
      const u = upgrades[n];
      const nx = cx + 2;
      const ny = nodeStartY + n * (nodeH + nodeGap);
      const nw = colW - 4;

      const owned = state.upgrades.has(u.id);
      const reqMet = !u.requires || state.upgrades.has(u.requires);
      const canBuy = !owned && reqMet && state.money >= u.cost;
      const locked = !owned && !reqMet;

      const box = { x: nx, y: ny, w: nw, h: nodeH, id: u.id };
      const hovered = canBuy && isHovered(state, box);

      // Background
      if (owned) {
        ctx.fillStyle = 'rgba(0,255,65,0.08)';
      } else if (hovered) {
        ctx.fillStyle = 'rgba(0,229,255,0.08)';
      } else {
        ctx.fillStyle = COLORS.bgLight;
      }
      roundRect(ctx, nx, ny, nw, nodeH, 3);
      ctx.fill();

      // Border
      if (owned) {
        ctx.strokeStyle = COLORS.greenDim;
      } else if (hovered) {
        ctx.strokeStyle = COLORS.cyan;
      } else if (locked) {
        ctx.strokeStyle = COLORS.grayDark;
      } else {
        ctx.strokeStyle = COLORS.gray;
      }
      ctx.lineWidth = owned ? 1.5 : 1;
      roundRect(ctx, nx, ny, nw, nodeH, 3);
      ctx.stroke();

      // Name
      ctx.fillStyle = owned ? COLORS.greenDim
        : canBuy ? COLORS.white
        : locked ? COLORS.grayDark
        : COLORS.gray;
      ctx.font = FONT.bold(11);
      ctx.textAlign = 'left';
      const textMaxW = nw - 12;
      ctx.fillText(truncate(ctx, u.name, textMaxW), nx + 6, ny + 16);

      // Desc
      ctx.fillStyle = owned ? COLORS.greenDim : COLORS.grayLight;
      ctx.font = FONT.size(10);
      ctx.fillText(truncate(ctx, u.desc, textMaxW), nx + 6, ny + 30);

      // Cost / status
      if (owned) {
        ctx.fillStyle = COLORS.greenDim;
        ctx.font = FONT.bold(11);
        ctx.textAlign = 'right';
        ctx.fillText('OWNED', nx + nw - 6, ny + 46);
      } else if (locked) {
        ctx.fillStyle = COLORS.grayDark;
        ctx.font = FONT.size(10);
        ctx.textAlign = 'right';
        ctx.fillText('LOCKED', nx + nw - 6, ny + 46);
      } else {
        ctx.fillStyle = canBuy ? COLORS.green : COLORS.magenta;
        ctx.font = FONT.bold(12);
        ctx.textAlign = 'right';
        ctx.fillText(`$${u.cost}`, nx + nw - 6, ny + 46);
      }

      state.skillTreeBoxes.push(box);
    }
  }
}
