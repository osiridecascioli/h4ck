import { describe, it } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import { createState, update } from '../src/game.js';
import { createSplashState, updateSplash } from '../src/ui/render-splash.js';

describe('splash screen', () => {
  it('state inizia in fase splash', () => {
    const s = createState();
    assert.equal(s.phase, 'splash');
    assert.ok(s.splash);
    assert.equal(s.splash.elapsed, 0);
    assert.equal(s.splash.visibleLines, 0);
    assert.equal(s.splash.progress, 0);
    assert.equal(s.splash.showPrompt, false);
  });

  it('update in splash aggiorna solo il timer splash', () => {
    const s = createState();
    update(s, 350);
    assert.equal(s.splash.elapsed, 350);
    assert.equal(s.hack, null);
  });

  it('5 righe sincronizzate con la barra (350ms per step)', () => {
    const splash = createSplashState();
    updateSplash(splash, 0);
    assert.equal(splash.visibleLines, 1);

    updateSplash(splash, 350);
    assert.equal(splash.visibleLines, 2);
    assert.ok(Math.abs(splash.progress - 0.2) < 0.02);

    updateSplash(splash, 350);
    assert.equal(splash.visibleLines, 3);

    updateSplash(splash, 350);
    assert.equal(splash.visibleLines, 4);

    updateSplash(splash, 350);
    assert.equal(splash.visibleLines, 5);
  });

  it('progress = 1 a 1750ms (5 × 350ms)', () => {
    const splash = createSplashState();
    updateSplash(splash, 1750);
    assert.equal(splash.progress, 1);
    assert.equal(splash.visibleLines, 5);
  });

  it('showPrompt diventa true dopo 100% + pausa (2100ms)', () => {
    const splash = createSplashState();
    updateSplash(splash, 2100);
    assert.equal(splash.showPrompt, true);
  });

  it('showPrompt resta false subito dopo 100%', () => {
    const splash = createSplashState();
    updateSplash(splash, 1800);
    assert.equal(splash.progress, 1);
    assert.equal(splash.showPrompt, false);
  });
});
