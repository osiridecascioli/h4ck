import { describe, it } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import { createState, startHack, skipMemorize } from '../src/game.js';
import { handleKeydown } from '../src/input.js';
import { buyUpgrade } from '../src/systems/upgrades.js';

/** Helper: crea un fake KeyboardEvent. */
function fakeKey(key) {
  return { key, preventDefault: () => {} };
}

describe('handleKeydown — skill tree number keys', () => {
  it('tasto 1 compra il primo upgrade comprabile', () => {
    const s = createState();
    s.day = 2; // sblocca CPU
    s.money = 10000;
    s.showSkillTree = true;
    s.skillTreeBuyable = ['cpu_v2', 'cpu_v3'];

    handleKeydown(s, fakeKey('1'));

    assert.ok(s.upgrades.has('cpu_v2'));
  });

  it('tasto fuori range non compra nulla', () => {
    const s = createState();
    s.day = 2;
    s.money = 10000;
    s.showSkillTree = true;
    s.skillTreeBuyable = ['cpu_v2'];

    handleKeydown(s, fakeKey('5'));

    assert.equal(s.upgrades.size, 0);
  });

  it('Escape chiude la skill tree', () => {
    const s = createState();
    s.showSkillTree = true;
    s.skillTreeBuyable = [];

    handleKeydown(s, fakeKey('Escape'));

    assert.equal(s.showSkillTree, false);
  });
});

describe('handleKeydown — E per end day', () => {
  it('E chiude il giorno quando non in hack', () => {
    const s = createState();
    s.actionsLeft = 2;

    handleKeydown(s, fakeKey('E'));

    assert.equal(s.showDayEnd, true);
  });

  it('E non fa nulla durante hack', () => {
    const s = createState();
    startHack(s, 0);

    handleKeydown(s, fakeKey('E'));

    assert.notEqual(s.hack, null);
    assert.equal(s.showDayEnd, false);
  });
});

describe('handleKeydown — Space per skip memorize', () => {
  it('Space durante memorize salta il timer', () => {
    const s = createState();
    startHack(s, 0);
    assert.equal(s.hack.phase, 'memorize');

    handleKeydown(s, fakeKey(' '));

    assert.equal(s.hack.phase, 'choose');
  });
});

describe('handleKeydown — S per skip hack', () => {
  it('S durante choose salta il hack', () => {
    const s = createState();
    startHack(s, 0);
    s.hack.phase = 'choose';
    s.hack.memorizeTimer = 0;

    handleKeydown(s, fakeKey('S'));

    assert.equal(s.hack, null);
  });
});
