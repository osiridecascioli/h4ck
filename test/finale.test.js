import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import './test-helper.js';
import { startFinale, finishFinaleFeedback } from '../src/systems/finale.js';
import { FINALE_VARIANT, getFinaleDay } from '../src/systems/targets.js';

function makeState() {
  return {
    day: getFinaleDay(),
    money: 0,
    actionsLeft: 5,
    actionsPerDay: 5,
    detection: 0,
    detectionMax: 7,
    combo: 0,
    hack: null,
    phase: 'gameplay',
    upgrades: new Set(),
    effects: [],
    flash: null,
    shakeTime: 0,
    finaleComplete: false,
    targets: [
      {
        name: 'MEGACORP_MAINFRAME',
        reward: 0,
        variant: FINALE_VARIANT,
        status: 'available',
        isFinale: true,
      },
    ],
  };
}

describe('startFinale', () => {
  it('inizia il finale hack', () => {
    const s = makeState();
    const ok = startFinale(s, 0);
    assert.equal(ok, true);
    assert.ok(s.hack);
    assert.equal(s.hack.isFinale, true);
    assert.equal(s.hack.finaleRound, 0);
    assert.equal(s.hack.totalRounds, 4);
  });

  it('costa tutte le azioni', () => {
    const s = makeState();
    startFinale(s, 0);
    assert.equal(s.actionsLeft, 0);
  });

  it('non inizia se hack già attivo', () => {
    const s = makeState();
    s.hack = { some: 'hack' };
    const ok = startFinale(s, 0);
    assert.equal(ok, false);
  });

  it('non inizia se target non è finale', () => {
    const s = makeState();
    s.targets[0].isFinale = false;
    const ok = startFinale(s, 0);
    assert.equal(ok, false);
  });

  it('non inizia se target non available', () => {
    const s = makeState();
    s.targets[0].status = 'hacked';
    const ok = startFinale(s, 0);
    assert.equal(ok, false);
  });
});

describe('finishFinaleFeedback', () => {
  let s;
  beforeEach(() => {
    s = makeState();
    startFinale(s, 0);
  });

  it('round corretto → avanza al prossimo round', () => {
    s.hack.feedback = { type: 'correct', index: 0 };
    finishFinaleFeedback(s);
    assert.equal(s.hack.finaleRound, 1);
    assert.equal(s.hack.phase, 'memorize');
    assert.equal(s.finaleComplete, false);
  });

  it('4 round corretti → vittoria con reward', () => {
    s.targets[0].reward = 50000;
    for (let i = 0; i < 4; i++) {
      s.hack.feedback = { type: 'correct', index: 0 };
      finishFinaleFeedback(s);
    }
    assert.equal(s.hack, null);
    assert.equal(s.finaleComplete, true);
    assert.equal(s.targets[0].status, 'hacked');
    assert.equal(s.money, 50000);
  });

  it('round sbagliato → detection +1, continua stesso round', () => {
    const roundBefore = s.hack.finaleRound;
    s.hack.feedback = { type: 'wrong', index: 1 };
    finishFinaleFeedback(s);
    assert.equal(s.detection, 1);
    assert.equal(s.hack.finaleRound, roundBefore);
    assert.equal(s.hack.finaleErrors, 1);
    assert.equal(s.hack.phase, 'memorize');
  });

  it('errore che porta a game over → target resta available', () => {
    s.detection = 6; // max è 7, +1 → game over
    s.hack.feedback = { type: 'wrong', index: 1 };
    finishFinaleFeedback(s);
    assert.equal(s.detection, 7);
    assert.equal(s.hack, null);
    assert.equal(s.targets[0].status, 'available');
  });
});
