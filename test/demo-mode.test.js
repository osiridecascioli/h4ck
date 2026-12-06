import { describe, it } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import { getUnlockedTiers, generateTargets } from '../src/systems/targets.js';
import { getUnlockedCategories } from '../src/systems/upgrades.js';

describe('demo mode — tiers', () => {
  it('giorno 2 normal: solo T1', () => {
    assert.deepEqual(getUnlockedTiers(2, false), [1]);
  });

  it('giorno 2 demo: T1 + T2', () => {
    assert.deepEqual(getUnlockedTiers(2, true), [1, 2]);
  });

  it('giorno 4 demo: T1 + T2 + T3', () => {
    assert.deepEqual(getUnlockedTiers(4, true), [1, 2, 3]);
  });

  it('giorno 4 normal: solo T1', () => {
    assert.deepEqual(getUnlockedTiers(4, false), [1]);
  });
});

describe('demo mode — categories', () => {
  it('giorno 2 demo: tutte le categorie', () => {
    const cats = getUnlockedCategories(2, true);
    assert.equal(cats.length, 8);
    assert.ok(cats.includes('proxy'));
    assert.ok(cats.includes('overclock'));
  });

  it('giorno 2 normal: solo cpu', () => {
    const cats = getUnlockedCategories(2, false);
    assert.equal(cats.length, 1);
    assert.deepEqual(cats, ['cpu']);
  });
});

describe('demo mode — finale day', () => {
  it('giorno 5 demo: include finale target', () => {
    const targets = generateTargets(5, 4, true);
    assert.ok(targets[0].isFinale, 'primo target è finale');
  });

  it('giorno 5 normal: no finale', () => {
    const targets = generateTargets(5, 4, false);
    assert.ok(!targets.some((t) => t.isFinale));
  });
});
