import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSequence, getDecoderDisabled } from '../src/v2/rhythm.js';
import { createStateV2 } from '../src/v2/state.js';
import { getJobType } from '../src/v2/jobs.js';

function hackState(decoderLevel = 0, jobId = 'mail_t1') {
  const s = createStateV2();
  s.phase = 'hacking';
  s.upgrades.decoder = decoderLevel;
  const jt = getJobType(jobId);
  s.job = { type: jt, name: `${jt.prefix}_01` };
  s.jobPool = [jt];
  s.earningsLog = [];
  s.ticker = { queue: [], belt: [], offset: 0, lastIdx: -1 };
  return s;
}

const SYM_ORDER = ['#', '@', '$', '%'];

describe('getDecoderDisabled', () => {
  it('v0 → nessun bottone disabilitato', () => {
    assert.deepEqual(getDecoderDisabled(0), []);
  });
  it('v1 → solo % (idx 3) disabilitato', () => {
    assert.deepEqual(getDecoderDisabled(1), [3]);
  });
  it('v2 → $ e % (idx 2,3) disabilitati', () => {
    assert.deepEqual(getDecoderDisabled(2), [2, 3]);
  });
  it('v3 → stessi di v2 (idx 2,3)', () => {
    assert.deepEqual(getDecoderDisabled(3), [2, 3]);
  });
});

describe('Decoder — pool simboli attivi', () => {
  it('v0 — tutti e 4 i simboli possono uscire', () => {
    const s = hackState(0, 'mail_t1');
    const seen = new Set();
    for (let i = 0; i < 200; i++) {
      spawnSequence(s);
      seen.add(s.currentSymbol);
    }
    assert.equal(seen.size, 4, `expected 4 symbols, got ${[...seen]}`);
  });

  it('v1 — % non esce mai', () => {
    const s = hackState(1, 'mail_t1');
    for (let i = 0; i < 200; i++) {
      spawnSequence(s);
      assert.notEqual(s.currentSymbol, '%', '% should never appear with decoder v1');
    }
  });

  it('v2 — solo # e @ escono', () => {
    const s = hackState(2, 'mail_t1');
    const seen = new Set();
    for (let i = 0; i < 200; i++) {
      spawnSequence(s);
      seen.add(s.currentSymbol);
      assert.ok(!seen.has('$') && !seen.has('%'),
        `$ or % should never appear with decoder v2`);
    }
    assert.equal(seen.size, 2);
  });

  it('v3 — stesso pool di v2 (solo # e @)', () => {
    const s = hackState(3, 'mail_t1');
    for (let i = 0; i < 200; i++) {
      spawnSequence(s);
      assert.ok(s.currentSymbol === '#' || s.currentSymbol === '@');
    }
  });
});

describe('Decoder — decoderDimmed fisso', () => {
  it('v0 → decoderDimmed vuoto', () => {
    const s = hackState(0, 'mail_t1');
    spawnSequence(s);
    assert.deepEqual(s.decoderDimmed, []);
  });

  it('v1 → decoderDimmed = [3]', () => {
    const s = hackState(1, 'mail_t1');
    spawnSequence(s);
    assert.deepEqual(s.decoderDimmed, [3]);
  });

  it('v2 → decoderDimmed = [2,3]', () => {
    const s = hackState(2, 'mail_t1');
    spawnSequence(s);
    assert.deepEqual(s.decoderDimmed, [2, 3]);
  });

  it('v3 → decoderDimmed = [2,3]', () => {
    const s = hackState(3, 'mail_t1');
    spawnSequence(s);
    assert.deepEqual(s.decoderDimmed, [2, 3]);
  });

  it('sequenza mai troncata — il giocatore preme tutti i simboli', () => {
    const s = hackState(2, 'mail_t2');
    spawnSequence(s);
    assert.equal(s.sequence.length, 2);
    assert.ok(s.currentSymbol);
    assert.equal(s.autoComplete, false);
  });

  it('botnet overrides decoder — auto-complete, nessun dim', () => {
    const s = hackState(3, 'mail_t1');
    s.upgrades.botnet = 1;
    s.windows.botnet = 'open';
    spawnSequence(s);
    assert.equal(s.autoComplete, true);
    assert.deepEqual(s.decoderDimmed, []);
  });
});
