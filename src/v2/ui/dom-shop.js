/**
 * Shop window (darknet_market) DOM rendering.
 * Category separators, 4 visual states, icons from upgrade data.
 */
import {
  UPGRADES, getUpgradeStatus, getVisibleUpgrades, filterNextLevel, buyUpgrade,
} from '../upgrades.js';
import { playUpgradeBuy } from '../../audio.js';
import { attachTooltip } from './tooltip.js';
import { logPurchase } from '../data/run-log.js';
import { runReboot } from './dom-reboot.js';

let container = null;
let prevHash = '';

/** Init shop DOM ref. */
export function initShopDom() {
  container = document.getElementById('shop-list');
}

/** Category display names. */
const CAT_LABEL = { hardware: 'HARDWARE', network: 'NETWORK', software: 'SOFTWARE' };

/**
 * Render the shop list with category separators.
 * @param {object} state
 */
export function renderShop(state) {
  if (!container) return;
  const hash = buildHash(state);
  if (hash === prevHash) return;
  prevHash = hash;
  container.innerHTML = '';

  const visible = filterNextLevel(getVisibleUpgrades(state.day), state.upgrades);
  let lastCat = '';

  for (const upg of visible) {
    // Category separator
    if (upg.category !== lastCat) {
      lastCat = upg.category;
      const sep = document.createElement('div');
      sep.className = 'shop-separator';
      sep.textContent = `── ${CAT_LABEL[lastCat] || lastCat} ──`;
      container.appendChild(sep);
    }

    const status = getUpgradeStatus(state.upgrades, state.money, upg);
    const row = document.createElement('div');
    row.className = `shop-row shop-${status}`;

    const info = document.createElement('div');
    info.className = 'shop-info';
    const nameIcon = status === 'locked' ? '🔒' : upg.icon;
    info.innerHTML = `<span class="shop-name">${nameIcon} ${upg.name}</span>`
      + `<span class="shop-desc">${upg.desc}</span>`;

    const price = document.createElement('div');
    price.className = 'shop-price';
    if (status === 'owned') {
      price.textContent = '✓ OWNED';
    } else if (status === 'locked') {
      const req = UPGRADES.find((u) => u.id === upg.requires);
      price.textContent = `Req: ${req ? req.name : '?'}`;
    } else {
      price.textContent = `$${upg.cost.toLocaleString()}`;
    }

    row.appendChild(info);
    row.appendChild(price);

    if (status === 'available') {
      row.addEventListener('click', () => {
        const wasPc = state.upgrades.cpu >= 1 && state.upgrades.ram >= 1;
        if (buyUpgrade(state, upg)) {
          playUpgradeBuy();
          state.walletDisplay = state.money;
          addPurchaseLine(state, upg);
          logPurchase(state.day, upg.id, upg.cost);
          renderShop(state);
          // Trigger reboot if PC upgrade just activated
          const isPc = state.upgrades.cpu >= 1 && state.upgrades.ram >= 1;
          if (isPc && !wasPc) {
            state.paused = true;
            runReboot(state.upgrades, () => { state.paused = false; });
          }
        }
      });
    }

    container.appendChild(row);
    attachTooltip(row, upg, state);
  }
}

/** Add purchase line to activity log (amber). */
function addPurchaseLine(state, upg) {
  state.earningsLog.push({
    text: `🔧 INSTALLED ${upg.name}... -$${upg.cost.toLocaleString()}`,
    purchase: true,
  });
}

/** Build a hash string from money + upgrades + day to detect changes. */
function buildHash(state) {
  const u = state.upgrades;
  return `${state.money}:${state.day}:${u.cpu}${u.ram}${u.webAccess}${u.dnsAccess}`
    + `${u.decoder}${u.cryptominer}${u.botnet}${u.vpn}${u.overclock}`;
}
