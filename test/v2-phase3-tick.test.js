import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createStateV2 } from '../src/v2/state.js';
import { updatePhase3 } from '../src/v2/phase3-tick.js';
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
    const s = mkState([{ id: 'm1', type: 'balanced', task: 'MINE' }]);
    fireTicks(s, 1);
    const mult = P3.machineTypes.balanced.mult[0]; // IDX_MINE = 0
    assert.equal(s.money, P3.mineBase * mult);
  });

  it('1 macchina gpu_cluster MINE → money += mineBase × 2.0', () => {
    const s = mkState([{ id: 'm1', type: 'gpu_cluster', task: 'MINE' }]);
    fireTicks(s, 1);
    const mult = P3.machineTypes.gpu_cluster.mult[0];
    assert.equal(s.money, P3.mineBase * mult);
  });

  it('2 tick → money raddoppia', () => {
    const s = mkState([{ id: 'm1', type: 'balanced', task: 'MINE' }]);
    fireTicks(s, 2);
    const mult = P3.machineTypes.balanced.mult[0];
    assert.equal(s.money, P3.mineBase * mult * 2);
  });
});

// ─── SCAN ─────────────────────────────────────────────────────────────────────

describe('tickPhase3 — SCAN', () => {
  it('1 macchina balanced SCAN per 1 tick → vulns += scanRate × mult', () => {
    const s = mkState([{ id: 's1', type: 'balanced', task: 'SCAN' }]);
    fireTicks(s, 1);
    const mult = P3.machineTypes.balanced.mult[3]; // IDX_SCAN = 3
    assert.equal(s.phase3.vulns, P3.scanRate * mult);
  });

  it('2 tick → vulns raddoppia', () => {
    const s = mkState([{ id: 's1', type: 'balanced', task: 'SCAN' }]);
    fireTicks(s, 2);
    const mult = P3.machineTypes.balanced.mult[3];
    assert.equal(s.phase3.vulns, P3.scanRate * mult * 2);
  });
});

// ─── HACK ─────────────────────────────────────────────────────────────────────

describe('tickPhase3 — HACK', () => {
  it('hack con 0 vulns → 0 damage (effectiveness = 0)', () => {
    const s = mkState([{ id: 'h1', type: 'balanced', task: 'HACK' }], { vulns: 0 });
    fireTicks(s, 1);
    assert.equal(s.phase3.megacorp.damage, 0);
  });

  it('hack con vulns > 0 → damage proporzionale a effectiveness', () => {
    // Vulns sufficienti per effectiveness = 1.0 (vulns × scanBonus >= 1.0)
    const vulns = 1 / P3.scanBonus; // esattamente effectiveness = 1.0
    const s = mkState([{ id: 'h1', type: 'balanced', task: 'HACK' }], { vulns });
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
    const s1 = mkState([{ id: 'h1', type: 'balanced', task: 'HACK' }], { vulns });
    const s2 = mkState([{ id: 'h1', type: 'balanced', task: 'HACK' }], { vulns: vulns * 10 });
    fireTicks(s1, 1);
    fireTicks(s2, 1);
    assert.equal(s1.phase3.megacorp.damage, s2.phase3.megacorp.damage);
  });
});

// ─── Repair & Launder ─────────────────────────────────────────────────────────

describe('tickPhase3 — repair & launder', () => {
  const vulns = 1 / P3.scanBonus; // effectiveness = 1.0

  it('senza launder → damage diminuisce del baseRepair (25%)', () => {
    const s = mkState([{ id: 'h1', type: 'balanced', task: 'HACK' }], { vulns });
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
      { id: 'h1', type: 'balanced', task: 'HACK' },
      { id: 'l1', type: 'proxy_chain', task: 'LAUNDER' },
      { id: 'l2', type: 'proxy_chain', task: 'LAUNDER' },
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
      { id: 'h1', type: 'balanced', task: 'HACK' },
      { id: 'l1', type: 'balanced', task: 'LAUNDER' },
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
    const s = mkState([{ id: 'h1', type: 'balanced', task: 'HACK' }], {
      hp: 1_000_000, vulns,
    });
    fireTicks(s, 1);
    assert.equal(s.phase3.megacorp.breached, false);
  });

  it('damage >= hp → breached = true', () => {
    // Tiny hp so even 1 tick of hack damages enough
    const vulns = 1 / P3.scanBonus;
    const s = mkState([{ id: 'h1', type: 'balanced', task: 'HACK' }], {
      hp: 1, vulns,
    });
    fireTicks(s, 1);
    assert.equal(s.phase3.megacorp.breached, true);
  });

  it('restituisce breached = true e non lo reimposta a false nei tick successivi', () => {
    const vulns = 1 / P3.scanBonus;
    const s = mkState([{ id: 'h1', type: 'balanced', task: 'HACK' }], {
      hp: 1, vulns,
    });
    fireTicks(s, 5);
    assert.equal(s.phase3.megacorp.breached, true);
  });
});
