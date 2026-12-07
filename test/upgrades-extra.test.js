import { describe, it } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import {
  getUpgradesByCategory, getJobPoolSize, getUnlockedCategories,
  UPGRADE_DEFS, UPGRADE_CATEGORIES,
} from '../src/systems/upgrades.js';

describe('getUpgradesByCategory', () => {
  it('restituisce solo upgrade della categoria richiesta', () => {
    const decoderUpgrades = getUpgradesByCategory('decoder');
    assert.ok(decoderUpgrades.length > 0);
    for (const u of decoderUpgrades) {
      assert.equal(u.category, 'decoder');
    }
  });

  it('ram ha almeno 3 upgrade', () => {
    const ramUpgrades = getUpgradesByCategory('ram');
    assert.ok(ramUpgrades.length >= 3);
  });

  it('categoria inesistente → array vuoto', () => {
    const result = getUpgradesByCategory('nonexistent');
    assert.equal(result.length, 0);
  });

  it('ogni categoria ha almeno 1 upgrade', () => {
    for (const cat of UPGRADE_CATEGORIES) {
      const upgrades = getUpgradesByCategory(cat.id);
      assert.ok(upgrades.length >= 1, `${cat.id} ha 0 upgrade`);
    }
  });
});

describe('getJobPoolSize', () => {
  it('base = 4', () => {
    assert.equal(getJobPoolSize(new Set()), 4);
  });

  it('scanner v1 = 5', () => {
    assert.equal(getJobPoolSize(new Set(['scanner_v1'])), 5);
  });

  it('scanner v1+v2 = 6', () => {
    assert.equal(getJobPoolSize(new Set(['scanner_v1', 'scanner_v2'])), 6);
  });

  it('scanner v1+v2+v3 = 7', () => {
    assert.equal(getJobPoolSize(new Set(['scanner_v1', 'scanner_v2', 'scanner_v3'])), 7);
  });
});

describe('getUnlockedCategories', () => {
  it('giorno 1 → nessuna categoria', () => {
    const cats = getUnlockedCategories(1);
    assert.equal(cats.length, 0);
  });

  it('giorno 2 → solo decoder', () => {
    const cats = getUnlockedCategories(2);
    assert.deepEqual(cats, ['decoder']);
  });

  it('giorno 5 → decoder, scanner, ram, vpn', () => {
    const cats = getUnlockedCategories(5);
    assert.equal(cats.length, 4);
    assert.ok(cats.includes('scanner'));
    assert.ok(cats.includes('vpn'));
  });

  it('giorno 9 → tutte le 8 categorie', () => {
    const cats = getUnlockedCategories(9);
    assert.equal(cats.length, 8);
    assert.ok(cats.includes('proxy'));
    assert.ok(cats.includes('exploit'));
    assert.ok(cats.includes('overclock'));
  });
});

describe('UPGRADE_CATEGORIES', () => {
  it('contiene 8 categorie', () => {
    assert.equal(UPGRADE_CATEGORIES.length, 8);
  });

  it('ogni categoria ha id, label e color', () => {
    for (const c of UPGRADE_CATEGORIES) {
      assert.ok(c.id);
      assert.ok(c.label);
      assert.ok(c.color && c.color.startsWith('#'));
    }
  });

  it('id sono tutti unici', () => {
    const ids = UPGRADE_CATEGORIES.map((c) => c.id);
    assert.equal(ids.length, new Set(ids).size);
  });
});
