import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig, getConfig } from '../src/config/config.js';

describe('config loader', () => {
  before(async () => { await loadConfig(); });

  it('getConfig ritorna un oggetto', () => {
    const c = getConfig();
    assert.equal(typeof c, 'object');
    assert.ok(c !== null);
  });

  it('ha le sezioni principali', () => {
    const c = getConfig();
    for (const key of ['detection', 'days', 'tiers', 'upgrades', 'combo', 'pattern', 'finale', 'demo']) {
      assert.ok(c[key], `manca sezione: ${key}`);
    }
  });

  it('detection ha maxBase e growth (oggetto giorno → importo)', () => {
    const d = getConfig().detection;
    assert.equal(typeof d.maxBase, 'number');
    assert.equal(typeof d.growth, 'object');
    assert.ok(d.growth['3'] >= 1, 'giorno 3 deve avere growth');
  });

  it('upgrades contiene tutti gli id attesi', () => {
    const ids = Object.keys(getConfig().upgrades);
    for (const id of ['decoder_v2', 'ram_v2', 'script_v1', 'vpn_v1', 'proxy_v1', 'exploit_v1', 'overclock_v1', 'scanner_v1']) {
      assert.ok(ids.includes(id), `manca upgrade: ${id}`);
    }
  });

  it('ogni upgrade ha cost numerico', () => {
    const ups = getConfig().upgrades;
    for (const [id, u] of Object.entries(ups)) {
      assert.equal(typeof u.cost, 'number', `${id} manca cost`);
      assert.ok(u.cost > 0, `${id} cost <= 0`);
    }
  });

  it('tiers ha min/max reward per ogni tier', () => {
    const t = getConfig().tiers;
    for (const tier of ['1', '2', '3']) {
      assert.ok(t[tier].rewardMin > 0);
      assert.ok(t[tier].rewardMax >= t[tier].rewardMin);
    }
  });

  it('combo.multipliers è un array di numeri', () => {
    const m = getConfig().combo.multipliers;
    assert.ok(Array.isArray(m));
    assert.ok(m.length >= 3);
    for (const v of m) assert.equal(typeof v, 'number');
  });

  it('finale.rounds è un array non vuoto', () => {
    const r = getConfig().finale.rounds;
    assert.ok(Array.isArray(r));
    assert.ok(r.length >= 1);
  });
});
