import { describe, it, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import './test-helper.js';
import { startFinale, finishFinaleFeedback, selectFinaleOption } from '../src/systems/finale.js';
import { FINALE_VARIANT, getFinaleDay } from '../src/systems/jobs.js';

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
    jobs: [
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
    s.jobs[0].isFinale = false;
    const ok = startFinale(s, 0);
    assert.equal(ok, false);
  });

  it('non inizia se target non available', () => {
    const s = makeState();
    s.jobs[0].status = 'hacked';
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
    s.jobs[0].reward = 50000;
    for (let i = 0; i < 4; i++) {
      s.hack.feedback = { type: 'correct', index: 0 };
      finishFinaleFeedback(s);
    }
    assert.equal(s.hack, null);
    assert.equal(s.finaleComplete, true);
    assert.equal(s.jobs[0].status, 'hacked');
    assert.equal(s.money, 50000);
  });

  it('round sbagliato → detection +1, hack terminato, torna IDLE', () => {
    s.hack.feedback = { type: 'wrong', index: 1 };
    s.stats = { earned: 0, spent: 0, hacked: 0, failed: 0, skipped: 0 };
    finishFinaleFeedback(s);
    assert.equal(s.detection, 1);
    assert.equal(s.hack, null);
    assert.equal(s.jobs[0].status, 'available'); // può ritentare
    assert.equal(s.stats.failed, 1);
  });

  it('errore che porta a game over → target resta available', () => {
    s.detection = 6; // max è 7, +1 → game over
    s.hack.feedback = { type: 'wrong', index: 1 };
    finishFinaleFeedback(s);
    assert.equal(s.detection, 7);
    assert.equal(s.hack, null);
    assert.equal(s.jobs[0].status, 'available');
  });
});

describe('selectFinaleOption', () => {
  it('imposta feedback correct per risposta giusta', () => {
    const origSetTimeout = globalThis.setTimeout;
    globalThis.setTimeout = mock.fn();

    const s = makeState();
    startFinale(s, 0);
    s.hack.phase = 'choose';
    const correctIdx = s.hack.round.correctIndex;

    selectFinaleOption(s, correctIdx);

    assert.equal(s.hack.feedback.type, 'correct');
    assert.equal(s.hack.feedback.index, correctIdx);

    globalThis.setTimeout = origSetTimeout;
  });

  it('imposta feedback wrong per risposta sbagliata', () => {
    const origSetTimeout = globalThis.setTimeout;
    globalThis.setTimeout = mock.fn();

    const s = makeState();
    startFinale(s, 0);
    s.hack.phase = 'choose';
    const wrongIdx = (s.hack.round.correctIndex + 1) % s.hack.round.options.length;

    selectFinaleOption(s, wrongIdx);

    assert.equal(s.hack.feedback.type, 'wrong');

    globalThis.setTimeout = origSetTimeout;
  });

  it('non fa nulla se non in fase choose', () => {
    const s = makeState();
    startFinale(s, 0);
    // phase è 'memorize'
    selectFinaleOption(s, 0);
    assert.equal(s.hack.feedback, null);
  });

  it('non fa nulla se feedback già presente', () => {
    const origSetTimeout = globalThis.setTimeout;
    globalThis.setTimeout = mock.fn();

    const s = makeState();
    startFinale(s, 0);
    s.hack.phase = 'choose';
    s.hack.feedback = { type: 'correct', index: 0 };

    selectFinaleOption(s, 1);
    assert.equal(s.hack.feedback.index, 0); // invariato

    globalThis.setTimeout = origSetTimeout;
  });

  it('non fa nulla se hack non è finale', () => {
    const s = makeState();
    startFinale(s, 0);
    s.hack.isFinale = false;
    s.hack.phase = 'choose';

    selectFinaleOption(s, 0);
    assert.equal(s.hack.feedback, null);
  });
});
