/**
 * RIG upgrade UI — overlay con categorie, accessibile con Tab.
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
  ctx.fillText('— RIG UPGRADES —', W / 2, 35);

  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.bold(16);
  ctx.fillText(`$${state.money}`, W / 2, 58);

  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  ctx.fillText('[TAB] close    [click] buy', W / 2, 76);

  // Filtra categorie sbloccate per giorno
  const unlockedIds = getUnlockedCategories(state.day, state.demoMode);
  const visibleCats = UPGRADE_CATEGORIES.filter((c) => unlockedIds.includes(c.id));

  // Grid layout: max 4 colonne per riga
  const maxCols = 4;
  const colW = 110;
  const colGap = 6;
  const nodeH = 52;
  const nodeGap = 5;
  const maxNodesPerCat = 3; // massimo upgrade per categoria
  const catHeaderH = 20;
  const catBlockH = catHeaderH + maxNodesPerCat * (nodeH + nodeGap);
  const rowGap = 14;
  const headerY = 86;

  for (let c = 0; c < visibleCats.length; c++) {
    const cat = visibleCats[c];
    const upgrades = getUpgradesByCategory(cat.id);

    // Posizione nella griglia
    const row = Math.floor(c / maxCols);
    const col = c % maxCols;
    const rowCatCount = Math.min(maxCols, visibleCats.length - row * maxCols);
    const rowTotalW = rowCatCount * colW + (rowCatCount - 1) * colGap;
    const rowStartX = (W - rowTotalW) / 2;
    const cx = rowStartX + col * (colW + colGap);
    const rowY = headerY + row * (catBlockH + rowGap);

    // Category header
    ctx.fillStyle = cat.color;
    ctx.font = FONT.bold(12);
    ctx.textAlign = 'center';
    ctx.fillText(cat.label, cx + colW / 2, rowY + 14);

    const nodeStartY = rowY + catHeaderH;

    // Nodes
    for (let n = 0; n < upgrades.length; n++) {
      const u = upgrades[n];
      const nx = cx + 2;
      const ny = nodeStartY + n * (nodeH + nodeGap);
      const nw = colW - 4;

      const owned = state.upgrades.has(u.id);
      const canBuy = !owned && state.money >= u.cost;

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
      } else {
        ctx.strokeStyle = canBuy ? COLORS.gray : COLORS.grayDark;
      }
      ctx.lineWidth = owned ? 1.5 : 1;
      roundRect(ctx, nx, ny, nw, nodeH, 3);
      ctx.stroke();

      // Name
      ctx.fillStyle = owned ? COLORS.greenDim
        : canBuy ? COLORS.white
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
