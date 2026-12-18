/**
 * Phase 3 rate calculations for MEGACORP display.
 * Extracted from phase3-tick.js to stay under 150 lines.
 */
import CONFIG from './data/config.js';
import { getTierMult } from './data/fleet-meta.js';

const P3 = CONFIG.phase3;
const IDX_LAUNDER = 1;
const IDX_HACK = 2;

/**
 * Compute per-tick rates for MEGACORP feedback display.
 * @param {object} p3 - state.phase3
 * @returns {{ hackRate: number, patchRate: number, fortifyRate: number }}
 */
export function getMegacorpRates(p3) {
  const machines = p3.machines;
  const effectiveness = Math.min(p3.vulns * P3.scanBonus, 1.0);

  let rawDmg = 0;
  for (const m of machines) {
    if (m.task !== 'HACK') continue;
    rawDmg += P3.hackBase * getTierMult(m.type, m.tier)[IDX_HACK] * effectiveness;
  }

  let launderPower = 0;
  for (const m of machines) {
    if (m.task !== 'LAUNDER') continue;
    launderPower += P3.launderReduction * getTierMult(m.type, m.tier)[IDX_LAUNDER];
  }
  const repairMult = P3.baseRepair * Math.max(0, 1 - launderPower);
  const patchRate = rawDmg * repairMult;
  const hackRate = rawDmg - patchRate;

  return { hackRate, patchRate, fortifyRate: P3.megacorp.fortify };
}
