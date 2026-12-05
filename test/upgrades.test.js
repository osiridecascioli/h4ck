import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { UPGRADE_DEFS, getAvailableUpgrades, buyUpgrade } from '../src/systems/upgrades.js';
import { createState, startHack, getDetectionMax, nextDay } from '../src/game.js';
import { PATTERN, DAY } from '../src/utils/constants.js';

describe('UPGRADE_DEFS', () => {
  it('contiene almeno 3 upgrade', () => {
    assert.ok(UPGRADE_DEFS.length >= 3);
  });

  it('ogni upgrade ha id, name, desc e cost', () => {
    for (const u of UPGRADE_DEFS) {
      assert.ok(u.id, 'manca id');
      assert.ok(u.name, 'manca name');
      assert.ok(u.desc, 'manca desc');
      assert.ok(typeof u.cost === 'number' && u.cost > 0, 'cost invalido');
    }
  });

  it('gli id sono tutti unici', () => {
    const ids = UPGRADE_DEFS.map((u) => u.id);
    assert.equal(ids.length, new Set(ids).size);
  });
});

describe('getAvailableUpgrades', () => {
  it('restituisce tutti gli upgrade se nessuno posseduto', () => {
    const available = getAvailableUpgrades(new Set());
    assert.equal(available.length, UPGRADE_DEFS.length);
  });

  it('esclude gli upgrade già posseduti', () => {
    const owned = new Set(['cpu_v2']);
    const available = getAvailableUpgrades(owned);
    assert.ok(!available.some((u) => u.id === 'cpu_v2'));
    assert.equal(available.length, UPGRADE_DEFS.length - 1);
  });

  it('restituisce array vuoto se tutti posseduti', () => {
    const owned = new Set(UPGRADE_DEFS.map((u) => u.id));
    const available = getAvailableUpgrades(owned);
    assert.equal(available.length, 0);
  });
});

describe('buyUpgrade', () => {
  let state;

  beforeEach(() => {
    state = createState();
    state.money = 5000;
  });

  it('compra un upgrade valido e scala i soldi', () => {
    const cost = UPGRADE_DEFS.find((u) => u.id === 'cpu_v2').cost;
    const result = buyUpgrade(state, 'cpu_v2');
    assert.equal(result, true);
    assert.ok(state.upgrades.has('cpu_v2'));
    assert.equal(state.money, 5000 - cost);
  });

  it('non compra se soldi insufficienti', () => {
    state.money = 100;
    const result = buyUpgrade(state, 'cpu_v2');
    assert.equal(result, false);
    assert.ok(!state.upgrades.has('cpu_v2'));
    assert.equal(state.money, 100);
  });

  it('non compra un upgrade già posseduto', () => {
    buyUpgrade(state, 'cpu_v2');
    const moneyAfter = state.money;
    const result = buyUpgrade(state, 'cpu_v2');
    assert.equal(result, false);
    assert.equal(state.money, moneyAfter);
  });

  it('non compra un upgrade inesistente', () => {
    const result = buyUpgrade(state, 'nonexistent');
    assert.equal(result, false);
  });

  it('RAM v2 incrementa actionsPerDay e actionsLeft', () => {
    const before = state.actionsPerDay;
    const beforeLeft = state.actionsLeft;
    buyUpgrade(state, 'ram_v2');
    assert.equal(state.actionsPerDay, before + 1);
    assert.equal(state.actionsLeft, beforeLeft + 1);
  });
});

describe('getDetectionMax', () => {
  it('restituisce il valore base senza upgrade', () => {
    const state = createState();
    assert.equal(getDetectionMax(state), PATTERN.detectionMax);
  });

  it('restituisce base +1 con cpu_v3', () => {
    const state = createState();
    state.upgrades.add('cpu_v3');
    assert.equal(getDetectionMax(state), PATTERN.detectionMax + 1);
  });
});

describe('integrazione upgrade + gameplay', () => {
  it('detection max aumentata permette più errori', () => {
    const state = createState();
    state.money = 10000;
    buyUpgrade(state, 'cpu_v3');

    startHack(state, 0);
    state.hack.phase = 'choose';

    // Simula errori fino al vecchio max
    for (let i = 0; i < PATTERN.detectionMax; i++) {
      state.hack.detection = i;
    }
    // Con cpu_v3 non dovrebbe essere ancora game over
    state.hack.detection = PATTERN.detectionMax;
    assert.ok(state.hack.detection < getDetectionMax(state));
  });

  it('RAM v2 persiste al cambio giorno', () => {
    const state = createState();
    state.money = 5000;
    buyUpgrade(state, 'ram_v2');
    const expected = DAY.actionsPerDay + 1;
    assert.equal(state.actionsPerDay, expected);

    nextDay(state);
    assert.equal(state.actionsLeft, expected);
  });
});
