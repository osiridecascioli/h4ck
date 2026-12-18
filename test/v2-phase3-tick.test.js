import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createStateV2 } from '../src/v2/state.js';
import { updatePhase3, upgradeMachine, getMissingTaskWarnings, getReassignWarning } from '../src/v2/phase3-tick.js';
import { getMegacorpRates } from '../src/v2/phase3-rates.js';
import { getTierMult, TIER_MULTS, MAX_TIER } from '../src/v2/data/fleet-meta.js';
import CONFIG from '../src/v2/data/config.js';

const P3 = CONFIG.phase3;

/** Helper: build a phase3 state with given machines. */
function mkState(machines = [], overrides = {}) {
  const s = createStateV2();
  s.phase = 'phase3';
  s.phase3.machines = machines;
  // Give megacorp a starting hp so fortify + breach tests work reliably
  s.phase3.megacorp.hp = overrides.hp ?? 1500;
  if (overrides.vulns != null) s.phase3.vulns = overrides.vulns;
  return s;
}

/** Fire exactly N ticks synchronously. */
function fireTicks(state, n) {
  updatePhase3(state, P3.tickMs * n);
}

// ─── Accumulation ─────────────────────────────────────────────────────────────

describe('updatePhase3 — accumulation', () => {
  it('dt < tickMs → nessun tick, tickAccum cresce', () => {
    const s = mkState();
    updatePhase3(s, P3.tickMs / 2);
    assert.equal(s.phase3.tickAccum, P3.tickMs / 2);
    assert.equal(s.phase3.megacorp.hp, 1500); // fortify non ancora eseguito
  });

  it('dt = tickMs → esattamente 1 tick, tickAccum = 0', () => {
    const s = mkState();
    updatePhase3(s, P3.tickMs);
    assert.equal(s.phase3.tickAccum, 0);
  });

  it('dt = 2.5 × tickMs → 2 tick, tickAccum = 0.5 × tickMs', () => {
    const s = mkState();
    updatePhase3(s, P3.tickMs * 2.5);
    assert.equal(s.phase3.tickAccum, P3.tickMs * 0.5);
  });
});

// ─── Fortify ──────────────────────────────────────────────────────────────────

describe('tickPhase3 — fortify', () => {
  it('hp cresce di fortify ad ogni tick', () => {
    const s = mkState();
    fireTicks(s, 1);
    assert.equal(s.phase3.megacorp.hp, 1500 + P3.megacorp.fortify);
  });

  it('hp cresce di fortify × N dopo N tick', () => {
    const s = mkState();
    fireTicks(s, 3);
    assert.equal(s.phase3.megacorp.hp, 1500 + P3.megacorp.fortify * 3);
  });
});

// ─── MINE ─────────────────────────────────────────────────────────────────────

describe('tickPhase3 — MINE', () => {
  it('1 macchina balanced MINE per 1 tick → money += mineBase', () => {
    const s = mkState([{ id: 'm1', type: 'balanced', task: 'MINE', tier: 0 }]);
    fireTicks(s, 1);
    const mult = P3.machineTypes.balanced.mult[0]; // IDX_MINE = 0
    assert.equal(s.money, P3.mineBase * mult);
  });

  it('1 macchina gpu_cluster MINE → money += mineBase × 2.0', () => {
    const s = mkState([{ id: 'm1', type: 'gpu_cluster', task: 'MINE', tier: 0 }]);
    fireTicks(s, 1);
    const mult = P3.machineTypes.gpu_cluster.mult[0];
    assert.equal(s.money, P3.mineBase * mult);
  });

  it('2 tick → money raddoppia', () => {
    const s = mkState([{ id: 'm1', type: 'balanced', task: 'MINE', tier: 0 }]);
    fireTicks(s, 2);
    const mult = P3.machineTypes.balanced.mult[0];
    assert.equal(s.money, P3.mineBase * mult * 2);
  });
});

// ─── SCAN ─────────────────────────────────────────────────────────────────────

describe('tickPhase3 — SCAN', () => {
  it('1 macchina balanced SCAN per 1 tick → vulns += scanRate × mult', () => {
    const s = mkState([{ id: 's1', type: 'balanced', task: 'SCAN', tier: 0 }]);
    fireTicks(s, 1);
    const mult = P3.machineTypes.balanced.mult[3]; // IDX_SCAN = 3
    assert.equal(s.phase3.vulns, P3.scanRate * mult);
  });

  it('2 tick → vulns raddoppia', () => {
    const s = mkState([{ id: 's1', type: 'balanced', task: 'SCAN', tier: 0 }]);
    fireTicks(s, 2);
    const mult = P3.machineTypes.balanced.mult[3];
    assert.equal(s.phase3.vulns, P3.scanRate * mult * 2);
  });
});

// ─── HACK ─────────────────────────────────────────────────────────────────────

describe('tickPhase3 — HACK', () => {
  it('hack con 0 vulns → 0 damage (effectiveness = 0)', () => {
    const s = mkState([{ id: 'h1', type: 'balanced', task: 'HACK', tier: 0 }], { vulns: 0 });
    fireTicks(s, 1);
    assert.equal(s.phase3.megacorp.damage, 0);
  });

  it('hack con vulns > 0 → damage proporzionale a effectiveness', () => {
    // Vulns sufficienti per effectiveness = 1.0 (vulns × scanBonus >= 1.0)
    const vulns = 1 / P3.scanBonus; // esattamente effectiveness = 1.0
    const s = mkState([{ id: 'h1', type: 'balanced', task: 'HACK', tier: 0 }], { vulns });
    fireTicks(s, 1);
    const mult = P3.machineTypes.balanced.mult[2]; // IDX_HACK = 2
    // repairRate = 0.25 × max(0, 1-0) = 0.25; net damage = hackBase × 0.75
    const rawDamage = P3.hackBase * mult * 1.0;
    const netDamage = rawDamage - rawDamage * P3.baseRepair;
    assert.ok(
      Math.abs(s.phase3.megacorp.damage - netDamage) < 1e-9,
      `expected ${netDamage}, got ${s.phase3.megacorp.damage}`,
    );
  });

  it('effectiveness è cappata a 1.0', () => {
    const vulns = 100; // molto più del necessario
    const s1 = mkState([{ id: 'h1', type: 'balanced', task: 'HACK', tier: 0 }], { vulns });
    const s2 = mkState([{ id: 'h1', type: 'balanced', task: 'HACK', tier: 0 }], { vulns: vulns * 10 });
    fireTicks(s1, 1);
    fireTicks(s2, 1);
    assert.equal(s1.phase3.megacorp.damage, s2.phase3.megacorp.damage);
  });
});

// ─── Repair & Launder ─────────────────────────────────────────────────────────

describe('tickPhase3 — repair & launder', () => {
  const vulns = 1 / P3.scanBonus; // effectiveness = 1.0

  it('senza launder → damage diminuisce del baseRepair (25%)', () => {
    const s = mkState([{ id: 'h1', type: 'balanced', task: 'HACK', tier: 0 }], { vulns });
    fireTicks(s, 1);
    const mult = P3.machineTypes.balanced.mult[2];
    const rawDamage = P3.hackBase * mult;
    const expected = rawDamage * (1 - P3.baseRepair);
    assert.ok(
      Math.abs(s.phase3.megacorp.damage - expected) < 1e-9,
      `expected ${expected}, got ${s.phase3.megacorp.damage}`,
    );
  });

  it('con launder sufficiente → repairRate = 0, damage non ridotto', () => {
    // 2 proxy_chain LAUNDER → launderPower = 2 × (0.55 × 2.0) = 2.2 ≥ 1.0
    const machines = [
      { id: 'h1', type: 'balanced', task: 'HACK', tier: 0 },
      { id: 'l1', type: 'proxy_chain', task: 'LAUNDER', tier: 0 },
      { id: 'l2', type: 'proxy_chain', task: 'LAUNDER', tier: 0 },
    ];
    const s = mkState(machines, { vulns });
    fireTicks(s, 1);
    const mult = P3.machineTypes.balanced.mult[2];
    const expected = P3.hackBase * mult * 1.0; // no repair
    assert.ok(
      Math.abs(s.phase3.megacorp.damage - expected) < 1e-9,
      `expected ${expected}, got ${s.phase3.megacorp.damage}`,
    );
  });

  it('con 1 launder parziale → damage ridotto meno del 25%', () => {
    const machines = [
      { id: 'h1', type: 'balanced', task: 'HACK', tier: 0 },
      { id: 'l1', type: 'balanced', task: 'LAUNDER', tier: 0 },
    ];
    const s = mkState(machines, { vulns });
    fireTicks(s, 1);
    const mult = P3.machineTypes.balanced.mult[2];
    const rawDamage = P3.hackBase * mult;
    const noLaunder = rawDamage * (1 - P3.baseRepair);
    // With launder, damage > noLaunder (less repair)
    assert.ok(
      s.phase3.megacorp.damage > noLaunder,
      `damage ${s.phase3.megacorp.damage} should be > ${noLaunder} (less repair)`,
    );
  });
});

// ─── Breach ───────────────────────────────────────────────────────────────────

describe('tickPhase3 — breach', () => {
  it('damage < hp → breached = false', () => {
    const vulns = 1 / P3.scanBonus;
    const s = mkState([{ id: 'h1', type: 'balanced', task: 'HACK', tier: 0 }], {
      hp: 1_000_000, vulns,
    });
    fireTicks(s, 1);
    assert.equal(s.phase3.megacorp.breached, false);
  });

  it('damage >= hp → breached = true', () => {
    // Pre-load damage just below hp; 1 tick pushes it over
    const vulns = 1 / P3.scanBonus;
    const s = mkState([{ id: 'h1', type: 'balanced', task: 'HACK', tier: 0 }], {
      hp: 1, vulns,
    });
    // After fortify, hp = 1 + fortify; pre-load damage to surpass it
    s.phase3.megacorp.damage = 1 + P3.megacorp.fortify;
    fireTicks(s, 1);
    assert.equal(s.phase3.megacorp.breached, true);
  });

  it('restituisce breached = true e non lo reimposta a false nei tick successivi', () => {
    const vulns = 1 / P3.scanBonus;
    const s = mkState([{ id: 'h1', type: 'balanced', task: 'HACK', tier: 0 }], {
      hp: 1, vulns,
    });
    s.phase3.megacorp.damage = 1 + P3.megacorp.fortify * 5;
    fireTicks(s, 5);
    assert.equal(s.phase3.megacorp.breached, true);
  });
});

// ─── upgradeMachine ──────────────────────────────────────────────────────────

describe('upgradeMachine', () => {
  function setup() {
    const s = createStateV2();
    s.phase = 'phase3';
    s.money = 300000;
    s.phase3.machines = [{ id: 'n1', type: 'balanced', task: 'MINE', tier: 0 }];
    s.phase3.megacorp.hp = 3000;
    return s;
  }

  it('tier 0→1: scala $90k', () => {
    const s = setup();
    assert.equal(upgradeMachine(s, 0), true);
    assert.equal(s.phase3.machines[0].tier, 1);
    assert.equal(s.money, 210000);
  });

  it('tier 1→2: scala $210k', () => {
    const s = setup();
    s.phase3.machines[0].tier = 1;
    assert.equal(upgradeMachine(s, 0), true);
    assert.equal(s.phase3.machines[0].tier, 2);
    assert.equal(s.money, 90000);
  });

  it('tier 2 (MAX) → no-op', () => {
    const s = setup();
    s.phase3.machines[0].tier = 2;
    assert.equal(upgradeMachine(s, 0), false);
    assert.equal(s.money, 300000);
  });

  it('soldi insufficienti → no-op', () => {
    const s = setup();
    s.money = 100;
    assert.equal(upgradeMachine(s, 0), false);
    assert.equal(s.phase3.machines[0].tier, 0);
  });

  it('slot invalido → false', () => {
    const s = setup();
    assert.equal(upgradeMachine(s, 5), false);
  });
});

// ─── getTierMult ─────────────────────────────────────────────────────────────

describe('getTierMult', () => {
  it('tier 0 corrisponde ai v1 mults del config', () => {
    for (const [type, data] of Object.entries(P3.machineTypes)) {
      assert.deepEqual(getTierMult(type, 0), data.mult, `${type} v1 mismatch`);
    }
  });

  it('tier superiori hanno valori più alti nel ruolo principale', () => {
    // brute_node: HACK index=2, should grow v1→v2→v3
    const v1 = getTierMult('brute_node', 0)[2];
    const v2 = getTierMult('brute_node', 1)[2];
    const v3 = getTierMult('brute_node', 2)[2];
    assert.ok(v2 > v1, `v2 HACK ${v2} should be > v1 ${v1}`);
    assert.ok(v3 > v2, `v3 HACK ${v3} should be > v2 ${v2}`);
  });

  it('tutti i tipi hanno 3 tier con 4 valori ciascuno', () => {
    for (const [type, tiers] of Object.entries(TIER_MULTS)) {
      assert.equal(tiers.length, MAX_TIER + 1, `${type} tier count`);
      for (const mult of tiers) {
        assert.equal(mult.length, 4, `${type} mult length`);
      }
    }
  });
});

// ─── Tier mults in tick calculation ──────────────────────────────────────────

describe('tickPhase3 — tier mults', () => {
  it('macchina tier 2 mina più di tier 0', () => {
    const s1 = mkState([{ id: 'm1', type: 'gpu_cluster', task: 'MINE', tier: 0 }]);
    const s2 = mkState([{ id: 'm1', type: 'gpu_cluster', task: 'MINE', tier: 2 }]);
    fireTicks(s1, 1);
    fireTicks(s2, 1);
    assert.ok(s2.money > s1.money, `tier 2 money ${s2.money} > tier 0 ${s1.money}`);
  });

  it('macchina tier 2 scanna più di tier 0', () => {
    const s1 = mkState([{ id: 's1', type: 'sniffer', task: 'SCAN', tier: 0 }]);
    const s2 = mkState([{ id: 's1', type: 'sniffer', task: 'SCAN', tier: 2 }]);
    fireTicks(s1, 1);
    fireTicks(s2, 1);
    assert.ok(s2.phase3.vulns > s1.phase3.vulns, `tier 2 vulns > tier 0`);
  });
});

// ─── getMegacorpRates ────────────────────────────────────────────────────────

describe('getMegacorpRates', () => {
  it('senza macchine HACK → hackRate = 0, patchRate = 0', () => {
    const s = mkState([{ id: 'm1', type: 'balanced', task: 'MINE', tier: 0 }]);
    const { hackRate, patchRate } = getMegacorpRates(s.phase3);
    assert.equal(hackRate, 0);
    assert.equal(patchRate, 0);
  });

  it('con HACK e vulns → hackRate > 0', () => {
    const s = mkState([{ id: 'h1', type: 'brute_node', task: 'HACK', tier: 0 }], {
      vulns: 1 / P3.scanBonus,
    });
    const { hackRate } = getMegacorpRates(s.phase3);
    assert.ok(hackRate > 0, `hackRate should be > 0, got ${hackRate}`);
  });

  it('con LAUNDER sufficiente → patchRate ≈ 0', () => {
    const s = mkState([
      { id: 'h1', type: 'balanced', task: 'HACK', tier: 0 },
      { id: 'l1', type: 'proxy_chain', task: 'LAUNDER', tier: 0 },
      { id: 'l2', type: 'proxy_chain', task: 'LAUNDER', tier: 0 },
    ], { vulns: 1 / P3.scanBonus });
    const { patchRate } = getMegacorpRates(s.phase3);
    assert.ok(patchRate < 0.01, `patchRate should be near 0, got ${patchRate}`);
  });

  it('fortifyRate corrisponde al config', () => {
    const s = mkState([]);
    const { fortifyRate } = getMegacorpRates(s.phase3);
    assert.equal(fortifyRate, P3.megacorp.fortify);
  });
});

// ─── getMissingTaskWarnings ─────────────────────────────────────────────────

describe('getMissingTaskWarnings', () => {
  it('no machines → no warnings', () => {
    assert.deepEqual(getMissingTaskWarnings([]), []);
  });

  it('only MINE → 3 warnings (SCAN, LAUNDER, HACK)', () => {
    const w = getMissingTaskWarnings([{ task: 'MINE' }]);
    assert.equal(w.length, 3);
    assert.ok(w[0].includes('scanner'));
    assert.ok(w[1].includes('laundering'));
    assert.ok(w[2].includes('hackers'));
  });

  it('all tasks covered → no warnings', () => {
    const machines = [
      { task: 'MINE' }, { task: 'SCAN' }, { task: 'LAUNDER' }, { task: 'HACK' },
    ];
    assert.deepEqual(getMissingTaskWarnings(machines), []);
  });

  it('missing only SCAN → 1 warning about scanner', () => {
    const machines = [{ task: 'MINE' }, { task: 'LAUNDER' }, { task: 'HACK' }];
    const w = getMissingTaskWarnings(machines);
    assert.equal(w.length, 1);
    assert.ok(w[0].includes('scanner'));
  });
});

// ─── getReassignWarning ─────────────────────────────────────────────────────

describe('getReassignWarning', () => {
  const mkMachine = (task, tier = 2) => ({ type: 'balanced', task, tier });

  it('miner on full maxed fleet → warning', () => {
    const machines = [
      mkMachine('MINE'), mkMachine('HACK'), mkMachine('SCAN'),
      mkMachine('LAUNDER'), mkMachine('HACK'),
    ];
    const w = getReassignWarning(machines);
    assert.ok(w);
    assert.ok(w.includes('reassign'));
  });

  it('miner with upgrade available → null', () => {
    const machines = [
      mkMachine('MINE', 0), mkMachine('HACK'), mkMachine('SCAN'),
      mkMachine('LAUNDER'), mkMachine('HACK'),
    ];
    assert.equal(getReassignWarning(machines), null);
  });

  it('no miners → null', () => {
    const machines = [
      mkMachine('HACK'), mkMachine('HACK'), mkMachine('SCAN'),
      mkMachine('LAUNDER'), mkMachine('HACK'),
    ];
    assert.equal(getReassignWarning(machines), null);
  });

  it('fleet not full + miner → null (saving for slot)', () => {
    const machines = [mkMachine('MINE'), mkMachine('HACK')];
    assert.equal(getReassignWarning(machines), null);
  });
});
