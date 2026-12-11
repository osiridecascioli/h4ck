/**
 * Cryptominer window: shows mining log + $/s rate.
 */

let logEl = null;
let rateEl = null;
let prevLen = 0;
let prevRate = -1;

/** Init DOM refs for miner window. */
export function initMinerDom() {
  logEl = document.getElementById('miner-log');
  rateEl = document.getElementById('miner-rate');
}

/**
 * Render miner window contents.
 * @param {object} state
 */
export function renderMiner(state) {
  if (!logEl || !rateEl) return;
  const log = state.minerLog || [];
  if (log.length !== prevLen) {
    logEl.innerHTML = log.map((l) =>
      `<div class="log-line">${l}</div>`
    ).join('');
    logEl.scrollTop = logEl.scrollHeight;
    prevLen = log.length;
  }
  const rate = state.minerRateDisplay || 0;
  if (rate !== prevRate) {
    rateEl.textContent = rate > 0 ? `$${rate}/s` : '';
    prevRate = rate;
  }
}
