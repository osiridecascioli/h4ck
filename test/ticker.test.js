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

  it('dynamic templates coprono mail, web, dns per success', () => {
    assert.ok(DYNAMIC_TEMPLATES.mail.length >= 4);
    assert.ok(DYNAMIC_TEMPLATES.web.length >= 8, `web success ha solo ${DYNAMIC_TEMPLATES.web.length}`);
    assert.ok(DYNAMIC_TEMPLATES.dns.length >= 4);
  });

  it('makeDynamicNews sostituisce {target} (success)', () => {
    const news = makeDynamicNews('mail', 'mail_server_04', 'success');
    assert.ok(news.includes('MAIL_SERVER_04'));
    assert.ok(!news.includes('{target}'));
  });

  it('makeDynamicNews genera news per fail', () => {
    const news = makeDynamicNews('web', 'web_server_12', 'fail');
    assert.ok(news);
    assert.ok(news.includes('WEB_SERVER_12'));
  });

  it('makeDynamicNews genera news per skip', () => {
    const news = makeDynamicNews('dns', 'dns_node_03', 'skip');
    assert.ok(news);
    assert.ok(news.includes('DNS_NODE_03'));
  });

  it('makeDynamicNews ritorna null per variante sconosciuta', () => {
    assert.equal(makeDynamicNews('unknown', 'test'), null);
  });

  it('makeDynamicNews default = success', () => {
    const news = makeDynamicNews('mail', 'test');
    assert.ok(news); // non null
  });

  it('makeDynamicNews non ripete lo stesso template consecutivamente', () => {
    // With 10 web success templates, getting the same 20 times in a row
    // has probability (1/10)^19 ≈ 0 — if anti-repeat works, never happens.
    const results = new Set();
    let prev = null;
    let consecutiveRepeats = 0;
    for (let i = 0; i < 40; i++) {
      const news = makeDynamicNews('web', 'test', 'success');
      if (news === prev) consecutiveRepeats++;
      prev = news;
      results.add(news);
    }
    assert.equal(consecutiveRepeats, 0, 'should never repeat consecutively');
    assert.ok(results.size >= 3, 'should produce variety');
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
    updateTicker(null, 100);
  });
});

describe('pushTickerNews — breaking news', () => {
  it('breaking news va in testa alla coda', () => {
    const state = createState();
    state.phase = 'gameplay';
    pushTickerNews(state, 'NORMAL', false);
    pushTickerNews(state, 'BREAKING', true);
    assert.equal(state.ticker.queue[0].text, 'BREAKING');
    assert.equal(state.ticker.queue[0].breaking, true);
    assert.equal(state.ticker.queue[1].text, 'NORMAL');
  });

  it('default è breaking=true', () => {
    const state = createState();
    state.phase = 'gameplay';
    pushTickerNews(state, 'TEST');
    assert.equal(state.ticker.queue[0].breaking, true);
  });

  it('è no-op senza ticker', () => {
    pushTickerNews({}, 'TEST');
  });
});

describe('createState include ticker', () => {
  it('stato iniziale ha ticker', () => {
    const s = createState();
    assert.ok(s.ticker);
    assert.deepEqual(s.ticker.queue, []);
  });
});
