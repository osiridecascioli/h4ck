import { describe, it, mock } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import {
  createState, startHack, selectOption, skipHack,
  finishFeedback, toggleRig,
} from '../src/game.js';
import { buyUpgrade } from '../src/systems/upgrades.js';
import { generateJobs } from '../src/systems/jobs.js';

/** Crea stato con hack in fase choose. */
function stateWithHack(jobIndex) {
  const state = createState();
  startHack(state, jobIndex || 0);
  state.hack.phase = 'choose';
  state.hack.memorizeTimer = 0;
  return state;
}

describe('startHack — bloccato da rig', () => {
  it('non inizia hack se rig è aperto', () => {
    const s = createState();
    s.showRig = true;
    startHack(s, 0);
    assert.equal(s.hack, null);
  });
});

describe('startHack — action cost > 1', () => {
  it('non inizia hack tier 2 se azioni insufficienti', () => {
    const s = createState();
    s.day = 5; // Per sbloccare tier 2 nei job
    // Forza un job tier 2
    s.jobs[0].variant = { tier: 2, actionCost: 2, symbolCount: 5, optionCount: 4, similarOptions: true, memorizeMs: 3000, namePrefix: 'test', id: 'test', label: 'TEST' };
    s.jobs[0].status = 'available';
    s.actionsLeft = 1; // Non basta per tier 2 (costo 2)
    startHack(s, 0);
    assert.equal(s.hack, null);
  });

  it('inizia hack tier 2 se azioni sufficienti', () => {
    const s = createState();
    s.jobs[0].variant = { tier: 2, actionCost: 2, symbolCount: 5, optionCount: 4, similarOptions: true, memorizeMs: 3000, namePrefix: 'test', id: 'test', label: 'TEST' };
    s.jobs[0].status = 'available';
    s.actionsLeft = 2;
    startHack(s, 0);
    assert.notEqual(s.hack, null);
  });
});

describe('finishFeedback — action cost tier 2', () => {
  it('hack corretto tier 2 consuma 2 azioni', () => {
    const s = createState();
    s.jobs[0].variant = { tier: 2, actionCost: 2, symbolCount: 5, optionCount: 4, similarOptions: true, memorizeMs: 3000, namePrefix: 'test', id: 'test', label: 'TEST' };
    s.jobs[0].status = 'available';
    s.actionsLeft = 3;
    startHack(s, 0);
    s.hack.phase = 'choose';
    s.hack.feedback = { type: 'correct', index: s.hack.round.correctIndex };

    finishFeedback(s);

    assert.equal(s.actionsLeft, 1); // 3 - 2
  });

  it('hack sbagliato tier 2 consuma 2 azioni', () => {
    const s = createState();
    s.jobs[0].variant = { tier: 2, actionCost: 2, symbolCount: 5, optionCount: 4, similarOptions: true, memorizeMs: 3000, namePrefix: 'test', id: 'test', label: 'TEST' };
    s.jobs[0].status = 'available';
    s.actionsLeft = 3;
    startHack(s, 0);
    s.hack.phase = 'choose';
    s.hack.feedback = { type: 'wrong', index: 0 };

    finishFeedback(s);

    assert.equal(s.actionsLeft, 1); // 3 - 2
  });
});

describe('skipHack — action cost tier 2', () => {
  it('skip su tier 2 consuma 2 azioni', () => {
    const s = createState();
    s.jobs[0].variant = { tier: 2, actionCost: 2, symbolCount: 5, optionCount: 4, similarOptions: true, memorizeMs: 3000, namePrefix: 'test', id: 'test', label: 'TEST' };
    s.jobs[0].status = 'available';
    s.actionsLeft = 3;
    startHack(s, 0);
    s.hack.phase = 'choose';

    skipHack(s);

    assert.equal(s.actionsLeft, 1); // 3 - 2
  });
});

describe('selectOption — hiddenOptions', () => {
  it('non seleziona opzione nascosta', () => {
    const origSetTimeout = globalThis.setTimeout;
    globalThis.setTimeout = mock.fn();

    const s = stateWithHack();
    s.hack.hiddenOptions = new Set([0]);
    selectOption(s, 0);
    assert.equal(s.hack.feedback, null); // Non ha funzionato

    globalThis.setTimeout = origSetTimeout;
  });

  it('seleziona opzione non nascosta', () => {
    const origSetTimeout = globalThis.setTimeout;
    globalThis.setTimeout = mock.fn();

    const s = stateWithHack();
    s.hack.hiddenOptions = new Set([0]);
    const correctIdx = s.hack.round.correctIndex;
    // Scegli un indice che non è nascosto e non è necessariamente corretto
    const visibleIdx = correctIdx === 0 ? 1 : correctIdx;
    selectOption(s, visibleIdx);
    assert.notEqual(s.hack.feedback, null);

    globalThis.setTimeout = origSetTimeout;
  });
});

describe('exploit kit — integrazione con startHack', () => {
  it('exploit v1: markedWrong contiene 1 indice sbagliato', () => {
    const s = createState();
    s.money = 10000;
    buyUpgrade(s, 'exploit_v1');
    startHack(s, 0);

    assert.ok(s.hack.markedWrong instanceof Set);
    assert.equal(s.hack.markedWrong.size, 1);
    // L'indice marcato non deve essere quello corretto
    for (const idx of s.hack.markedWrong) {
      assert.notEqual(idx, s.hack.round.correctIndex);
    }
  });

  it('exploit v2: hiddenOptions contiene 1 indice', () => {
    const s = createState();
    s.money = 100000;
    s.day = 3; s.actionsPerDay = 3; s.actionsLeft = 3;
    const b1 = buyUpgrade(s, 'exploit_v1');
    assert.ok(b1, `exploit_v1 failed, money before=${50000}`);
    const b2 = buyUpgrade(s, 'exploit_v2');
    assert.ok(b2, `exploit_v2 failed, money=${s.money}`);
    // Rigenera job finché c'è un mail/dns (3+ opzioni)
    let idx = -1;
    for (let attempt = 0; attempt < 10 && idx < 0; attempt++) {
      s.jobs = generateJobs(3);
      idx = s.jobs.findIndex((j) => !j.isDayJob && j.variant.optionCount >= 3);
    }
    assert.ok(idx >= 0, 'serve un job con 3+ opzioni per questo test');
    startHack(s, idx);
    assert.ok(s.hack, 'hack deve essere attivo');
    assert.ok(s.hack.hiddenOptions instanceof Set,
      `hiddenOptions should be Set, round opts=${s.hack.round.options.length} marked=${s.hack.markedWrong.size}`);
    assert.equal(s.hack.hiddenOptions.size, 1,
      `hidden=${s.hack.hiddenOptions.size} opts=${s.hack.round.options.length} marked=${s.hack.markedWrong.size}`);
    for (const i of s.hack.hiddenOptions) {
      assert.notEqual(i, s.hack.round.correctIndex);
      assert.ok(!s.hack.markedWrong.has(i));
    }
  });

  it('senza exploit: markedWrong e hiddenOptions vuoti', () => {
    const s = createState();
    const idx = s.jobs.findIndex((j) => !j.isDayJob);
    startHack(s, idx);
    assert.ok(s.hack, 'hack deve essere attivo');
    assert.equal(s.hack.markedWrong.size, 0);
    assert.equal(s.hack.hiddenOptions.size, 0);
  });
});

describe('finishFeedback — detection incrementa + game over', () => {
  it('hack sbagliato incrementa detection globale di 1', () => {
    const s = stateWithHack();
    s.detection = 2;
    s.hack.feedback = { type: 'wrong', index: 0 };
    finishFeedback(s);
    assert.equal(s.detection, 3);
  });

  it('detection al max da hack sbagliato → game over', () => {
    const s = stateWithHack();
    s.detection = 6; // max base 7
    s.hack.feedback = { type: 'wrong', index: 0 };
    finishFeedback(s);
    assert.equal(s.gameOver, true);
    assert.equal(s.detection, 7);
  });
});
