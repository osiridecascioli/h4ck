import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateTargets, randomReward } from '../src/systems/targets.js';
import { DAY, REWARD } from '../src/utils/constants.js';

describe('randomReward', () => {
  it('è nel range [min, max]', () => {
    for (let i = 0; i < 100; i++) {
      const r = randomReward();
      assert.ok(r >= REWARD.min, `${r} < ${REWARD.min}`);
      assert.ok(r <= REWARD.max, `${r} > ${REWARD.max}`);
    }
  });

  it('è arrotondato a multipli di 50', () => {
    for (let i = 0; i < 100; i++) {
      const r = randomReward();
      assert.equal(r % 50, 0, `${r} non è multiplo di 50`);
    }
  });

  it('restituisce un numero', () => {
    assert.equal(typeof randomReward(), 'number');
  });
});

describe('generateTargets', () => {
  it('restituisce il numero corretto di target', () => {
    const targets = generateTargets();
    assert.equal(targets.length, DAY.targetCount);
  });

  it('ogni target ha name e reward', () => {
    const targets = generateTargets();
    for (const t of targets) {
      assert.equal(typeof t.name, 'string');
      assert.ok(t.name.length > 0);
      assert.equal(typeof t.reward, 'number');
    }
  });

  it('reward di ogni target è nel range valido', () => {
    for (let i = 0; i < 20; i++) {
      const targets = generateTargets();
      for (const t of targets) {
        assert.ok(t.reward >= REWARD.min, `${t.reward} < ${REWARD.min}`);
        assert.ok(t.reward <= REWARD.max, `${t.reward} > ${REWARD.max}`);
        assert.equal(t.reward % 50, 0, `${t.reward} non multiplo di 50`);
      }
    }
  });

  it('genera liste diverse a chiamate successive (con alta probabilità)', () => {
    const a = generateTargets().map((t) => t.name).join(',');
    const b = generateTargets().map((t) => t.name).join(',');
    const c = generateTargets().map((t) => t.name).join(',');
    // Almeno 2 su 3 dovrebbero differire
    const allSame = a === b && b === c;
    assert.ok(!allSame, 'Tre generazioni consecutive identiche — improbabile');
  });
});
