/**
 * RIG upgrade UI — overlay con categorie, accessibile con Tab.
 */
import { COLORS, FONT, CANVAS } from '../utils/constants.js';
import { hitTest } from './render-utils.js';
import { t } from '../config/i18n/i18n.js';
import {
  UPGRADE_CATEGORIES,
  getUpgradesByCategory,
  getUnlockedCategories,
} from '../systems/upgrades.js';
import { drawNode, drawTooltip } from './skill-tree-node.js';

const W = CANVAS.width;
const H = CANVAS.height;

/** Controlla se il mouse è sopra un box. */
function isHovered(state, box) {
  return state.mouse && hitTest(state.mouse.x, state.mouse.y, box);
}

/**
 * Renderizza la skill tree come overlay.
 * Popola state.skillTreeBoxes con hitbox { x, y, w, h, id }.
 */
export function renderSkillTree(state, ctx) {
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, W, H);
  state.skillTreeBoxes = [];

  // Header
  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(20);
  ctx.textAlign = 'center';
  ctx.fillText(t('skillTree.header'), W / 2, 35);
  ctx.fillStyle = COLORS.green;
  ctx.font = FONT.bold(16);
  ctx.fillText(`$${state.money}`, W / 2, 58);
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  ctx.fillText(t('skillTree.close'), W / 2, 76);

  const unlockedIds = getUnlockedCategories(state.day, state.demoMode);
  const visibleCats = UPGRADE_CATEGORIES.filter((c) => unlockedIds.includes(c.id));

  // Grid layout
  const maxCols = 4;
  const colW = 110;
  const colGap = 6;
  const nodeH = 48;
  const nodeGap = 5;
  const maxNodes = 3;
  const catHeaderH = 20;
  const catBlockH = catHeaderH + maxNodes * (nodeH + nodeGap);
  const rowGap = 14;
  const headerY = 86;

  let hoveredUpgrade = null;
  let hoveredBox = null;
  let buyIdx = 0;
  state.skillTreeBuyable = [];

  for (let c = 0; c < visibleCats.length; c++) {
    const cat = visibleCats[c];
    const upgrades = getUpgradesByCategory(cat.id);
    const row = Math.floor(c / maxCols);
    const col = c % maxCols;
    const rowCatCount = Math.min(maxCols, visibleCats.length - row * maxCols);
    const rowTotalW = rowCatCount * colW + (rowCatCount - 1) * colGap;
    const rowStartX = (W - rowTotalW) / 2;
    const cx = rowStartX + col * (colW + colGap);
    const rowY = headerY + row * (catBlockH + rowGap);

    ctx.fillStyle = cat.color;
    ctx.font = FONT.bold(12);
    ctx.textAlign = 'center';
    ctx.fillText(cat.label, cx + colW / 2, rowY + 14);

    const nodeStartY = rowY + catHeaderH;

    for (let n = 0; n < upgrades.length; n++) {
      const u = upgrades[n];
      const nx = cx + 2;
      const ny = nodeStartY + n * (nodeH + nodeGap);
      const nw = colW - 4;
      const owned = state.upgrades.has(u.id);
      const canBuy = !owned && state.money >= u.cost;
      const keyHint = canBuy && buyIdx < 9 ? buyIdx + 1 : null;
      if (canBuy && buyIdx < 9) state.skillTreeBuyable.push(u.id);
      if (canBuy) buyIdx++;
      const box = { x: nx, y: ny, w: nw, h: nodeH, id: u.id };
      const hov = isHovered(state, box);

      if (hov) { hoveredUpgrade = u; hoveredBox = box; }

      drawNode(ctx, u, nx, ny, nw, nodeH, owned, canBuy, hov, keyHint);
      state.skillTreeBoxes.push(box);
    }
  }

  if (hoveredUpgrade && hoveredBox) {
    drawTooltip(ctx, hoveredUpgrade, hoveredBox);
  }
}
