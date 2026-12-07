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
    update(s, 500);
    assert.equal(s.splash.elapsed, 500);
    assert.equal(s.hack, null);
  });

  it('5 righe sincronizzate con la barra (500ms per step)', () => {
    const splash = createSplashState();
    updateSplash(splash, 0);
    assert.equal(splash.visibleLines, 1);
    assert.ok(splash.progress < 0.01);

    updateSplash(splash, 500);
    assert.equal(splash.visibleLines, 2);
    assert.ok(Math.abs(splash.progress - 0.2) < 0.01);

    updateSplash(splash, 500);
    assert.equal(splash.visibleLines, 3);
    assert.ok(Math.abs(splash.progress - 0.4) < 0.01);

    updateSplash(splash, 500);
    assert.equal(splash.visibleLines, 4);

    updateSplash(splash, 500);
    assert.equal(splash.visibleLines, 5);
    assert.ok(Math.abs(splash.progress - 0.8) < 0.01);
  });

  it('progress = 1 a 2500ms (5 step × 500ms)', () => {
    const splash = createSplashState();
    updateSplash(splash, 2500);
    assert.equal(splash.progress, 1);
    assert.equal(splash.visibleLines, 5);
  });

  it('showPrompt diventa true dopo 100% + pausa (2900ms)', () => {
    const splash = createSplashState();
    updateSplash(splash, 2900);
    assert.equal(splash.showPrompt, true);
  });

  it('showPrompt resta false subito dopo 100%', () => {
    const splash = createSplashState();
    updateSplash(splash, 2600);
    assert.equal(splash.progress, 1);
    assert.equal(splash.showPrompt, false);
  });
});
