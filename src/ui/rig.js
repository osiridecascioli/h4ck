/**
 * RIG upgrade UI — overlay con categorie, accessibile con Tab.
 * IDLE: mostra solo upgrade posseduti (il tuo PC).
 * DAY-END: mostra tutto, prezzi e acquisti attivi (il negozio).
 */
import { COLORS, FONT, CANVAS } from '../utils/constants.js';
import { hitTest } from './render-utils.js';
import { t } from '../config/i18n/i18n.js';
import {
  UPGRADE_CATEGORIES,
  getUpgradesByCategory,
  getUnlockedCategories,
} from '../systems/upgrades.js';
import { drawNode, drawTooltip } from './rig-node.js';

const W = CANVAS.width;
const H = CANVAS.height;

function isHovered(state, box) {
  return state.mouse && hitTest(state.mouse.x, state.mouse.y, box);
}

/** Renderizza la rig come overlay. */
export function renderRig(state, ctx) {
  const shopMode = !!state.showDayEnd;
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, W, H);
  state.rigBoxes = [];

  // Header
  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(20);
  ctx.textAlign = 'center';
  const title = shopMode ? t('rig.header') : t('rig.headerIdle');
  ctx.fillText(title, W / 2, 35);
  if (shopMode) {
    ctx.fillStyle = COLORS.green;
    ctx.font = FONT.bold(16);
    ctx.fillText(`$${state.money}`, W / 2, 58);
  }
  ctx.fillStyle = COLORS.grayLight;
  ctx.font = FONT.size(11);
  ctx.fillText(t('rig.close'), W / 2, shopMode ? 76 : 58);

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
  const headerY = shopMode ? 86 : 68;

  let hoveredUpgrade = null;
  let hoveredBox = null;
  state.rigBuyable = [];
  // Build grid: array of { cat, nodes[] } for arrow nav
  const rigGrid = [];

  for (let c = 0; c < visibleCats.length; c++) {
    const cat = visibleCats[c];
    const upgrades = getUpgradesByCategory(cat.id);
    const nodes = shopMode ? upgrades : upgrades.filter((u) => state.upgrades.has(u.id));
    if (!shopMode && nodes.length === 0) continue;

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
    const catNodes = [];

    for (let n = 0; n < nodes.length; n++) {
      const u = nodes[n];
      const nx = cx + 2;
      const ny = nodeStartY + n * (nodeH + nodeGap);
      const nw = colW - 4;
      const owned = state.upgrades.has(u.id);
      const canBuy = shopMode && !owned && state.money >= u.cost;
      if (canBuy) state.rigBuyable.push(u.id);
      const box = { x: nx, y: ny, w: nw, h: nodeH, id: u.id };
      const hov = isHovered(state, box);
      const cur = state.rigCursor;
      const isCursor = cur && rigGrid.length === cur.cat && n === cur.node;
      if (hov || isCursor) { hoveredUpgrade = u; hoveredBox = box; }
      drawNode(ctx, u, nx, ny, nw, nodeH, owned, canBuy, hov || isCursor, null);
      state.rigBoxes.push(box);
      catNodes.push(u);
    }
    rigGrid.push({ cat, nodes: catNodes });
  }

  state.rigGrid = rigGrid;

  if (hoveredUpgrade && hoveredBox) {
    drawTooltip(ctx, hoveredUpgrade, hoveredBox);
  }
}
