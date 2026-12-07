import { describe, it, beforeEach, mock } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import {
  createState,
  startHack,
  selectOption,
  skipHack,
  finishFeedback,
  nextDay,
  endDayEarly,
  update,
} from '../src/game.js';
import { TIMING } from '../src/utils/constants.js';

/** Crea uno stato con un hack attivo in fase 'choose'. */
function stateWithHack() {
  const state = createState();
  state.phase = 'gameplay';
  startHack(state, 0);
  // Forza la fase a 'choose' (bypassa il timer memorize)
  state.hack.phase = 'choose';
  state.hack.memorizeTimer = 0;
  return state;
}

describe('createState', () => {
  it('restituisce lo stato iniziale con i valori corretti', () => {
    const s = createState();
    assert.equal(s.money, 0);
    assert.equal(s.day, 1);
    assert.equal(s.actionsLeft, 1); // Day 1: 1 azione
    assert.equal(s.combo, 0);
    assert.equal(s.hack, null);
    assert.equal(s.jobs.length, 2); // Day 1: 2 job, no Day Job
    assert.equal(s.showDayEnd, false);
    assert.equal(typeof s.startTime, 'number');
    assert.ok(s.startTime <= Date.now());
    assert.equal(s.phase, 'splash');
    assert.ok(s.splash);
  });
});

describe('startHack', () => {
  it('inizia un hack su un job valido', () => {
    const s = createState();
    startHack(s, 0);
    assert.notEqual(s.hack, null);
    assert.equal(s.hack.jobIndex, 0);
    assert.equal(s.hack.job, s.jobs[0]);
    assert.equal(s.hack.phase, 'memorize');
  });

  it('non inizia se c\'è già un hack attivo', () => {
    const s = createState();
    startHack(s, 0);
    const firstHack = s.hack;
    startHack(s, 1);
    assert.equal(s.hack, firstHack); // Invariato
  });

  it('non inizia se azioni esaurite', () => {
    const s = createState();
    s.actionsLeft = 0;
    startHack(s, 0);
    assert.equal(s.hack, null);
  });

  it('non inizia con indice job non valido', () => {
    const s = createState();
    startHack(s, 99);
    assert.equal(s.hack, null);
  });
});

describe('selectOption — risposta corretta', () => {
  it('imposta feedback correct', () => {
    // Mock setTimeout per evitare side-effect asincrono
    const origSetTimeout = globalThis.setTimeout;
    globalThis.setTimeout = mock.fn();

    const s = stateWithHack();
    const correctIdx = s.hack.round.correctIndex;
    selectOption(s, correctIdx);

    assert.equal(s.hack.feedback.type, 'correct');
    assert.equal(s.hack.feedback.index, correctIdx);

    globalThis.setTimeout = origSetTimeout;
  });
});

describe('selectOption — risposta sbagliata', () => {
  it('imposta feedback wrong', () => {
    const origSetTimeout = globalThis.setTimeout;
    globalThis.setTimeout = mock.fn();

    const s = stateWithHack();
    const correctIdx = s.hack.round.correctIndex;
    const wrongIdx = (correctIdx + 1) % 3;
    selectOption(s, wrongIdx);

    assert.equal(s.hack.feedback.type, 'wrong');

    globalThis.setTimeout = origSetTimeout;
  });
});

describe('selectOption — guardrail', () => {
  it('non fa nulla senza hack attivo', () => {
    const origSetTimeout = globalThis.setTimeout;
    globalThis.setTimeout = mock.fn();

    const s = createState();
    selectOption(s, 0); // Nessun hack attivo
    assert.equal(s.hack, null);

    globalThis.setTimeout = origSetTimeout;
  });

  it('non fa nulla se feedback già presente', () => {
    const origSetTimeout = globalThis.setTimeout;
    globalThis.setTimeout = mock.fn();

    const s = stateWithHack();
    s.hack.feedback = { type: 'correct', index: 0 };
    const fb = s.hack.feedback;
    selectOption(s, 1);
    assert.equal(s.hack.feedback, fb); // Invariato

    globalThis.setTimeout = origSetTimeout;
  });

  it('non fa nulla in fase memorize', () => {
    const origSetTimeout = globalThis.setTimeout;
    globalThis.setTimeout = mock.fn();

    const s = createState();
    startHack(s, 0);
    // phase è 'memorize' di default
    selectOption(s, 0);
    assert.equal(s.hack.feedback, null);

    globalThis.setTimeout = origSetTimeout;
  });
});

describe('finishFeedback — risposta corretta', () => {
  it('aggiunge reward e incrementa combo', () => {
    const s = stateWithHack();
    const reward = s.hack.job.reward;
    s.hack.feedback = { type: 'correct', index: s.hack.round.correctIndex };

    const moneyBefore = s.money;
    const actionsBefore = s.actionsLeft;

    finishFeedback(s);

    assert.equal(s.combo, 1);
    assert.equal(s.money, moneyBefore + reward); // combo 1 → x1.0
    assert.equal(s.actionsLeft, actionsBefore - 1);
    assert.equal(s.hack, null); // hack concluso
  });

  it('applica il moltiplicatore combo', () => {
    const s = stateWithHack();
    s.combo = 2; // Prossimo hack sarà combo 3 → x2.0
    const reward = s.hack.job.reward;
    s.hack.feedback = { type: 'correct', index: s.hack.round.correctIndex };

    finishFeedback(s);

    assert.equal(s.combo, 3);
    assert.equal(s.money, Math.round(reward * 2.0));
  });

  it('non mostra day end automatico dopo hack riuscito con 0 azioni', () => {
    const s = stateWithHack();
    s.actionsLeft = 1;
    s.hack.feedback = { type: 'correct', index: s.hack.round.correctIndex };

    finishFeedback(s);

    assert.equal(s.actionsLeft, 0);
    assert.equal(s.showDayEnd, false, 'day-end è solo manuale');
  });
});

describe('finishFeedback — risposta sbagliata', () => {
  it('hack fallito immediatamente, combo reset', () => {
    const s = stateWithHack();
    s.combo = 3;
    s.hack.feedback = { type: 'wrong', index: 0 };

    const actionsBefore = s.actionsLeft;
    finishFeedback(s);

    assert.equal(s.hack, null); // hack terminato
    assert.equal(s.combo, 0); // combo resettato
    assert.equal(s.actionsLeft, actionsBefore - 1);
  });

  it('job diventa failed', () => {
    const s = stateWithHack();
    const job = s.hack.job;
    s.hack.feedback = { type: 'wrong', index: 0 };

    finishFeedback(s);

    assert.equal(job.status, 'failed');
  });

  it('con azioni esaurite non triggera day end automatico', () => {
    const s = stateWithHack();
    s.actionsLeft = 1;
    s.hack.feedback = { type: 'wrong', index: 0 };

    finishFeedback(s);

    assert.equal(s.showDayEnd, false, 'day-end è solo manuale');
  });
});

describe('skipHack', () => {
  it('consuma azione e resetta combo', () => {
    const s = stateWithHack();
    s.combo = 3;
    const actionsBefore = s.actionsLeft;

    skipHack(s);

    assert.equal(s.combo, 0);
    assert.equal(s.actionsLeft, actionsBefore - 1);
    assert.equal(s.hack, null);
  });

  it('non fa nulla senza hack attivo', () => {
    const s = createState();
    const actionsBefore = s.actionsLeft;
    skipHack(s);
    assert.equal(s.actionsLeft, actionsBefore);
  });

  it('non fa nulla se feedback presente', () => {
    const s = stateWithHack();
    s.hack.feedback = { type: 'correct', index: 0 };
    const actionsBefore = s.actionsLeft;
    skipHack(s);
    assert.equal(s.actionsLeft, actionsBefore); // Invariato
  });

  it('non mostra day end automatico con 0 azioni (manuale)', () => {
    const s = stateWithHack();
    s.actionsLeft = 1;
    skipHack(s);
    assert.equal(s.showDayEnd, false, 'day-end è solo manuale');
  });
});

describe('nextDay', () => {
  it('incrementa il giorno e resetta azioni/combo', () => {
    const s = createState();
    s.day = 3;
    s.actionsLeft = 0;
    s.combo = 4;
    s.showDayEnd = true;

    nextDay(s);

    assert.equal(s.day, 4);
    assert.equal(s.actionsLeft, s.actionsPerDay);
    assert.equal(s.combo, 0);
    assert.equal(s.showDayEnd, false);
    assert.equal(s.hack, null);
    assert.equal(s.jobs.length, 5);
  });

  it('genera nuovi job', () => {
    const s = createState();
    const oldTargets = s.jobs;
    nextDay(s);
    // Verifica che sia un nuovo array (non stessa ref)
    assert.notEqual(s.jobs, oldTargets);
  });
});

describe('endDayEarly', () => {
  it('attiva showDayEnd se non c\'è hack attivo', () => {
    const s = createState();
    endDayEarly(s);
    assert.equal(s.showDayEnd, true);
  });

  it('non fa nulla se c\'è un hack attivo', () => {
    const s = stateWithHack();
    endDayEarly(s);
    assert.equal(s.showDayEnd, false);
  });
});

describe('update — memorize timer', () => {
  it('decrementa il timer memorize', () => {
    const s = createState();
    s.phase = 'gameplay';
    startHack(s, 0);
    assert.equal(s.hack.phase, 'memorize');
    const initial = s.hack.memorizeTimer;

    update(s, 1000);
    assert.equal(s.hack.memorizeTimer, initial - 1000);
    assert.equal(s.hack.phase, 'memorize');
  });

  it('passa a choose quando il timer scade', () => {
    const s = createState();
    s.phase = 'gameplay';
    startHack(s, 0);

    update(s, 3000);
    assert.equal(s.hack.phase, 'choose');
  });

  it('passa a choose anche con dt superiore al timer', () => {
    const s = createState();
    s.phase = 'gameplay';
    startHack(s, 0);

    update(s, 5000);
    assert.equal(s.hack.phase, 'choose');
  });
});

describe('update — effetti visivi', () => {
  it('decrementa shakeTime', () => {
    const s = createState();
    s.phase = 'gameplay';
    s.shakeTime = 400;
    update(s, 100);
    assert.equal(s.shakeTime, 300);
  });

  it('shakeTime non va sotto 0', () => {
    const s = createState();
    s.phase = 'gameplay';
    s.shakeTime = 50;
    update(s, 200);
    assert.equal(s.shakeTime, 0);
  });

  it('rimuove il flash quando scade', () => {
    const s = createState();
    s.phase = 'gameplay';
    s.flash = { color: 'green', time: 100 };
    update(s, 200);
    assert.equal(s.flash, null);
  });

  it('rimuove effetti scaduti', () => {
    const s = createState();
    s.phase = 'gameplay';
    s.effects.push({
      text: '+$200', color: 'green',
      x: 0, y: 0, vy: -1, alpha: 1,
      time: 100,
    });
    update(s, 200);
    assert.equal(s.effects.length, 0);
  });
});

describe('job status transitions', () => {
  it('startHack non seleziona job hacked', () => {
    const s = createState();
    s.jobs[0].status = 'hacked';
    startHack(s, 0);
    assert.equal(s.hack, null);
  });

  it('startHack non seleziona job failed', () => {
    const s = createState();
    s.jobs[0].status = 'failed';
    startHack(s, 0);
    assert.equal(s.hack, null);
  });

  it('startHack seleziona job skipped', () => {
    const s = createState();
    s.jobs[0].status = 'skipped';
    startHack(s, 0);
    assert.notEqual(s.hack, null);
  });

  it('hack riuscito → status hacked', () => {
    const s = stateWithHack();
    s.hack.feedback = { type: 'correct', index: s.hack.round.correctIndex };
    const job = s.hack.job;
    finishFeedback(s);
    assert.equal(job.status, 'hacked');
  });

  it('risposta sbagliata → status failed', () => {
    const s = stateWithHack();
    s.hack.feedback = { type: 'wrong', index: 0 };
    const job = s.hack.job;
    finishFeedback(s);
    assert.equal(job.status, 'failed');
  });

  it('skip → status skipped', () => {
    const s = stateWithHack();
    const job = s.hack.job;
    skipHack(s);
    assert.equal(job.status, 'skipped');
  });
});
