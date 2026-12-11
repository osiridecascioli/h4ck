/**
 * Rig node-graph renderer — replaces the old shop list.
 * Each upgrade is a visual node; lines connect prerequisites.
 */
import {
  UPGRADES, isOwned, reqMet, getUpgradeStatus, buyUpgrade,
} from '../upgrades.js';
import { playUpgradeBuy } from '../../audio.js';
import { attachTooltip } from './tooltip.js';
import { logPurchase } from '../data/run-log.js';
import { runReboot } from './dom-reboot.js';
import { RIG_LAYOUT } from '../data/rig-layout.js';

let graph = null;
let walletEl = null;
let prevHash = '';

/** Init rig DOM refs. */
export function initRigDom() {
  graph = document.getElementById('rig-graph');
  walletEl = document.getElementById('rig-wallet');
}

/**
 * Get nodes visible in the rig (day + prereq + next-level rules).
 * A node appears if: day <= current AND (no requires OR requires is owned).
 * For chains (same key), only show owned + first unowned.
 * @param {object} state
 * @returns {object[]}
 */
function getVisibleNodes(state) {
  const shown = new Set();
  return UPGRADES.filter((upg) => {
    if ((upg.day || 1) > state.day) return false;
    // Prereq must be owned (or absent)
    if (upg.requires && !isOwned(state.upgrades, UPGRADES.find((u) => u.id === upg.requires))) {
      return false;
    }
    const owned = isOwned(state.upgrades, upg);
    if (owned) return true;
    if (upg.flag) return true;
    // Chain: only first unowned
    if (shown.has(upg.key)) return false;
    shown.add(upg.key);
    return true;
  });
}

/**
 * Render the rig graph. Rebuilds on state change.
 * @param {object} state
 */
export function renderRig(state) {
  if (!graph) return;
  const hash = buildHash(state);
  if (hash === prevHash) return;
  prevHash = hash;

  // Update wallet
  if (walletEl) walletEl.textContent = `$${state.money.toLocaleString()}`;

  graph.innerHTML = '';
  const visible = getVisibleNodes(state);
  const visibleIds = new Set(visible.map((u) => u.id));

  // Compute content bounds
  let maxX = 0;
  let maxY = 0;
  for (const upg of visible) {
    const pos = RIG_LAYOUT[upg.id];
    if (!pos) continue;
    maxX = Math.max(maxX, pos.x + 110);
    maxY = Math.max(maxY, pos.y + 56);
  }
  graph.style.minHeight = `${maxY + 10}px`;

  // Draw connector lines first (SVG overlay)
  const svg = buildConnectors(visible, visibleIds, maxX, maxY);
  graph.appendChild(svg);

  // Draw nodes
  for (const upg of visible) {
    const pos = RIG_LAYOUT[upg.id];
    if (!pos) continue;
    const status = getUpgradeStatus(state.upgrades, state.money, upg);
    const node = createNode(upg, status, state);
    node.style.left = `${pos.x}px`;
    node.style.top = `${pos.y}px`;
    graph.appendChild(node);
  }
}

/** Create a single rig node element. */
function createNode(upg, status, state) {
  const node = document.createElement('div');
  node.className = `rig-node rig-${status}`;
  node.innerHTML = `<span class="rig-icon">${upg.icon}</span>`
    + `<span class="rig-name">${upg.desc}</span>`
    + `<span class="rig-cost">${status === 'owned' ? '✓' : '$' + upg.cost.toLocaleString()}</span>`;

  if (status === 'available') {
    node.addEventListener('click', () => onBuy(upg, state));
  }

  attachTooltip(node, upg, state);
  return node;
}

/** Handle purchase click. */
function onBuy(upg, state) {
  const wasPc = state.upgrades.cpu >= 1 && state.upgrades.ram >= 1;
  if (buyUpgrade(state, upg)) {
    playUpgradeBuy();
    state.walletDisplay = state.money;
    addPurchaseLine(state, upg);
    logPurchase(state.day, upg.id, upg.cost);
    prevHash = ''; // force re-render
    renderRig(state);
    const isPc = state.upgrades.cpu >= 1 && state.upgrades.ram >= 1;
    if (isPc && !wasPc) {
      state.paused = true;
      runReboot(state.upgrades, () => { state.paused = false; });
    }
  }
}

/** Build SVG connector lines between prerequisite nodes. */
function buildConnectors(visible, visibleIds, maxX, maxY) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'rig-connectors');
  svg.setAttribute('width', maxX);
  svg.setAttribute('height', maxY);
  for (const upg of visible) {
    if (!upg.requires || !visibleIds.has(upg.requires)) continue;
    const from = RIG_LAYOUT[upg.requires];
    const to = RIG_LAYOUT[upg.id];
    if (!from || !to) continue;
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', from.x + 55);
    line.setAttribute('y1', from.y + 28);
    line.setAttribute('x2', to.x + 55);
    line.setAttribute('y2', to.y + 28);
    svg.appendChild(line);
  }
  return svg;
}

/** Add purchase line to activity log (amber). */
function addPurchaseLine(state, upg) {
  state.earningsLog.push({
    text: `🔧 INSTALLED ${upg.name}... -$${upg.cost.toLocaleString()}`,
    purchase: true,
  });
}

/** Build a hash string to detect state changes. */
function buildHash(state) {
  const u = state.upgrades;
  return `${state.money}:${state.day}:${u.cpu}${u.ram}${u.webAccess}${u.dnsAccess}`
    + `${u.decoder}${u.cryptominer}${u.botnet}${u.vpn}${u.overclock}`;
}
