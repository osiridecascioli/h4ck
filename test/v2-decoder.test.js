import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSequence, updateAutoComplete } from '../src/v2/rhythm.js';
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

describe('Decoder spawnSequence', () => {
  it('no decoder → full sequence', () => {
    const s = hackState(0, 'mail_t2');
    spawnSequence(s);
    assert.equal(s.sequence.length, 2);
    assert.equal(s.decodedCount, 0);
    assert.equal(s.autoComplete, false);
  });

  it('decoder v1 on 2-sym → 1 decoded, 1 player', () => {
    const s = hackState(1, 'mail_t2');
    spawnSequence(s);
    assert.equal(s.decodedCount, 1);
    assert.equal(s.sequence.length, 1);
    assert.equal(s.autoComplete, false);
    assert.ok(s.currentSymbol);
  });

  it('decoder v1 on 1-sym → auto-complete', () => {
    const s = hackState(1, 'mail_t1');
    spawnSequence(s);
    assert.equal(s.decodedCount, 1);
    assert.equal(s.sequence.length, 0);
    assert.equal(s.autoComplete, true);
    assert.equal(s.currentSymbol, null);
  });

  it('decoder v2 on 2-sym → auto-complete', () => {
    const s = hackState(2, 'mail_t2');
    spawnSequence(s);
    assert.equal(s.autoComplete, true);
  });

  it('decoder v3 on 4-sym → 1 player symbol', () => {
    const s = hackState(3, 'dns_4');
    spawnSequence(s);
    assert.equal(s.decodedCount, 3);
    assert.equal(s.sequence.length, 1);
    assert.equal(s.autoComplete, false);
  });

  it('fullSequence always has all symbols', () => {
    const s = hackState(2, 'web_3');
    spawnSequence(s);
    assert.equal(s.fullSequence.length, 3);
    assert.equal(s.sequence.length, 1);
  });
});

describe('updateAutoComplete', () => {
  it('steps through symbols at ~150ms', () => {
    const s = hackState(1, 'mail_t1');
    spawnSequence(s);
    assert.equal(s.autoComplete, true);

    updateAutoComplete(s, 100);
    assert.equal(s.autoCompleteStep, 0); // not yet

    updateAutoComplete(s, 60);
    assert.equal(s.autoCompleteStep, 1); // stepped
    assert.ok(s.currentSymbol); // shows the symbol
  });

  it('applies reward after all steps', () => {
    const s = hackState(1, 'mail_t1');
    spawnSequence(s);
    // Step through the 1 symbol
    updateAutoComplete(s, 160);
    // Now one more tick to trigger applyHit
    updateAutoComplete(s, 160);
    assert.ok(s.money > 0, 'should have earned reward');
    assert.equal(s.dayHits, 1);
    // Note: autoComplete may be true again (new sequence is also auto-completable)
  });

  it('no-op when not auto-completing', () => {
    const s = hackState(0, 'mail_t1');
    spawnSequence(s);
    updateAutoComplete(s, 1000);
    assert.equal(s.money, 0);
  });
});
