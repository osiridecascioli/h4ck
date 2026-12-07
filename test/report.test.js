import { describe, it } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import { buildReport } from '../src/ui/report.js';

function makeState(overrides) {
  return {
    day: 10,
    money: 15000,
    detection: 5,
    upgrades: new Set(),
    finaleComplete: false,
    gameOver: false,
    stats: { earned: 20000, spent: 8000, hacked: 12, failed: 3, skipped: 2 },
    ...overrides,
  };
}

describe('buildReport', () => {
  it('contiene header HACK_RIG v0.1', () => {
    const r = buildReport(makeState());
    assert.ok(r.startsWith('HACK_RIG v0.1'));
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
    const r = buildReport(makeState());
    assert.ok(r.includes('Detection: 5/'));
  });

  it('esito COMPLETATO quando finaleComplete', () => {
    const r = buildReport(makeState({ finaleComplete: true }));
    assert.ok(r.includes('Esito: COMPLETATO'));
  });

  it('esito GAME OVER quando gameOver', () => {
    const r = buildReport(makeState({ gameOver: true }));
    assert.ok(r.includes('Esito: GAME OVER'));
  });

  it('esito INCOMPLETO di default', () => {
    const r = buildReport(makeState());
    assert.ok(r.includes('Esito: INCOMPLETO'));
  });

  it('mostra build con upgrade posseduti', () => {
    const r = buildReport(makeState({ upgrades: new Set(['decoder_v2', 'ram_v2']) }));
    assert.ok(r.includes('Decoder v2'));
    assert.ok(r.includes('RAM 16GB'));
  });

  it('mostra "nessuno" senza upgrade', () => {
    const r = buildReport(makeState());
    assert.ok(r.includes('Build: nessuno'));
  });

  it('è una stringa multiriga con 5 righe', () => {
    const r = buildReport(makeState());
    assert.equal(r.split('\n').length, 5);
  });
});
