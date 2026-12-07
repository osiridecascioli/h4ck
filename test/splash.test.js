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

  it('visibleLines aumenta con il tempo (3 righe di boot)', () => {
    const splash = createSplashState();
    updateSplash(splash, 0);
    assert.equal(splash.visibleLines, 1);
    updateSplash(splash, 400);
    assert.equal(splash.visibleLines, 2);
    updateSplash(splash, 400);
    assert.equal(splash.visibleLines, 3);
  });

  it('progress bar si riempie dopo le righe di testo', () => {
    const splash = createSplashState();
    // BAR_START = 3 * 400 = 1200ms
    updateSplash(splash, 1200);
    assert.equal(splash.progress, 0); // just at start
    updateSplash(splash, 600);  // +600ms into bar duration (1200ms)
    assert.ok(splash.progress > 0.4);
    assert.ok(splash.progress < 0.6);
  });

  it('showReady appare quando la barra raggiunge 100%', () => {
    const splash = createSplashState();
    // BAR_START + BAR_DURATION = 1200 + 1200 = 2400ms
    updateSplash(splash, 2400);
    assert.equal(splash.showReady, true);
    assert.equal(splash.progress, 1);
  });

  it('showPrompt diventa true dopo READY + pausa', () => {
    const splash = createSplashState();
    // 1200 (lines) + 1200 (bar) + 400 (pause) = 2800ms
    updateSplash(splash, 2800);
    assert.equal(splash.showReady, true);
    assert.equal(splash.showPrompt, true);
  });

  it('showPrompt resta false prima della pausa', () => {
    const splash = createSplashState();
    updateSplash(splash, 2500); // after READY but before pause ends
    assert.equal(splash.showReady, true);
    assert.equal(splash.showPrompt, false);
  });
});
