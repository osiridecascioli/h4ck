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

describe('handleKeydown — rig arrow key navigation', () => {
  it('Enter compra upgrade selezionato dal cursore', () => {
    const s = createState();
    s.phase = 'gameplay';
    s.day = 2;
    s.money = 10000;
    s.showRig = true;
    s.showDayEnd = true; // shop mode
    s.rigGrid = [{ cat: { id: 'decoder' }, nodes: [{ id: 'decoder_v2', cost: 900 }] }];
    s.rigCursor = { cat: 0, node: 0 };

    handleKeydown(s, fakeKey('Enter'));

    assert.ok(s.upgrades.has('decoder_v2'));
  });

  it('frecce spostano il cursore', () => {
    const s = createState();
    s.phase = 'gameplay';
    s.showRig = true;
    s.rigGrid = [
      { cat: { id: 'a' }, nodes: [{ id: 'a1' }, { id: 'a2' }] },
      { cat: { id: 'b' }, nodes: [{ id: 'b1' }] },
    ];
    s.rigCursor = { cat: 0, node: 0 };

    handleKeydown(s, fakeKey('ArrowDown'));
    assert.deepEqual(s.rigCursor, { cat: 0, node: 1 });

    handleKeydown(s, fakeKey('ArrowRight'));
    assert.equal(s.rigCursor.cat, 1);
    assert.equal(s.rigCursor.node, 0); // clamped
  });

  it('Escape chiude la rig e resetta il cursore', () => {
    const s = createState();
    s.phase = 'gameplay';
    s.showRig = true;
    s.rigCursor = { cat: 1, node: 0 };

    handleKeydown(s, fakeKey('Escape'));

    assert.equal(s.showRig, false);
    assert.equal(s.rigCursor, null);
  });
});

describe('handleKeydown — E per end day', () => {
  it('E chiude il giorno quando non in hack', () => {
    const s = createState();
    s.phase = 'gameplay';
    s.actionsLeft = 2;

    handleKeydown(s, fakeKey('E'));

    assert.equal(s.showDayEnd, true);
  });

  it('E non fa nulla durante hack', () => {
    const s = createState();
    s.phase = 'gameplay';
    startHack(s, 0);

    handleKeydown(s, fakeKey('E'));

    assert.notEqual(s.hack, null);
    assert.equal(s.showDayEnd, false);
  });
});

describe('handleKeydown — Space per skip memorize', () => {
  it('Space durante memorize salta il timer', () => {
    const s = createState();
    s.phase = 'gameplay';
    startHack(s, 0);
    assert.equal(s.hack.phase, 'memorize');

    handleKeydown(s, fakeKey(' '));

    assert.equal(s.hack.phase, 'choose');
  });
});

describe('handleKeydown — S per skip hack', () => {
  it('S durante choose salta il hack', () => {
    const s = createState();
    s.phase = 'gameplay';
    startHack(s, 0);
    s.hack.phase = 'choose';
    s.hack.memorizeTimer = 0;

    handleKeydown(s, fakeKey('S'));

    assert.equal(s.hack, null);
  });
});

describe('handleKeydown — splash screen', () => {
  it('tasto normale chiude la splash', () => {
    const s = createState();
    assert.equal(s.phase, 'splash');
    handleKeydown(s, fakeKey('Enter'));
    assert.equal(s.phase, 'gameplay');
  });

  it('Alt non chiude la splash (fix alt-tab)', () => {
    const s = createState();
    handleKeydown(s, fakeKey('Alt'));
    assert.equal(s.phase, 'splash');
  });

  it('Tab non chiude la splash (fix alt-tab)', () => {
    const s = createState();
    handleKeydown(s, fakeKey('Tab'));
    assert.equal(s.phase, 'splash');
  });

  it('Meta/Control non chiudono la splash', () => {
    const s = createState();
    handleKeydown(s, fakeKey('Meta'));
    assert.equal(s.phase, 'splash');
    handleKeydown(s, fakeKey('Control'));
    assert.equal(s.phase, 'splash');
  });
});
