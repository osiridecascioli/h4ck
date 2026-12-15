/**
 * Rig node-graph renderer — replaces the old shop list.
 * Each upgrade is a visual node; lines connect prerequisites.
 */
import {
  UPGRADES, isOwned, reqMet, getUpgradeStatus, buyUpgrade,
} from '../upgrades.js';
import { playUpgradeBuy } from '../../audio.js';
import { attachTooltip, hideTooltip } from './tooltip.js';
import { showPhase2Report } from './dom-phase2-report.js';
import { logPurchase } from '../data/run-log.js';
import { runReboot } from './dom-reboot.js';
import { computeLayout, TOOLBAR_IDS } from '../data/rig-layout.js';

let graph = null;
let prevHash = '';

/** Init rig DOM refs. */
export function initRigDom() {
  graph = document.getElementById('rig-graph');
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
    if (upg.day && upg.day > state.day) return false;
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
 * Layout: toolbar row (Network/toolkit nodes) + separator + column graph.
 * @param {object} state
 */
export function renderRig(state) {
  if (!graph) return;
  const hash = buildHash(state);
  if (hash === prevHash) return;
  prevHash = hash;

  graph.innerHTML = '';

  const visible = getVisibleNodes(state);
  const toolbarNodes = visible.filter((u) => TOOLBAR_IDS.includes(u.id));
  const graphNodes = visible.filter((u) => !TOOLBAR_IDS.includes(u.id));

  // --- Zone 1: toolbar row (Network / toolkit nodes) ---
  if (toolbarNodes.length > 0) {
    const toolbar = document.createElement('div');
    toolbar.className = 'rig-toolbar';
    for (const upg of toolbarNodes) {
      const status = getUpgradeStatus(state.upgrades, state.money, upg);
      const node = createNode(upg, status, state);
      toolbar.appendChild(node);
    }
    graph.appendChild(toolbar);

    const sep = document.createElement('div');
    sep.className = 'rig-separator';
    graph.appendChild(sep);
  }

  // --- Zone 2: column graph ---
  const zone = document.createElement('div');
  zone.className = 'rig-graph-zone';
  graph.appendChild(zone);

  const visibleIds = new Set(graphNodes.map((u) => u.id));
  const layout = computeLayout(graphNodes.map((u) => u.id));

  let maxX = 0;
  let maxY = 0;
  for (const upg of graphNodes) {
    const pos = layout[upg.id];
    if (!pos) continue;
    maxX = Math.max(maxX, pos.x + 110);
    maxY = Math.max(maxY, pos.y + 56);
  }
  // Spacer establishes scrollable height (absolute nodes don't contribute)
  const spacer = document.createElement('div');
  spacer.style.height = `${maxY + 12}px`;
  zone.appendChild(spacer);

  // Draw connector lines first (SVG overlay)
  const svg = buildConnectors(graphNodes, visibleIds, layout, maxX, maxY);
  zone.appendChild(svg);

  // Draw nodes
  for (const upg of graphNodes) {
    const pos = layout[upg.id];
    if (!pos) continue;
    const status = getUpgradeStatus(state.upgrades, state.money, upg);
    const node = createNode(upg, status, state);
    node.style.left = `${pos.x}px`;
    node.style.top = `${pos.y}px`;
    zone.appendChild(node);
  }
}

/** Create a single rig node element. */
function createNode(upg, status, state) {
  const node = document.createElement('div');
  node.className = `rig-node rig-${status}`;
  node.dataset.id = upg.id;
  node.innerHTML = `<div class="rig-header"><span class="rig-icon">${upg.icon}</span><span class="rig-short">${upg.short}</span></div>`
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
    // Endgame: rack server purchased → phase 2 report
    if (upg.id === 'rack_server') {
      hideTooltip();
      state.paused = true;
      setTimeout(() => showPhase2Report(state), 400);
      return;
    }
    const isPc = state.upgrades.cpu >= 1 && state.upgrades.ram >= 1;
    if (isPc && !wasPc) {
      // Close all windows before reboot so they don't show behind the overlay
      hideTooltip();
      for (const key of Object.keys(state.windows)) {
        state.windows[key] = 'closed';
      }
      state.minerLog = [];
      state.paused = true;
      runReboot(state.upgrades, () => { state.paused = false; }, state);
    }
  }
}

/** Build SVG connector lines between prerequisite nodes. */
function buildConnectors(visible, visibleIds, layout, maxX, maxY) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'rig-connectors');
  svg.setAttribute('width', maxX + 12);
  svg.setAttribute('height', maxY + 12);
  for (const upg of visible) {
    if (!upg.requires || !visibleIds.has(upg.requires)) continue;
    const from = layout[upg.requires];
    const to = layout[upg.id];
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
