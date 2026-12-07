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
    assert.equal(s.splash.showPrompt, false);
  });

  it('update in splash aggiorna solo il timer splash', () => {
    const s = createState();
    update(s, 500);
    assert.equal(s.splash.elapsed, 500);
    // Non aggiorna il gameplay
    assert.equal(s.hack, null);
  });

  it('visibleLines aumenta con il tempo', () => {
    const splash = createSplashState();
    updateSplash(splash, 0);
    assert.equal(splash.visibleLines, 1);
    updateSplash(splash, 400);
    assert.equal(splash.visibleLines, 2);
    updateSplash(splash, 400);
    assert.equal(splash.visibleLines, 3);
  });

  it('showPrompt diventa true dopo tutte le righe + pausa', () => {
    const splash = createSplashState();
    // 4 righe * 400ms + 800ms pausa = 2400ms
    updateSplash(splash, 2400);
    assert.equal(splash.visibleLines, 4);
    assert.equal(splash.showPrompt, true);
  });

  it('showPrompt resta false prima della pausa', () => {
    const splash = createSplashState();
    updateSplash(splash, 1600); // tutte le righe visibili, ma non la pausa
    assert.equal(splash.visibleLines, 4);
    assert.equal(splash.showPrompt, false);
  });
});
