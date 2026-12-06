import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import { loadI18n, t } from '../src/config/i18n/i18n.js';

describe('i18n — italiano', () => {
  before(async () => { await loadI18n('it'); });

  it('t() risolve chiave semplice', () => {
    assert.equal(t('hud.day'), 'GIORNO');
  });

  it('t() risolve chiave annodata', () => {
    assert.equal(t('hack.memorize'), '[ MEMORIZE ]');
  });

  it('t() con placeholder', () => {
    const s = t('dayEnd.title', { day: 5 });
    assert.equal(s, '— FINE GIORNO 5 —');
  });

  it('chiave mancante → [key]', () => {
    assert.equal(t('nonexistent.key'), '[nonexistent.key]');
  });

  it('ha tutte le sezioni principali', () => {
    for (const key of ['hud.day', 'hack.idle1', 'targets.header', 'dayEnd.title',
      'feedback.skip', 'skillTree.header', 'upgrades.cpu_v2.desc']) {
      const val = t(key);
      assert.ok(!val.startsWith('['), `chiave mancante: ${key}`);
    }
  });
});

describe('i18n — inglese', () => {
  before(async () => { await loadI18n('en'); });

  it('t() risolve in inglese', () => {
    assert.equal(t('hud.day'), 'DAY');
  });

  it('t() placeholder in inglese', () => {
    const s = t('dayEnd.title', { day: 3 });
    assert.equal(s, '— END OF DAY 3 —');
  });

  it('stesse chiavi del file italiano', async () => {
    const { readFileSync } = await import('node:fs');
    const { fileURLToPath } = await import('node:url');
    const itPath = fileURLToPath(new URL('../src/config/i18n/it.json', import.meta.url));
    const enPath = fileURLToPath(new URL('../src/config/i18n/en.json', import.meta.url));
    const itKeys = flatKeys(JSON.parse(readFileSync(itPath, 'utf-8')));
    const enKeys = flatKeys(JSON.parse(readFileSync(enPath, 'utf-8')));
    assert.deepEqual(itKeys.sort(), enKeys.sort());
  });
});

/** Estrae tutte le chiavi (dot notation) da un oggetto annidato. */
function flatKeys(obj, prefix = '') {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
      keys.push(...flatKeys(v, full));
    } else {
      keys.push(full);
    }
  }
  return keys;
}
