/**
 * Phase 3 tick logic — fleet management update.
 * Accumulates dt and fires discrete 1-second ticks.
 */
import CONFIG from './data/config.js';

const P3 = CONFIG.phase3;

// Mult array indices (matches CONFIG.phase3.multOrder: ["mine","launder","hack","scan"])
const IDX_MINE = 0;
const IDX_LAUNDER = 1;
const IDX_HACK = 2;
const IDX_SCAN = 3;

/**
 * Update phase 3 state. Called every frame with dt in ms.
 * Accumulates time, fires discrete ticks at CONFIG.phase3.tickMs intervals.
 * @param {object} state - Game state
 * @param {number} dt - Delta time in ms
 */
export function updatePhase3(state, dt) {
  const p3 = state.phase3;
  p3.tickAccum += dt;
  while (p3.tickAccum >= P3.tickMs) {
    p3.tickAccum -= P3.tickMs;
    tickPhase3(state);
  }
}

/**
 * Run one discrete tick of phase 3 logic (1 real second).
 * @param {object} state - Game state
 */
function tickPhase3(state) {
  const p3 = state.phase3;
  const mc = p3.megacorp;
  const machines = p3.machines;

  // 1. Fortify: megacorp hp grows every tick
  mc.hp += P3.megacorp.fortify;

  // 2. MINE: passive income
  for (const machine of machines) {
    if (machine.task !== 'MINE') continue;
    const mult = P3.machineTypes[machine.type].mult;
    state.money += P3.mineBase * mult[IDX_MINE];
  }

  // 3. SCAN: accumulate vulnerabilities
  for (const machine of machines) {
    if (machine.task !== 'SCAN') continue;
    const mult = P3.machineTypes[machine.type].mult;
    p3.vulns += P3.scanRate * mult[IDX_SCAN];
  }

  // 4. HACK: compute tick damage (capped by scan effectiveness)
  const effectiveness = Math.min(p3.vulns * P3.scanBonus, 1.0);
  let damage = 0;
  for (const machine of machines) {
    if (machine.task !== 'HACK') continue;
    const mult = P3.machineTypes[machine.type].mult;
    damage += P3.hackBase * mult[IDX_HACK] * effectiveness;
  }

  // 5. LAUNDER: reduce natural repair — higher launderPower → less repair
  let launderPower = 0;
  for (const machine of machines) {
    if (machine.task !== 'LAUNDER') continue;
    const mult = P3.machineTypes[machine.type].mult;
    launderPower += P3.launderReduction * mult[IDX_LAUNDER];
  }
  const repairRate = P3.baseRepair * Math.max(0, 1 - launderPower);
  damage -= damage * repairRate;
  damage = Math.max(0, damage);

  mc.damage += damage;

  // 6. Breach check
  if (mc.damage >= mc.hp) {
    mc.breached = true;
  }
}
