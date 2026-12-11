/**
 * Shop window (darknet_market) DOM rendering.
 * Renders upgrade list with status: available, owned, locked, expensive.
 */
import {
  UPGRADES, getUpgradeStatus, getVisibleUpgrades, buyUpgrade,
} from '../upgrades.js';
import { playUpgradeBuy } from '../../audio.js';

let container = null;
let prevHash = '';

/** Init shop DOM ref. */
export function initShopDom() {
  container = document.getElementById('shop-list');
}

/**
 * Render the shop list. Called each frame when shop is visible.
 * Uses a hash to avoid unnecessary DOM rebuilds.
 * @param {object} state
 */
export function renderShop(state) {
  if (!container) return;
  const hash = buildHash(state);
  if (hash === prevHash) return;
  prevHash = hash;
  container.innerHTML = '';

  const visible = getVisibleUpgrades(state.day);
  for (const upg of visible) {
    const status = getUpgradeStatus(state.upgrades, state.money, upg);
    const row = document.createElement('div');
    row.className = `shop-row shop-${status}`;

    const info = document.createElement('div');
    info.className = 'shop-info';
    info.innerHTML = `<span class="shop-name">${upg.icon} ${upg.name}</span>`
      + `<span class="shop-desc">${upg.desc}</span>`;

    const price = document.createElement('div');
    price.className = 'shop-price';

    if (status === 'owned') {
      price.textContent = 'OWNED';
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
        if (buyUpgrade(state, upg)) {
          playUpgradeBuy();
          state.walletDisplay = state.money;
          renderShop(state);
        }
      });
    }

    container.appendChild(row);
  }
}

/** Build a hash string from money + upgrades + day to detect changes. */
function buildHash(state) {
  const u = state.upgrades;
  return `${state.money}:${state.day}:${u.cpu}${u.ram}${u.webAccess}${u.dnsAccess}`
    + `${u.decoder}${u.cryptominer}${u.botnet}${u.vpn}${u.overclock}`;
}
