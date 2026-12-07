import { describe, it, mock } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import {
  createState,
  startHack,
  finishFeedback,
  skipMemorize,
  nextDay,
  toggleRig,
} from '../src/game.js';
import {
  getDetectionMax,
  getDailyDetectionDelta,
  getAutoHackInfo,
  getExploitMarkedCount,
  getExploitReduceCount,
  getExtraActions,
  buyUpgrade,
} from '../src/systems/upgrades.js';
import { getComboMultiplier } from '../src/systems/combo.js';

/** Crea stato con hack in fase choose. */
function stateWithHack() {
  const state = createState();
  startHack(state, 0);
  state.hack.phase = 'choose';
  state.hack.memorizeTimer = 0;
  return state;
}

describe('detection persistente', () => {
  it('detection inizia a 0', () => {
    const s = createState();
    assert.equal(s.detection, 0);
  });

  it('hack sbagliato T1 incrementa detection di 1', () => {
    const s = stateWithHack();
    s.hack.job.variant = { tier: 1, actionCost: 1 };
    s.hack.feedback = { type: 'wrong', index: 0 };
    finishFeedback(s);
    assert.equal(s.detection, 1);
  });

  it('hack sbagliato T2 incrementa detection di 2', () => {
    const s = stateWithHack();
    s.hack.job.variant = { tier: 2, actionCost: 2 };
    s.hack.feedback = { type: 'wrong', index: 0 };
    finishFeedback(s);
    assert.equal(s.detection, 2);
  });

  it('hack sbagliato T3 incrementa detection di 3', () => {
    const s = stateWithHack();
    s.hack.job.variant = { tier: 3, actionCost: 3 };
    s.hack.feedback = { type: 'wrong', index: 0 };
    finishFeedback(s);
    assert.equal(s.detection, 3);
  });

  it('detGainedToday traccia la detection guadagnata nel giorno', () => {
    const s = stateWithHack();
    s.hack.job.variant = { tier: 2, actionCost: 2 };
    s.hack.feedback = { type: 'wrong', index: 0 };
    finishFeedback(s);
    assert.equal(s.detGainedToday, 2);
  });

  it('detection NON si resetta a nextDay', () => {
    const s = createState();
    s.day = 3; // dispari >= 3 → +1
    s.detection = 3;
    nextDay(s);
    assert.equal(s.detection, 4);
  });

  it('nextDay aggiunge +1 detection nei giorni dispari >= 3', () => {
    const s = createState();
    s.day = 3; // dispari → +1
    s.detection = 0;
    nextDay(s);
    assert.equal(s.detection, 1);
  });

  it('nextDay NON aggiunge detection nei giorni pari', () => {
    const s = createState();
    s.day = 4; // pari → no detection
    s.detection = 1;
    nextDay(s);
    assert.equal(s.detection, 1);
  });

  it('nextDay NON aggiunge detection nei giorni 1-2', () => {
    const s = createState();
    s.day = 1;
    s.detection = 0;
    nextDay(s);
    assert.equal(s.detection, 0);
    nextDay(s); // day 2 → pari, no detection
    assert.equal(s.detection, 0);
  });

  it('detection sale a ritmo +1 ogni 2 giorni: day 3,5,7', () => {
    const s = createState();
    s.detection = 0;
    s.day = 2; nextDay(s); // day 2 → day 3, pari → no det
    assert.equal(s.detection, 0);
    nextDay(s); // day 3 → day 4, dispari → +1
    assert.equal(s.detection, 1);
    nextDay(s); // day 4 → day 5, pari → no det
    assert.equal(s.detection, 1);
    nextDay(s); // day 5 → day 6, dispari → +1
    assert.equal(s.detection, 2);
  });

  it('game over quando detection raggiunge max', () => {
    const s = createState();
    s.day = 5;
    s.detection = 6; // max base = 7, +1 giornaliero = 7 → game over
    nextDay(s);
    assert.equal(s.gameOver, true);
  });

  it('game over su hack sbagliato che porta al max', () => {
    const s = stateWithHack();
    s.detection = 6; // max base = 7
    s.hack.feedback = { type: 'wrong', index: 0 };
    finishFeedback(s);
    assert.equal(s.detection, 7);
    assert.equal(s.gameOver, true);
  });

  it('hack corretto NON incrementa detection', () => {
    const s = stateWithHack();
    const correctIdx = s.hack.round.correctIndex;
    s.hack.feedback = { type: 'correct', index: correctIdx };
    finishFeedback(s);
    assert.equal(s.detection, 0);
  });
});

describe('getDetectionMax', () => {
  it('base = 7', () => {
    assert.equal(getDetectionMax(new Set()), 7);
  });

  it('VPN v1 = 9', () => {
    assert.equal(getDetectionMax(new Set(['vpn_v1'])), 9);
  });

  it('VPN v1 + v2 = 12', () => {
    assert.equal(getDetectionMax(new Set(['vpn_v1', 'vpn_v2'])), 12);
  });

  it('VPN v1 + v2 + v3 = 17', () => {
    assert.equal(getDetectionMax(new Set(['vpn_v1', 'vpn_v2', 'vpn_v3'])), 17);
  });
});

describe('getDailyDetectionDelta', () => {
  it('base = +1 (default)', () => {
    assert.equal(getDailyDetectionDelta(new Set()), 1);
  });

  it('base = +2 passato esplicitamente', () => {
    assert.equal(getDailyDetectionDelta(new Set(), 2), 2);
  });

  it('Proxy v1 = 0 (blocca)', () => {
    assert.equal(getDailyDetectionDelta(new Set(['proxy_v1']), 2), 0);
  });

  it('Proxy v2 con base 1 = 0', () => {
    assert.equal(getDailyDetectionDelta(new Set(['proxy_v1', 'proxy_v2'])), 0);
  });

  it('Proxy v2 con base 2 = 1', () => {
    assert.equal(getDailyDetectionDelta(new Set(['proxy_v1', 'proxy_v2']), 2), 1);
  });

  it('Proxy v2 con growth 1: delta 0, detection invariata', () => {
    const s = createState();
    s.day = 5; // growth = 1, proxy_v2: 1-1 = 0
    s.detection = 3;
    s.upgrades.add('proxy_v1');
    s.upgrades.add('proxy_v2');
    nextDay(s);
    assert.equal(s.detection, 3); // invariata
  });

  it('detection non scende sotto 0', () => {
    const s = createState();
    s.day = 5;
    s.detection = 0;
    s.upgrades.add('proxy_v1');
    s.upgrades.add('proxy_v2');
    nextDay(s);
    assert.equal(s.detection, 0);
  });
});

describe('skipMemorize', () => {
  it('salta il timer e passa a choose', () => {
    const s = createState();
    startHack(s, 0);
    assert.equal(s.hack.phase, 'memorize');
    skipMemorize(s);
    assert.equal(s.hack.phase, 'choose');
    assert.equal(s.hack.memorizeTimer, 0);
  });

  it('non fa nulla se non in memorize', () => {
    const s = stateWithHack();
    // Già in choose
    skipMemorize(s);
    assert.equal(s.hack.phase, 'choose');
  });

  it('non fa nulla senza hack', () => {
    const s = createState();
    skipMemorize(s); // No crash
    assert.equal(s.hack, null);
  });
});

describe('toggleRig', () => {
  it('apre e chiude (day >= 3)', () => {
    const s = createState();
    s.day = 3; // RIG disponibile dal giorno 3
    assert.equal(s.showRig, false);
    toggleRig(s);
    assert.equal(s.showRig, true);
    toggleRig(s);
    assert.equal(s.showRig, false);
  });

  it('non apre al giorno 1', () => {
    const s = createState();
    s.day = 1;
    toggleRig(s);
    assert.equal(s.showRig, false);
  });

  it('non apre al giorno 2 (solo dal 3+)', () => {
    const s = createState();
    s.day = 2;
    toggleRig(s);
    assert.equal(s.showRig, false);
  });

  it('non apre durante hack', () => {
    const s = stateWithHack();
    toggleRig(s);
    assert.equal(s.showRig, false);
  });

  it('non apre durante dayEnd', () => {
    const s = createState();
    s.showDayEnd = true;
    toggleRig(s);
    assert.equal(s.showRig, false);
  });
});

describe('getAutoHackInfo', () => {
  it('nessuno script = 0', () => {
    const info = getAutoHackInfo(new Set());
    assert.equal(info.count, 0);
  });

  it('script v1 = 1 target, 50%', () => {
    const info = getAutoHackInfo(new Set(['script_v1']));
    assert.equal(info.count, 1);
    assert.equal(info.rewardPct, 0.5);
  });

  it('script v2 = 1 target, 100%', () => {
    const info = getAutoHackInfo(new Set(['script_v1', 'script_v2']));
    assert.equal(info.count, 1);
    assert.equal(info.rewardPct, 1.0);
  });

  it('script v3 = 2 target, 100%', () => {
    const info = getAutoHackInfo(new Set(['script_v1', 'script_v2', 'script_v3']));
    assert.equal(info.count, 2);
    assert.equal(info.rewardPct, 1.0);
  });
});

describe('exploit kit helpers', () => {
  it('nessun exploit = 0 marcati', () => {
    assert.equal(getExploitMarkedCount(new Set()), 0);
  });

  it('exploit v1 = 1 marcato', () => {
    assert.equal(getExploitMarkedCount(new Set(['exploit_v1'])), 1);
  });

  it('nessun exploit = 0 ridotte', () => {
    assert.equal(getExploitReduceCount(new Set()), 0);
  });

  it('exploit v2 = 1 ridotta', () => {
    assert.equal(getExploitReduceCount(new Set(['exploit_v1', 'exploit_v2'])), 1);
  });
});

describe('getExtraActions (RAM)', () => {
  it('nessun RAM extra = 0', () => {
    assert.equal(getExtraActions(new Set()), 0);
  });

  it('RAM v2 = +1', () => {
    assert.equal(getExtraActions(new Set(['ram_v2'])), 1);
  });

  it('RAM v2+v3 = +2', () => {
    assert.equal(getExtraActions(new Set(['ram_v2', 'ram_v3'])), 2);
  });

  it('RAM v2+v3+v4 = +4', () => {
    assert.equal(getExtraActions(new Set(['ram_v2', 'ram_v3', 'ram_v4'])), 4);
  });
});

describe('getComboMultiplier con overclock', () => {
  it('base senza upgrade', () => {
    assert.equal(getComboMultiplier(1), 1.0);
    assert.equal(getComboMultiplier(3), 2.0);
  });

  it('overclock v1 aggiunge +0.5', () => {
    const u = new Set(['overclock_v1']);
    assert.equal(getComboMultiplier(1, u), 1.5);
    assert.equal(getComboMultiplier(3, u), 2.5);
  });

  it('overclock v2 combo 5+ = x4.0', () => {
    const u = new Set(['overclock_v1', 'overclock_v2']);
    assert.equal(getComboMultiplier(5, u), 4.0);
  });
});
