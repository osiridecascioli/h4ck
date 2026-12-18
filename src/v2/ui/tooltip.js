/**
 * Reusable tooltip component for shop upgrades.
 * Appears on hover with delay, positioned right (or left if no space).
 */
import { UPGRADES } from '../data/upgrades.js';
import { getUpgradeStatus } from '../upgrades.js';

let el = null;
let timer = null;
const DELAY = 300;

/** Create tooltip element (once). */
export function initTooltip() {
  el = document.createElement('div');
  el.id = 'tooltip';
  el.className = 'hidden';
  document.getElementById('v2-root').appendChild(el);
}

/**
 * Attach tooltip behavior to a shop row.
 * @param {HTMLElement} row
 * @param {object} upg - upgrade definition
 * @param {object} state
 */
export function attachTooltip(row, upg, state) {
  row.addEventListener('mouseenter', (e) => {
    clearTimeout(timer);
    timer = setTimeout(() => show(upg, state, row), DELAY);
  });
  row.addEventListener('mouseleave', () => {
    clearTimeout(timer);
    hide();
  });
}

/** Show tooltip next to anchor element. */
function show(upg, state, anchor) {
  if (!el) return;
  const status = getUpgradeStatus(state.upgrades, state.money, upg);
  el.innerHTML = buildContent(upg, status);
  el.classList.remove('hidden');
  position(anchor);
}

/** Hide tooltip. */
function hide() {
  if (el) el.classList.add('hidden');
}

/** Hide tooltip immediately (call when windows close programmatically). */
export function hideTooltip() {
  clearTimeout(timer);
  hide();
}

/** Position tooltip to the right of anchor, or left if no space. */
function position(anchor) {
  const root = document.getElementById('v2-root');
  const rect = anchor.getBoundingClientRect();
  const rootRect = root.getBoundingClientRect();
  const scale = rootRect.width / 1280;
  const relRight = (rect.right - rootRect.left) / scale;
  const relTop = (rect.top - rootRect.top) / scale;

  if (relRight + 290 < 1280) {
    el.style.left = `${relRight + 8}px`;
  } else {
    const relLeft = (rect.left - rootRect.left) / scale;
    el.style.left = `${relLeft - 290}px`;
  }
  el.style.top = `${Math.max(10, relTop)}px`;
}

/**
 * Attach a simple text tooltip to any element (phase 3 etc.).
 * @param {HTMLElement} anchor
 * @param {string} text - plain text tooltip content
 */
export function attachTextTip(anchor, text) {
  anchor.addEventListener('mouseenter', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!el) return;
      el.innerHTML = `<div class="tt-desc">${text}</div>`;
      el.classList.remove('hidden');
      position(anchor);
    }, DELAY);
  });
  anchor.addEventListener('mouseleave', () => {
    clearTimeout(timer);
    hide();
  });
}

/** Build tooltip HTML content. */
function buildContent(upg, status) {
  const costColor = status === 'owned' ? '#555'
    : status === 'expensive' ? '#ff4444' : '#00ff41';
  const costText = status === 'owned' ? 'OWNED'
    : `$${upg.cost.toLocaleString()}`;

  let html = `<div class="tt-title">${upg.icon} ${upg.name}</div>`;
  html += `<div class="tt-cost" style="color:${costColor}">${costText}</div>`;
  html += `<div class="tt-sep"></div>`;
  html += `<div class="tt-desc">${upg.tooltipDesc}</div>`;

  if (upg.requires) {
    const req = UPGRADES.find((u) => u.id === upg.requires);
    if (req) html += `<div class="tt-req">Requires: ${req.name}</div>`;
  }

  // Show what this upgrade unlocks
  const unlocks = UPGRADES.filter((u) => u.requires === upg.id);
  if (unlocks.length) {
    const names = unlocks.map((u) => u.name).join(', ');
    html += `<div class="tt-unlocks">Unlocks: ${names}</div>`;
  }

  return html;
}
