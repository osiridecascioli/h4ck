import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import './test-helper.js';
import { generateJobs, randomRewardForTier } from '../src/systems/jobs.js';

describe('randomRewardForTier', () => {
  it('tier 1 è nel range [min, max]', () => {
    for (let i = 0; i < 100; i++) {
      const r = randomRewardForTier(1);
      assert.ok(r >= 300, `${r} < 300`);
      assert.ok(r <= 700, `${r} > 700`);
    }
  });

  it('è arrotondato a multipli di 50', () => {
    for (let i = 0; i < 100; i++) {
      const r = randomRewardForTier(1);
      assert.equal(r % 50, 0, `${r} non è multiplo di 50`);
    }
  });

  it('restituisce un numero', () => {
    assert.equal(typeof randomRewardForTier(1), 'number');
  });
});

describe('generateJobs', () => {
  it('restituisce il numero corretto di target (day 1: 2)', () => {
    const targets = generateJobs();
    assert.equal(targets.length, 2); // day 1: 2 job, no day job
  });

  it('ogni target ha name e reward', () => {
    const targets = generateJobs();
    for (const t of targets) {
      assert.equal(typeof t.name, 'string');
      assert.ok(t.name.length > 0);
      assert.equal(typeof t.reward, 'number');
    }
  });

  it('reward di ogni target è nel range valido', () => {
    for (let i = 0; i < 20; i++) {
      const targets = generateJobs();
      for (const t of targets.filter((j) => !j.isDayJob)) {
        assert.ok(t.reward >= 300, `${t.reward} < 300`);
        assert.ok(t.reward <= 700, `${t.reward} > 700`);
        assert.equal(t.reward % 50, 0, `${t.reward} non multiplo di 50`);
      }
    }
  });

  it('genera liste diverse a chiamate successive (con alta probabilità)', () => {
    const a = generateJobs().map((t) => t.name).join(',');
    const b = generateJobs().map((t) => t.name).join(',');
    const c = generateJobs().map((t) => t.name).join(',');
    // Almeno 2 su 3 dovrebbero differire
    const allSame = a === b && b === c;
    assert.ok(!allSame, 'Tre generazioni consecutive identiche — improbabile');
  });
});
