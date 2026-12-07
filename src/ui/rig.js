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
const MAX_COLS = 4;
const COL_W = 150;
const COL_GAP = 10;
const NODE_H = 56;
const NODE_GAP = 6;
const CAT_HEADER_H = 24;
const ROW_GAP = 18;

function isHovered(state, box) {
  return state.mouse && hitTest(state.mouse.x, state.mouse.y, box);
}

/** Build visible categories with their nodes. */
function buildCatData(state, shopMode) {
  const unlockedIds = getUnlockedCategories(state.day, state.demoMode);
  const cats = [];
  for (const cat of UPGRADE_CATEGORIES) {
    if (!unlockedIds.includes(cat.id)) continue;
    const all = getUpgradesByCategory(cat.id);
    const nodes = shopMode ? all : all.filter((u) => state.upgrades.has(u.id));
    if (!shopMode && nodes.length === 0) continue;
    cats.push({ cat, nodes });
  }
  return cats;
}

/** Compute Y offset for each row based on actual max nodes per row. */
function rowYOffsets(catData, headerY) {
  const offsets = [headerY];
  let row = 0;
  while (row * MAX_COLS < catData.length) {
    const start = row * MAX_COLS;
    const end = Math.min(start + MAX_COLS, catData.length);
    let maxN = 0;
    for (let i = start; i < end; i++) maxN = Math.max(maxN, catData[i].nodes.length);
    const rowH = CAT_HEADER_H + maxN * (NODE_H + NODE_GAP) + ROW_GAP;
    offsets.push(offsets[row] + rowH);
    row++;
  }
  return offsets;
}

/** Renderizza la rig come overlay. */
export function renderRig(state, ctx) {
  const shopMode = !!state.showDayEnd;
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, W, H);
  state.rigBoxes = [];

  // Header
  ctx.fillStyle = COLORS.cyan;
  ctx.font = FONT.bold(24);
  ctx.textAlign = 'center';
  ctx.fillText(shopMode ? t('rig.header') : t('rig.headerIdle'), W / 2, 42);
  if (shopMode) {
    ctx.fillStyle = COLORS.green;
    ctx.font = FONT.bold(20);
    ctx.fillText(`$${state.money}`, W / 2, 68);
  }
  ctx.fillStyle = COLORS.textDim;
  ctx.font = FONT.size(12);
  ctx.fillText(t(shopMode ? 'rig.close' : 'rig.closeIdle'), W / 2, shopMode ? 88 : 68);

  const catData = buildCatData(state, shopMode);
  const headerY = shopMode ? 100 : 80;
  const rowY = rowYOffsets(catData, headerY);

  let hoveredUpgrade = null;
  let hoveredBox = null;
  state.rigBuyable = [];
  const rigGrid = [];

  for (let c = 0; c < catData.length; c++) {
    const { cat, nodes } = catData[c];
    const row = Math.floor(c / MAX_COLS);
    const col = c % MAX_COLS;
    const rowCatCount = Math.min(MAX_COLS, catData.length - row * MAX_COLS);
    const rowTotalW = rowCatCount * COL_W + (rowCatCount - 1) * COL_GAP;
    const rowStartX = (W - rowTotalW) / 2;
    const cx = rowStartX + col * (COL_W + COL_GAP);
    const catY = rowY[row];

    ctx.fillStyle = cat.color;
    ctx.font = FONT.bold(14);
    ctx.textAlign = 'center';
    ctx.fillText(cat.label, cx + COL_W / 2, catY + 17);

    const nodeStartY = catY + CAT_HEADER_H;
    const catNodes = [];

    for (let n = 0; n < nodes.length; n++) {
      const u = nodes[n];
      const nx = cx + 2;
      const ny = nodeStartY + n * (NODE_H + NODE_GAP);
      const nw = COL_W - 4;
      const owned = state.upgrades.has(u.id);
      const canBuy = shopMode && !owned && state.money >= u.cost;
      if (canBuy) state.rigBuyable.push(u.id);
      const box = { x: nx, y: ny, w: nw, h: NODE_H, id: u.id };
      const hov = isHovered(state, box);
      const cur = state.rigCursor;
      const isCursor = cur && rigGrid.length === cur.cat && n === cur.node;
      if (hov || isCursor) { hoveredUpgrade = u; hoveredBox = box; }
      drawNode(ctx, u, nx, ny, nw, NODE_H, owned, canBuy, hov || isCursor, null);
      state.rigBoxes.push(box);
      catNodes.push(u);
    }
    rigGrid.push({ cat, nodes: catNodes });
  }

  state.rigGrid = rigGrid;
  if (hoveredUpgrade && hoveredBox) drawTooltip(ctx, hoveredUpgrade, hoveredBox);
}
