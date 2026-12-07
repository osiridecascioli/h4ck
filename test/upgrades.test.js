import { describe, it, beforeEach } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import { UPGRADE_DEFS, getAvailableUpgrades, getMemorizeBonusMs, buyUpgrade } from '../src/systems/upgrades.js';
import { createState, startHack, getMemorizeTime, nextDay } from '../src/game.js';

describe('UPGRADE_DEFS', () => {
  it('contiene almeno 3 upgrade', () => {
    assert.ok(UPGRADE_DEFS().length >= 3);
  });

  it('ogni upgrade ha id, name, short e cost', () => {
    for (const u of UPGRADE_DEFS()) {
      assert.ok(u.id, 'manca id');
      assert.ok(u.name, 'manca name');
      assert.ok(u.short, 'manca short');
      assert.ok(typeof u.cost === 'number' && u.cost > 0, 'cost invalido');
    }
  });

  it('gli id sono tutti unici', () => {
    const ids = UPGRADE_DEFS().map((u) => u.id);
    assert.equal(ids.length, new Set(ids).size);
  });
});

describe('getAvailableUpgrades', () => {
  it('restituisce tutti gli upgrade se nessuno posseduto', () => {
    const available = getAvailableUpgrades(new Set());
    // Senza requires, tutti gli upgrade sono disponibili
    assert.ok(available.some((u) => u.id === 'decoder_v2'));
    assert.ok(available.some((u) => u.id === 'decoder_v3'));
    assert.ok(available.some((u) => u.id === 'ram_v2'));
    assert.strictEqual(available.length, UPGRADE_DEFS().length);
  });

  it('esclude gli upgrade già posseduti', () => {
    const owned = new Set(['decoder_v2']);
    const available = getAvailableUpgrades(owned);
    assert.ok(!available.some((u) => u.id === 'decoder_v2'));
  });

  it('mostra decoder_v3 quando decoder_v2 è posseduto', () => {
    const owned = new Set(['decoder_v2']);
    const available = getAvailableUpgrades(owned);
    assert.ok(available.some((u) => u.id === 'decoder_v3'));
  });

  it('restituisce array vuoto se tutti posseduti', () => {
    const owned = new Set(UPGRADE_DEFS().map((u) => u.id));
    const available = getAvailableUpgrades(owned);
    assert.equal(available.length, 0);
  });
});

describe('getMemorizeBonusMs', () => {
  it('restituisce 0 senza upgrade', () => {
    assert.equal(getMemorizeBonusMs(new Set()), 0);
  });

  it('aggiunge 1500ms con decoder_v2', () => {
    assert.equal(getMemorizeBonusMs(new Set(['decoder_v2'])), 1500);
  });

  it('aggiunge 3000ms con decoder_v2 + decoder_v3', () => {
    assert.equal(getMemorizeBonusMs(new Set(['decoder_v2', 'decoder_v3'])), 3000);
  });
});

describe('buyUpgrade', () => {
  let state;

  beforeEach(() => {
    state = createState();
    state.money = 10000;
  });

  it('compra un upgrade valido e scala i soldi', () => {
    const cost = UPGRADE_DEFS().find((u) => u.id === 'decoder_v2').cost;
    const result = buyUpgrade(state, 'decoder_v2');
    assert.equal(result, true);
    assert.ok(state.upgrades.has('decoder_v2'));
    assert.equal(state.money, 10000 - cost);
  });

  it('non compra se soldi insufficienti', () => {
    state.money = 100;
    const result = buyUpgrade(state, 'decoder_v2');
    assert.equal(result, false);
    assert.ok(!state.upgrades.has('decoder_v2'));
    assert.equal(state.money, 100);
  });

  it('non compra un upgrade già posseduto', () => {
    buyUpgrade(state, 'decoder_v2');
    const moneyAfter = state.money;
    const result = buyUpgrade(state, 'decoder_v2');
    assert.equal(result, false);
    assert.equal(state.money, moneyAfter);
  });

  it('non compra un upgrade inesistente', () => {
    const result = buyUpgrade(state, 'nonexistent');
    assert.equal(result, false);
  });

  it('compra decoder_v3 direttamente senza decoder_v2', () => {
    const result = buyUpgrade(state, 'decoder_v3');
    assert.equal(result, true);
    assert.ok(state.upgrades.has('decoder_v3'));
    assert.ok(!state.upgrades.has('decoder_v2'));
  });

  it('compra decoder_v3 e decoder_v2 indipendentemente', () => {
    buyUpgrade(state, 'decoder_v3');
    const result = buyUpgrade(state, 'decoder_v2');
    assert.equal(result, true);
    assert.ok(state.upgrades.has('decoder_v3'));
    assert.ok(state.upgrades.has('decoder_v2'));
  });

  it('RAM v2 incrementa actionsPerDay e actionsLeft', () => {
    const before = state.actionsPerDay;
    const beforeLeft = state.actionsLeft;
    buyUpgrade(state, 'ram_v2');
    assert.equal(state.actionsPerDay, before + 1);
    assert.equal(state.actionsLeft, beforeLeft + 1);
  });
});

describe('getMemorizeTime', () => {
  it('restituisce il tempo base senza upgrade', () => {
    const state = createState();
    assert.equal(getMemorizeTime(state), 3000);
  });

  it('aumenta con decoder_v2', () => {
    const state = createState();
    state.upgrades.add('decoder_v2');
    assert.equal(getMemorizeTime(state), 4500);
  });

  it('aumenta ancora con decoder_v3', () => {
    const state = createState();
    state.upgrades.add('decoder_v2');
    state.upgrades.add('decoder_v3');
    assert.equal(getMemorizeTime(state), 6000);
  });
});

describe('integrazione upgrade + gameplay', () => {
  it('memorize timer usa il bonus CPU quando si inizia un hack', () => {
    const state = createState();
    state.money = 5000;
    buyUpgrade(state, 'decoder_v2');
    startHack(state, 0);
    // Timer = variant base + bonus CPU (1500ms per decoder_v2)
    const expectedBase = state.jobs[0].variant.memorizeMs;
    assert.equal(state.hack.memorizeTimer, expectedBase + 1500);
  });

  it('RAM v2 persiste al cambio giorno', () => {
    const state = createState();
    state.money = 5000;
    state.day = 3; // base 3 azioni
    state.actionsPerDay = 3;
    buyUpgrade(state, 'ram_v2');
    const expected = 3 + 1; // base day 3 + RAM v2
    assert.equal(state.actionsPerDay, expected);

    nextDay(state); // → day 4: base 3 + RAM 1 = 4
    assert.equal(state.actionsLeft, expected);
  });
});
