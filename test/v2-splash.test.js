import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createStateV2 } from '../src/v2/state.js';
import { updateSplashDom } from '../src/v2/ui/dom-splash.js';

describe('v2 splash — updateSplashDom', () => {
  it('progress avanza con il tempo', () => {
    const s = createStateV2();
    updateSplashDom(s.splash, 350);
    assert.ok(s.splash.progress > 0);
    assert.ok(s.splash.visibleLines >= 1);
  });

  it('ready = false prima che animazione finisca', () => {
    const s = createStateV2();
    updateSplashDom(s.splash, 1000);
    assert.equal(s.splash.ready, false);
  });

  it('ready = true dopo animazione + pausa (~2100ms)', () => {
    const s = createStateV2();
    updateSplashDom(s.splash, 2200);
    assert.equal(s.splash.ready, true);
    assert.equal(s.splash.progress, 1);
    assert.equal(s.splash.visibleLines, 5);
  });
});

describe('v2 splash — dismiss logic', () => {
  /**
   * dismissSplash is a closure inside initInputV2 (needs DOM).
   * We test the equivalent state transitions directly:
   * the splash should only transition when phase=splash AND splash.ready=true.
   */

  /** Simulate what dismissSplash does to state. */
  function dismissSplash(state) {
    if (state.phase !== 'splash' || !state.splash.ready) return false;
    state.phase = 'desktop';
    return true;
  }

  it('non transiziona se phase !== splash', () => {
    const s = createStateV2();
    s.phase = 'desktop';
    s.splash.ready = true;
    assert.equal(dismissSplash(s), false);
    assert.equal(s.phase, 'desktop');
  });

  it('non transiziona se splash non è ready', () => {
    const s = createStateV2();
    assert.equal(s.phase, 'splash');
    assert.ok(!s.splash.ready);
    assert.equal(dismissSplash(s), false);
    assert.equal(s.phase, 'splash');
  });

  it('transiziona a desktop quando splash è ready', () => {
    const s = createStateV2();
    updateSplashDom(s.splash, 2200);
    assert.equal(s.splash.ready, true);
    assert.equal(dismissSplash(s), true);
    assert.equal(s.phase, 'desktop');
  });

  it('non transiziona due volte (idempotente)', () => {
    const s = createStateV2();
    updateSplashDom(s.splash, 2200);
    assert.equal(dismissSplash(s), true);
    assert.equal(s.phase, 'desktop');
    // Second call: phase is now desktop, should be no-op
    assert.equal(dismissSplash(s), false);
  });
});
