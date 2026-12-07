import { describe, it } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import { createState, startHack, nextDay } from '../src/game.js';
import { checkDayEnd, checkGameOver, endDayEarly } from '../src/systems/day.js';
import { buyUpgrade } from '../src/systems/upgrades.js';

describe('checkDayEnd', () => {
  it('non triggera day-end automatico (noop)', () => {
    const s = createState();
    s.actionsLeft = 0;
    checkDayEnd(s);
    assert.equal(s.showDayEnd, false, 'day-end è solo manuale');
  });

  it('non modifica showDayEnd con azioni > 0', () => {
    const s = createState();
    s.actionsLeft = 2;
    checkDayEnd(s);
    assert.equal(s.showDayEnd, false);
  });
});

describe('endDayEarly — manuale con 0 azioni', () => {
  it('funziona con 0 azioni rimaste', () => {
    const s = createState();
    s.actionsLeft = 0;
    endDayEarly(s);
    assert.equal(s.showDayEnd, true);
  });

  it('funziona con azioni rimaste', () => {
    const s = createState();
    s.actionsLeft = 2;
    endDayEarly(s);
    assert.equal(s.showDayEnd, true);
  });

  it('non funziona durante un hack', () => {
    const s = createState();
    s.hack = { jobIndex: 0 };
    endDayEarly(s);
    assert.equal(s.showDayEnd, false);
  });
});

describe('tutorial progressivo — azioni e job per giorno', () => {
  it('giorno 1: 1 azione, 2 job, no day job', () => {
    const s = createState();
    assert.equal(s.actionsLeft, 1);
    assert.equal(s.actionsPerDay, 1);
    assert.equal(s.jobs.length, 2); // no day job
    assert.ok(!s.jobs.some((j) => j.isDayJob));
  });

  it('giorno 2: 2 azioni, 3 job, no day job', () => {
    const s = createState();
    nextDay(s); // → day 2
    assert.equal(s.actionsLeft, 2);
    assert.equal(s.actionsPerDay, 2);
    assert.equal(s.jobs.length, 3); // no day job
    assert.ok(!s.jobs.some((j) => j.isDayJob));
  });

  it('giorno 3+: 3 azioni, 4 job + day job', () => {
    const s = createState();
    nextDay(s); // → day 2
    nextDay(s); // → day 3
    assert.equal(s.actionsLeft, 3);
    assert.equal(s.actionsPerDay, 3);
    assert.equal(s.jobs.filter((j) => !j.isDayJob).length, 4);
  });
});

describe('checkGameOver', () => {
  it('game over se detection >= max (base 7)', () => {
    const s = createState();
    s.detection = 7;
    const result = checkGameOver(s);
    assert.equal(result, true);
    assert.equal(s.gameOver, true);
  });

  it('no game over se detection < max', () => {
    const s = createState();
    s.detection = 4;
    const result = checkGameOver(s);
    assert.equal(result, false);
    assert.equal(s.gameOver, false);
  });

  it('rispetta VPN bonus', () => {
    const s = createState();
    s.upgrades.add('vpn_v1'); // max 9
    s.detection = 7;
    const result = checkGameOver(s);
    assert.equal(result, false); // 7 < 9
  });
});

describe('nextDay — auto-hack con Scripts', () => {
  it('script v1: auto-hack 1 target tier 1 al 50%', () => {
    const s = createState();
    s.money = 5000;
    buyUpgrade(s, 'script_v1');
    const moneyAfterBuy = s.money; // 5000 - 1500 = 3500

    nextDay(s);

    // Deve aver guadagnato qualcosa dall'auto-hack
    const gained = s.money - moneyAfterBuy;
    assert.ok(gained > 0, `dovrebbe guadagnare dall'auto-hack, gained: ${gained}`);

    // Almeno 1 target deve essere auto-hacked
    const autoHacked = s.jobs.filter((t) => t.status === 'auto-hacked');
    assert.equal(autoHacked.length, 1);
  });

  it('script v2: auto-hack al 100% reward', () => {
    const s = createState();
    s.money = 20000;
    buyUpgrade(s, 'script_v1');
    buyUpgrade(s, 'script_v2');
    const moneyAfterBuy = s.money;

    nextDay(s);

    const autoHacked = s.jobs.filter((t) => t.status === 'auto-hacked');
    assert.equal(autoHacked.length, 1);
    // Il reward dell'auto-hack dovrebbe essere il 100% del reward base
    const t = autoHacked[0];
    assert.equal(t.autoReward, t.reward);
  });

  it('script v3: auto-hack 2 target', () => {
    const s = createState();
    s.money = 50000;
    buyUpgrade(s, 'script_v1');
    buyUpgrade(s, 'script_v2');
    buyUpgrade(s, 'script_v3');

    nextDay(s);

    const autoHacked = s.jobs.filter((t) => t.status === 'auto-hacked');
    // Fino a 2 target tier 1 auto-hacked (potrebbe essere meno se non ci sono abbastanza tier 1)
    assert.ok(autoHacked.length >= 1 && autoHacked.length <= 2);
  });

  it('auto-hack solo su target tier 1', () => {
    const s = createState();
    s.money = 50000;
    buyUpgrade(s, 'script_v1');
    s.day = 7; // Sblocca tier 2

    nextDay(s);

    const autoHacked = s.jobs.filter((t) => t.status === 'auto-hacked');
    for (const t of autoHacked) {
      assert.equal(t.variant.tier, 1, 'auto-hack dovrebbe colpire solo tier 1');
    }
  });

  it('senza scripts nessun auto-hack', () => {
    const s = createState();
    nextDay(s);
    const autoHacked = s.jobs.filter((t) => t.status === 'auto-hacked');
    assert.equal(autoHacked.length, 0);
  });
});

describe('nextDay — game over da detection giornaliera', () => {
  it('detection al limite + incremento giornaliero → game over, giorno non avanza', () => {
    const s = createState();
    s.detection = 6; // max base = 7, +1 giornaliero → 7 = game over
    s.day = 3;

    nextDay(s);

    assert.equal(s.gameOver, true);
    assert.equal(s.day, 3); // Giorno NON incrementato
  });

  it('detection sotto il limite → giorno avanza normalmente', () => {
    const s = createState();
    s.detection = 2;
    s.day = 3;

    nextDay(s);

    assert.equal(s.gameOver, false);
    assert.equal(s.day, 4);
    assert.equal(s.detection, 3); // 2 + 1
  });
});

describe('nextDay — scanner pool size', () => {
  it('scanner v1: day 3 base 4 + 1 scanner + day job = 6', () => {
    const s = createState();
    s.money = 10000;
    s.day = 2;
    buyUpgrade(s, 'scanner_v1');
    nextDay(s); // → day 3: base 4 + scanner 1 = 5 + day job = 6
    assert.equal(s.jobs.length, 6);
  });
});
