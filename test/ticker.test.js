import { describe, it } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import { createTickerState, updateTicker, pushTickerNews } from '../src/ui/render-ticker.js';
import { STATIC_NEWS, DYNAMIC_TEMPLATES, makeDynamicNews } from '../src/ui/ticker-news.js';
import { createState } from '../src/game.js';

describe('ticker news pool', () => {
  it('static pool ha almeno 30 notizie', () => {
    assert.ok(STATIC_NEWS.length >= 30, `pool ha solo ${STATIC_NEWS.length} notizie`);
  });

  it('dynamic templates coprono mail, web, dns', () => {
    assert.ok(DYNAMIC_TEMPLATES.mail.length >= 4);
    assert.ok(DYNAMIC_TEMPLATES.web.length >= 4);
    assert.ok(DYNAMIC_TEMPLATES.dns.length >= 4);
  });

  it('makeDynamicNews sostituisce {target}', () => {
    const news = makeDynamicNews('mail', 'mail_server_04');
    assert.ok(news.includes('MAIL_SERVER_04'));
    assert.ok(!news.includes('{target}'));
  });

  it('makeDynamicNews ritorna null per variante sconosciuta', () => {
    assert.equal(makeDynamicNews('unknown', 'test'), null);
  });
});

describe('ticker state', () => {
  it('createTickerState ha campi corretti', () => {
    const t = createTickerState();
    assert.deepEqual(t.queue, []);
    assert.deepEqual(t.belt, []);
    assert.equal(t.offset, 0);
    assert.equal(t.lastIdx, -1);
  });

  it('updateTicker incrementa offset', () => {
    const t = createTickerState();
    updateTicker(t, 100);
    assert.ok(t.offset > 0);
  });

  it('updateTicker è no-op con null', () => {
    updateTicker(null, 100); // non deve crashare
  });
});

describe('pushTickerNews', () => {
  it('aggiunge notizia alla coda', () => {
    const state = createState();
    state.phase = 'gameplay';
    pushTickerNews(state, 'TEST NEWS');
    assert.equal(state.ticker.queue.length, 1);
    assert.equal(state.ticker.queue[0], 'TEST NEWS');
  });

  it('è no-op senza ticker', () => {
    pushTickerNews({}, 'TEST'); // non deve crashare
  });
});

describe('createState include ticker', () => {
  it('stato iniziale ha ticker', () => {
    const s = createState();
    assert.ok(s.ticker);
    assert.deepEqual(s.ticker.queue, []);
  });
});
