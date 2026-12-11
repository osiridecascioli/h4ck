import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  UPGRADES, isOwned, reqMet, getUpgradeStatus, getVisibleUpgrades,
  filterNextLevel, buyUpgrade,
} from '../src/v2/upgrades.js';
import { createStateV2 } from '../src/v2/state.js';

describe('UPGRADES', () => {
  it('contiene almeno 15 upgrade', () => {
    assert.ok(UPGRADES.length >= 15);
  });

  it('ogni upgrade ha id, name, desc, cost, category, key, icon', () => {
    for (const u of UPGRADES) {
      assert.ok(u.id, `missing id`);
      assert.ok(u.name, `missing name on ${u.id}`);
      assert.ok(u.cost > 0, `cost <= 0 on ${u.id}`);
      assert.ok(u.category, `missing category on ${u.id}`);
      assert.ok(u.key, `missing key on ${u.id}`);
      assert.ok(u.icon, `missing icon on ${u.id}`);
      assert.ok(u.tooltipDesc, `missing tooltipDesc on ${u.id}`);
    }
  });

  it('id sono univoci', () => {
    const ids = UPGRADES.map((u) => u.id);
    assert.equal(new Set(ids).size, ids.length);
  });

  it('ogni requires punta a un id valido', () => {
    for (const u of UPGRADES) {
      if (u.requires) {
        assert.ok(UPGRADES.find((r) => r.id === u.requires),
          `${u.id} requires ${u.requires} non trovato`);
      }
    }
  });

  it('no macro upgrades (merged into decoder)', () => {
    assert.ok(!UPGRADES.some((u) => u.key === 'macro'));
  });
});

describe('isOwned', () => {
  it('CPU 0 → cpu_1 non owned', () => {
    assert.equal(isOwned({ cpu: 0 }, UPGRADES.find((u) => u.id === 'cpu_1')), false);
  });

  it('CPU 1 → cpu_1 owned', () => {
    assert.equal(isOwned({ cpu: 1 }, UPGRADES.find((u) => u.id === 'cpu_1')), true);
  });

  it('flag: webAccess false → non owned', () => {
    assert.equal(isOwned({ webAccess: false }, UPGRADES.find((u) => u.id === 'web')), false);
  });

  it('flag: webAccess true → owned', () => {
    assert.equal(isOwned({ webAccess: true }, UPGRADES.find((u) => u.id === 'web')), true);
  });
});

describe('reqMet', () => {
  it('no requires → sempre true', () => {
    assert.equal(reqMet({}, UPGRADES.find((u) => u.id === 'cpu_1')), true);
  });

  it('cpu_2 richiede cpu_1 → false senza', () => {
    assert.equal(reqMet({ cpu: 0 }, UPGRADES.find((u) => u.id === 'cpu_2')), false);
  });

  it('cpu_2 richiede cpu_1 → true con cpu ≥ 1', () => {
    assert.equal(reqMet({ cpu: 1 }, UPGRADES.find((u) => u.id === 'cpu_2')), true);
  });

  it('decoder_1 richiede ram_1', () => {
    assert.equal(reqMet({ ram: 0 }, UPGRADES.find((u) => u.id === 'decoder_1')), false);
    assert.equal(reqMet({ ram: 1 }, UPGRADES.find((u) => u.id === 'decoder_1')), true);
  });
});

describe('getVisibleUpgrades', () => {
  it('day 1 → solo upgrade senza day gate (prereq-only)', () => {
    const vis = getVisibleUpgrades(1);
    // No day-gated upgrades, only prereq-gated ones (decoder, miner, oc, botnet)
    assert.ok(vis.every((u) => !u.day));
  });

  it('day 2 → + CPU + RAM', () => {
    const vis = getVisibleUpgrades(2);
    assert.ok(vis.some((u) => u.key === 'cpu'));
    assert.ok(vis.some((u) => u.key === 'ram'));
  });

  it('day 3 → + HTTP Kit', () => {
    const vis = getVisibleUpgrades(3);
    assert.ok(vis.some((u) => u.key === 'webAccess'));
    assert.ok(!vis.some((u) => u.key === 'dnsAccess'));
  });

  it('day 4 → + VPN + DNS (tutti gli upgrade day-gated)', () => {
    const vis = getVisibleUpgrades(4);
    assert.ok(vis.some((u) => u.key === 'vpn'));
    assert.ok(vis.some((u) => u.key === 'dnsAccess'));
    // All upgrades visible at day 4
    assert.equal(vis.length, UPGRADES.length);
  });
});

describe('getUpgradeStatus', () => {
  it('owned', () => {
    const s = createStateV2();
    s.upgrades.cpu = 1;
    assert.equal(getUpgradeStatus(s.upgrades, 10000, UPGRADES.find((u) => u.id === 'cpu_1')), 'owned');
  });

  it('locked (req not met)', () => {
    const s = createStateV2();
    assert.equal(getUpgradeStatus(s.upgrades, 10000, UPGRADES.find((u) => u.id === 'cpu_2')), 'locked');
  });

  it('available (req met + enough money)', () => {
    const s = createStateV2();
    assert.equal(getUpgradeStatus(s.upgrades, 10000, UPGRADES.find((u) => u.id === 'cpu_1')), 'available');
  });

  it('expensive (req met, not enough money)', () => {
    const s = createStateV2();
    assert.equal(getUpgradeStatus(s.upgrades, 100, UPGRADES.find((u) => u.id === 'cpu_1')), 'expensive');
  });
});

describe('buyUpgrade', () => {
  it('acquisto riuscito: scala money, imposta level', () => {
    const s = createStateV2();
    s.money = 5000;
    const upg = UPGRADES.find((u) => u.id === 'cpu_1');
    const ok = buyUpgrade(s, upg);
    assert.equal(ok, true);
    assert.equal(s.money, 2500);
    assert.equal(s.upgrades.cpu, 1);
  });

  it('acquisto flag: webAccess', () => {
    const s = createStateV2();
    s.money = 2000;
    const upg = UPGRADES.find((u) => u.id === 'web');
    assert.equal(buyUpgrade(s, upg), true);
    assert.equal(s.upgrades.webAccess, true);
    assert.equal(s.money, 800);
  });

  it('già owned → false', () => {
    const s = createStateV2();
    s.money = 5000;
    s.upgrades.cpu = 1;
    assert.equal(buyUpgrade(s, UPGRADES.find((u) => u.id === 'cpu_1')), false);
  });

  it('req non soddisfatto → false', () => {
    const s = createStateV2();
    s.money = 50000;
    assert.equal(buyUpgrade(s, UPGRADES.find((u) => u.id === 'cpu_2')), false);
  });

  it('soldi insufficienti → false', () => {
    const s = createStateV2();
    s.money = 100;
    assert.equal(buyUpgrade(s, UPGRADES.find((u) => u.id === 'cpu_1')), false);
  });
});

describe('filterNextLevel', () => {
  it('senza upgrade, mostra solo livello 1 per ogni catena', () => {
    const s = createStateV2();
    const visible = getVisibleUpgrades(4); // all upgrades
    const filtered = filterNextLevel(visible, s.upgrades);
    // CPU chain: only cpu_1 (not cpu_2, cpu_3)
    assert.ok(filtered.some((u) => u.id === 'cpu_1'));
    assert.ok(!filtered.some((u) => u.id === 'cpu_2'));
    assert.ok(!filtered.some((u) => u.id === 'cpu_3'));
  });

  it('con cpu_1 owned, mostra cpu_2 (non cpu_1 né cpu_3)', () => {
    const s = createStateV2();
    s.upgrades.cpu = 1;
    const filtered = filterNextLevel(getVisibleUpgrades(4), s.upgrades);
    assert.ok(!filtered.some((u) => u.id === 'cpu_1'));
    assert.ok(filtered.some((u) => u.id === 'cpu_2'));
    assert.ok(!filtered.some((u) => u.id === 'cpu_3'));
  });

  it('flag upgrade (webAccess) visibile se non owned', () => {
    const s = createStateV2();
    const filtered = filterNextLevel(getVisibleUpgrades(4), s.upgrades);
    assert.ok(filtered.some((u) => u.id === 'web'));
  });

  it('flag upgrade (webAccess) nascosto se owned', () => {
    const s = createStateV2();
    s.upgrades.webAccess = true;
    const filtered = filterNextLevel(getVisibleUpgrades(4), s.upgrades);
    assert.ok(!filtered.some((u) => u.id === 'web'));
  });

  it('catena completa (cpu 3) → nessun cpu visibile', () => {
    const s = createStateV2();
    s.upgrades.cpu = 3;
    const filtered = filterNextLevel(getVisibleUpgrades(4), s.upgrades);
    assert.ok(!filtered.some((u) => u.key === 'cpu'));
  });
});
