import { describe, it } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import {
  initAudio,
  playBootSequence,
  playGameOverBad,
  playGameOverGood,
  playUpgradeBuy,
  playDayChange,
} from '../src/audio.js';

describe('audio — no AudioContext in Node', () => {
  it('initAudio non crasha senza window.AudioContext', () => {
    initAudio(); // should silently do nothing
  });

  it('playBootSequence non crasha senza AudioContext', () => {
    playBootSequence();
  });

  it('playGameOverBad non crasha senza AudioContext', () => {
    playGameOverBad();
  });

  it('playGameOverGood non crasha senza AudioContext', () => {
    playGameOverGood();
  });

  it('playUpgradeBuy non crasha senza AudioContext', () => {
    playUpgradeBuy();
  });

  it('playDayChange non crasha senza AudioContext', () => {
    playDayChange();
  });

  it('tutte le funzioni sono esportate', () => {
    assert.equal(typeof initAudio, 'function');
    assert.equal(typeof playBootSequence, 'function');
    assert.equal(typeof playGameOverBad, 'function');
    assert.equal(typeof playGameOverGood, 'function');
    assert.equal(typeof playUpgradeBuy, 'function');
    assert.equal(typeof playDayChange, 'function');
  });
});
