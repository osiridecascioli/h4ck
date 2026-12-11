/**
 * Cryptominer: passive income on desktop.
 * v1=$50/s, v2=$150/s, v3=$400/s. Overclock speeds it up.
 */

/** Base income per second by level (0 = disabled). */
const MINER_RATE = [0, 50, 150, 400];

/** Overclock multipliers (same as macro). */
const OVERCLOCK_MULT = [1.0, 1.5, 2.0];

/** Interval between mine ticks (ms). */
const MINE_TICK_MS = 1000;

/**
 * Get miner income per second.
 * @param {number} minerLevel
 * @param {number} overclockLevel
 * @returns {number}
 */
export function getMinerRate(minerLevel, overclockLevel) {
  const base = MINER_RATE[minerLevel] || 0;
  const mult = OVERCLOCK_MULT[overclockLevel] || 1.0;
  return Math.round(base * mult);
}

/**
 * Update cryptominer — ticks on desktop phase only.
 * @param {object} state
 * @param {number} dt
 */
export function updateMiner(state, dt) {
  const rate = getMinerRate(
    state.upgrades.cryptominer,
    state.upgrades.overclock,
  );
  if (rate === 0) return;

  state.minerTimer = (state.minerTimer || 0) + dt;
  if (state.minerTimer >= MINE_TICK_MS) {
    state.minerTimer -= MINE_TICK_MS;
    state.money += rate;
    state.walletDisplay = state.money;
    // Log line for the miner window
    state.minerBlockNum = (state.minerBlockNum || 44200) + 1;
    state.minerLog = state.minerLog || [];
    state.minerLog.push(
      `mining block #${state.minerBlockNum}... FOUND`,
      `reward: $${rate}`,
    );
    // Keep log short
    if (state.minerLog.length > 20) {
      state.minerLog = state.minerLog.slice(-20);
    }
  }
}
