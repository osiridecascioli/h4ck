import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import './test-helper.js';
import {
  TIER1_VARIANTS, TIER2_VARIANTS, TIER3_VARIANTS,
  randomRewardForTier, getUnlockedTiers, generateTargets,
} from '../src/systems/targets.js';

describe('TIER2_VARIANTS', () => {
  it('contiene almeno 1 variante', () => {
    assert.ok(TIER2_VARIANTS.length >= 1);
  });

  it('ogni variante ha i campi richiesti con tier 2', () => {
    for (const v of TIER2_VARIANTS) {
      assert.ok(v.id);
      assert.ok(v.label);
      assert.ok(v.namePrefix);
      assert.equal(v.tier, 2);
      assert.equal(v.actionCost, 2);
      assert.ok(v.symbolCount >= 4);
      assert.ok(v.optionCount >= 3);
      assert.ok(typeof v.similarOptions === 'boolean');
      assert.ok(v.memorizeMs > 0);
    }
  });
});

describe('TIER3_VARIANTS', () => {
  it('contiene almeno 1 variante', () => {
    assert.ok(TIER3_VARIANTS.length >= 1);
  });

  it('ogni variante ha i campi richiesti con tier 3', () => {
    for (const v of TIER3_VARIANTS) {
      assert.ok(v.id);
      assert.ok(v.label);
      assert.ok(v.namePrefix);
      assert.equal(v.tier, 3);
      assert.equal(v.actionCost, 3);
      assert.ok(v.symbolCount >= 4);
      assert.ok(v.optionCount >= 3);
      assert.ok(typeof v.similarOptions === 'boolean');
      assert.ok(v.memorizeMs > 0);
    }
  });
});

describe('getUnlockedTiers', () => {
  it('giorno 1 → solo tier 1', () => {
    assert.deepEqual(getUnlockedTiers(1), [1]);
  });

  it('giorno 4 → solo tier 1', () => {
    assert.deepEqual(getUnlockedTiers(4), [1]);
  });

  it('giorno 5 → tier 1+2', () => {
    assert.deepEqual(getUnlockedTiers(5), [1, 2]);
  });

  it('giorno 7 → tier 1+2', () => {
    assert.deepEqual(getUnlockedTiers(7), [1, 2]);
  });

  it('giorno 8 → tier 1+2+3', () => {
    assert.deepEqual(getUnlockedTiers(8), [1, 2, 3]);
  });

  it('giorno 12 → tier 1+2+3', () => {
    assert.deepEqual(getUnlockedTiers(12), [1, 2, 3]);
  });
});

describe('randomRewardForTier', () => {
  it('tier 1: range 300-700, multiplo di 50', () => {
    for (let i = 0; i < 50; i++) {
      const r = randomRewardForTier(1);
      assert.ok(r >= 300 && r <= 700, `tier 1 reward ${r} fuori range`);
      assert.equal(r % 50, 0);
    }
  });

  it('tier 2: range 2000-4000, multiplo di 50', () => {
    for (let i = 0; i < 50; i++) {
      const r = randomRewardForTier(2);
      assert.ok(r >= 2000 && r <= 4000, `tier 2 reward ${r} fuori range`);
      assert.equal(r % 50, 0);
    }
  });

  it('tier 3: range 7000-12000, multiplo di 50', () => {
    for (let i = 0; i < 50; i++) {
      const r = randomRewardForTier(3);
      assert.ok(r >= 7000 && r <= 12000, `tier 3 reward ${r} fuori range`);
      assert.equal(r % 50, 0);
    }
  });

  it('tier sconosciuto → fallback tier 1', () => {
    for (let i = 0; i < 20; i++) {
      const r = randomRewardForTier(99);
      assert.ok(r >= 300 && r <= 700, `fallback reward ${r} fuori range tier 1`);
    }
  });
});

describe('generateTargets con tier multipli', () => {
  it('giorno 5: contiene almeno 1 target tier 2', () => {
    let found = false;
    for (let i = 0; i < 10; i++) {
      const targets = generateTargets(5);
      if (targets.some((t) => t.variant.tier === 2)) { found = true; break; }
    }
    assert.ok(found, 'nessun target tier 2 generato al giorno 5');
  });

  it('giorno 8: contiene almeno 1 target tier 2 e 1 tier 3', () => {
    let found2 = false;
    let found3 = false;
    for (let i = 0; i < 10; i++) {
      const targets = generateTargets(8);
      if (targets.some((t) => t.variant.tier === 2)) found2 = true;
      if (targets.some((t) => t.variant.tier === 3)) found3 = true;
      if (found2 && found3) break;
    }
    assert.ok(found2, 'nessun target tier 2 al giorno 8');
    assert.ok(found3, 'nessun target tier 3 al giorno 8');
  });

  it('poolSize cambia il numero di target generati', () => {
    const targets = generateTargets(1, 6);
    assert.equal(targets.length, 6);
  });

  it('giorno 12+ include target finale in cima', () => {
    const targets = generateTargets(12);
    assert.ok(targets[0].isFinale, 'primo target deve essere finale');
    assert.equal(targets[0].name, 'MEGACORP_MAINFRAME');
    // Pool normale è invariato (finale non conta come slot)
    assert.ok(targets.length > 4, 'finale aggiunto oltre il pool');
  });

  it('giorno 11 non include target finale', () => {
    const targets = generateTargets(11);
    assert.ok(!targets.some((t) => t.isFinale));
  });

  it('reward tier 2 è nel range corretto', () => {
    for (let i = 0; i < 10; i++) {
      const targets = generateTargets(5);
      for (const t of targets) {
        if (t.variant.tier === 2) {
          assert.ok(t.reward >= 2000 && t.reward <= 4000,
            `tier 2 reward ${t.reward} fuori range`);
        }
      }
    }
  });
});
