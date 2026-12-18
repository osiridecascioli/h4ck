/**
 * Phase 3 tick logic — fleet management update.
 * Accumulates dt and fires discrete 1-second ticks.
 */
import CONFIG from './data/config.js';
import { generateFeedLine, FEED_CAP } from './data/feed-lines.js';
import { getTierMult, MAX_TIER } from './data/fleet-meta.js';

const P3 = CONFIG.phase3;

// Mult array indices (matches CONFIG.phase3.multOrder: ["mine","launder","hack","scan"])
const IDX_MINE = 0;
const IDX_LAUNDER = 1;
const IDX_HACK = 2;
const IDX_SCAN = 3;

/**
 * Return warning strings for missing task roles in the fleet.
 * Empty array = all roles covered (or no machines at all).
 * @param {object[]} machines
 * @returns {string[]}
 */
export function getMissingTaskWarnings(machines) {
  if (machines.length === 0) return [];
  const warnings = [];
  const tasks = new Set(machines.map(m => m.task));
  if (!tasks.has('SCAN'))    warnings.push('🔍 No scanner — Hacking blocked');
  if (!tasks.has('LAUNDER')) warnings.push('🧹 No laundering — Patching active');
  if (!tasks.has('HACK'))    warnings.push('⚔️ No hackers assigned');
  return warnings;
}

/**
 * Return a reassign-miners warning when mining is useless.
 * @param {object[]} machines - Fleet machines
 * @param {number} money - Current wallet (unused for now, reserved)
 * @returns {string|null}
 */
export function getReassignWarning(machines) {
  const hasMiners = machines.some(m => m.task === 'MINE');
  if (!hasMiners) return null;
  // Still has room to buy more machines → mining may be useful
  if (machines.length < P3.maxMachines) return null;
  // Any machine not at max tier → might need money for upgrades
  if (machines.some(m => m.tier < MAX_TIER)) return null;
  return '⚠️ All upgrades done — reassign miners to HACK';
}

/**
 * Upgrade a machine to the next tier (v1→v2→v3).
 * @param {object} state - Game state
 * @param {number} slotIndex - Index into machines array
 * @returns {boolean} true if upgrade succeeded
 */
export function upgradeMachine(state, slotIndex) {
  const m = state.phase3.machines[slotIndex];
  if (!m || m.tier >= MAX_TIER) return false;
  const cost = m.tier === 0 ? P3.tierCosts.v2 : P3.tierCosts.v3;
  if (state.money < cost) return false;
  state.money -= cost;
  m.tier += 1;
  return true;
}

/**
 * Update phase 3 state. Called every frame with dt in ms.
 * Accumulates time, fires discrete ticks at CONFIG.phase3.tickMs intervals.
 * @param {object} state - Game state
 * @param {number} dt - Delta time in ms
 */
export function updatePhase3(state, dt) {
  const p3 = state.phase3;
  if (p3.megacorp.breached) return;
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

  // 0. Day counter: 10 ticks = 1 day (consistent with phase 1-2)
  p3.tickCount = (p3.tickCount || 0) + 1;
  if (p3.tickCount % 10 === 0) state.day++;

  // 1. Fortify: megacorp hp grows every tick
  mc.hp += P3.megacorp.fortify;

  // 2. MINE: passive income
  for (const machine of machines) {
    if (machine.task !== 'MINE') continue;
    const mult = getTierMult(machine.type, machine.tier);
    state.money += P3.mineBase * mult[IDX_MINE];
  }

  // 3. SCAN: accumulate vulnerabilities
  for (const machine of machines) {
    if (machine.task !== 'SCAN') continue;
    const mult = getTierMult(machine.type, machine.tier);
    p3.vulns += P3.scanRate * mult[IDX_SCAN];
  }

  // 4. HACK: compute tick damage (capped by scan effectiveness)
  const effectiveness = Math.min(p3.vulns * P3.scanBonus, 1.0);
  let damage = 0;
  for (const machine of machines) {
    if (machine.task !== 'HACK') continue;
    const mult = getTierMult(machine.type, machine.tier);
    damage += P3.hackBase * mult[IDX_HACK] * effectiveness;
  }

  // 5. LAUNDER: reduce natural repair — higher launderPower → less repair
  let launderPower = 0;
  for (const machine of machines) {
    if (machine.task !== 'LAUNDER') continue;
    const mult = getTierMult(machine.type, machine.tier);
    launderPower += P3.launderReduction * mult[IDX_LAUNDER];
  }
  const repairRate = P3.baseRepair * Math.max(0, 1 - launderPower);
  damage -= damage * repairRate;
  damage = Math.max(0, damage);

  mc.damage += damage;

  // 6. Breach check — stop all further ticks
  if (mc.damage >= mc.hp) {
    mc.breached = true;
    return;
  }

  // 7. Feed line: round-robin through active machines
  if (machines.length > 0) {
    const idx = p3.feedTick % machines.length;
    const m = machines[idx];
    p3.feed.push(generateFeedLine(m.id, m.task));
    if (p3.feed.length > FEED_CAP) p3.feed.shift();
    p3.feedTick++;
  }
}
