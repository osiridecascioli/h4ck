import { describe, it } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import { buildReport } from '../src/ui/report.js';

function makeState(overrides) {
  return {
    day: 10, money: 15000, detection: 5,
    upgrades: new Set(),
    finaleComplete: false, gameOver: false,
    stats: { earned: 20000, spent: 8000, hacked: 12, failed: 3, skipped: 2 },
    upgradeLog: [], hackLog: [],
    ...overrides,
  };
}

describe('buildReport', () => {
  it('contiene header HACK_RIG con versione', () => {
    assert.ok(buildReport(makeState()).startsWith('HACK_RIG v'));
  });

  it('mostra giorni e soldi', () => {
    const r = buildReport(makeState());
    assert.ok(r.includes('Giorni: 10'));
    assert.ok(r.includes('Soldi: $20000'));
    assert.ok(r.includes('Spesi: $8000'));
  });

  it('mostra hack stats', () => {
    const r = buildReport(makeState());
    assert.ok(r.includes('12✓'));
    assert.ok(r.includes('3✗'));
    assert.ok(r.includes('2↷'));
  });

  it('mostra detection', () => {
    assert.ok(buildReport(makeState()).includes('Detection: 5/'));
  });

  it('esito MEGACORP BREACHED quando finaleComplete', () => {
    const r = buildReport(makeState({ finaleComplete: true }));
    assert.ok(r.includes('MEGACORP BREACHED'));
  });

  it('esito GAME OVER quando gameOver', () => {
    assert.ok(buildReport(makeState({ gameOver: true })).includes('GAME OVER'));
  });

  it('esito INCOMPLETO di default', () => {
    assert.ok(buildReport(makeState()).includes('INCOMPLETO'));
  });

  it('mostra il tempo di gioco (Tempo: Xm Ys)', () => {
    const r = buildReport(makeState({ startTime: Date.now() - 272000 }));
    assert.ok(r.includes('Tempo: 4m 32s'));
  });

  it('tempo 0 se startTime mancante', () => {
    const r = buildReport(makeState());
    assert.ok(r.includes('Tempo: 0m 0s'));
  });
});

describe('buildReport — Build section', () => {
  it('mostra upgrade raggruppati per giorno', () => {
    const r = buildReport(makeState({
      upgrades: new Set(['decoder_v2', 'ram_v2']),
      upgradeLog: [
        { id: 'decoder_v2', day: 2, cost: 900 },
        { id: 'ram_v2', day: 3, cost: 1200 },
      ],
    }));
    assert.ok(r.includes('Day 2: Decoder v2 ($900)'));
    assert.ok(r.includes('Day 3: RAM 16GB ($1200)'));
  });

  it('mostra "(nessuno)" senza upgrade', () => {
    assert.ok(buildReport(makeState()).includes('(nessuno)'));
  });

  it('più upgrade nello stesso giorno', () => {
    const r = buildReport(makeState({
      upgrades: new Set(['decoder_v2', 'ram_v2']),
      upgradeLog: [
        { id: 'decoder_v2', day: 4, cost: 900 },
        { id: 'ram_v2', day: 4, cost: 1200 },
      ],
    }));
    assert.ok(r.includes('Day 4:'));
    assert.ok(r.includes('Decoder v2'));
    assert.ok(r.includes('RAM 16GB'));
  });
});

describe('buildReport — Hack log section', () => {
  it('mostra hack raggruppati per giorno', () => {
    const r = buildReport(makeState({
      hackLog: [
        { day: 1, job: 'mail_server_04', tier: 1, variant: 'mail', result: 'success' },
        { day: 2, job: 'web_server_12', tier: 1, variant: 'web', result: 'fail' },
      ],
    }));
    assert.ok(r.includes('Day 1: ✉ mail_server_04 T1 ✓'));
    assert.ok(r.includes('Day 2: ◈ web_server_12 T1 ✗'));
  });

  it('skip usa simbolo ↷', () => {
    const r = buildReport(makeState({
      hackLog: [{ day: 3, job: 'dns_server_01', tier: 1, variant: 'dns', result: 'skip' }],
    }));
    assert.ok(r.includes('⚡ dns_server_01 T1 ↷'));
  });

  it('Day Job senza tier', () => {
    const r = buildReport(makeState({
      hackLog: [{ day: 1, job: 'Day Job', tier: 0, variant: 'dayjob', result: 'success' }],
    }));
    assert.ok(r.includes('Day Job ✓'));
    assert.ok(!r.includes('T0'));
  });

  it('mostra "(nessuno)" senza hack', () => {
    assert.ok(buildReport(makeState()).includes('Hack log:'));
  });
});
