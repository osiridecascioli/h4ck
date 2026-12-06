import { describe, it } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import { TIER1_VARIANTS, generateTargets } from '../src/systems/targets.js';
import { generateRound, generateDistinctWrongPattern, patternsEqual } from '../src/systems/pattern.js';
import { SYMBOLS } from '../src/utils/constants.js';

describe('TIER1_VARIANTS', () => {
  it('contiene 3 varianti', () => {
    assert.equal(TIER1_VARIANTS.length, 3);
  });

  it('ogni variante ha i campi necessari', () => {
    for (const v of TIER1_VARIANTS) {
      assert.ok(v.id);
      assert.ok(v.label);
      assert.ok(v.namePrefix, 'variante senza namePrefix');
      assert.ok(v.tier >= 1, 'variante senza tier');
      assert.ok(v.symbolCount >= 3);
      assert.ok(v.optionCount >= 3);
      assert.ok(typeof v.similarOptions === 'boolean');
      assert.ok(v.memorizeMs > 0);
    }
  });

  it('mail: 4 simboli, 3 opzioni, non simili, 3s', () => {
    const mail = TIER1_VARIANTS.find((v) => v.id === 'mail');
    assert.equal(mail.symbolCount, 4);
    assert.equal(mail.optionCount, 3);
    assert.equal(mail.similarOptions, false);
    assert.equal(mail.memorizeMs, 3000);
  });

  it('web: 4 simboli, 3 opzioni, simili, 3s', () => {
    const web = TIER1_VARIANTS.find((v) => v.id === 'web');
    assert.equal(web.symbolCount, 4);
    assert.equal(web.optionCount, 3);
    assert.equal(web.similarOptions, true);
    assert.equal(web.memorizeMs, 3000);
  });

  it('dns: 5 simboli, 3 opzioni, non simili, 2.5s', () => {
    const dns = TIER1_VARIANTS.find((v) => v.id === 'dns');
    assert.equal(dns.symbolCount, 5);
    assert.equal(dns.optionCount, 3);
    assert.equal(dns.similarOptions, false);
    assert.equal(dns.memorizeMs, 2500);
  });
});

describe('generateTargets con varianti', () => {
  it('ogni target ha una variante', () => {
    const targets = generateTargets();
    for (const t of targets) {
      assert.ok(t.variant, 'target senza variante');
      assert.ok(TIER1_VARIANTS.includes(t.variant));
    }
  });

  it('contiene almeno 1 target per ogni variante (con alta probabilità)', () => {
    // Ripetiamo per ridurre flakiness
    let allPresent = false;
    for (let attempt = 0; attempt < 10; attempt++) {
      const targets = generateTargets();
      const ids = new Set(targets.map((t) => t.variant.id));
      if (ids.size === 3) { allPresent = true; break; }
    }
    assert.ok(allPresent, 'dopo 10 tentativi non tutte le varianti presenti');
  });

  it('i nomi dei target usano il namePrefix della variante', () => {
    for (let i = 0; i < 20; i++) {
      const targets = generateTargets();
      for (const t of targets) {
        assert.ok(t.name.startsWith(t.variant.namePrefix),
          `${t.name} non inizia con ${t.variant.namePrefix}`);
      }
    }
  });

  it('ogni target ha status available', () => {
    const targets = generateTargets();
    for (const t of targets) {
      assert.equal(t.status, 'available');
    }
  });
});

describe('generateRound con parametri variante', () => {
  it('rispetta symbolCount della variante dns (5)', () => {
    const dns = TIER1_VARIANTS.find((v) => v.id === 'dns');
    const round = generateRound(dns);
    assert.equal(round.key.length, 5);
    for (const opt of round.options) {
      assert.equal(opt.length, 5);
    }
  });

  it('web (similar=true): opzioni sbagliate differiscono di 1 simbolo', () => {
    const web = TIER1_VARIANTS.find((v) => v.id === 'web');
    for (let i = 0; i < 20; i++) {
      const round = generateRound(web);
      for (let j = 0; j < round.options.length; j++) {
        if (j === round.correctIndex) continue;
        let diffs = 0;
        for (let k = 0; k < round.key.length; k++) {
          if (round.options[j][k] !== round.key[k]) diffs++;
        }
        assert.equal(diffs, 1, 'opzione web dovrebbe differire di 1 simbolo');
      }
    }
  });

  it('mail (similar=false): opzioni sbagliate differiscono di 2+ simboli', () => {
    const mail = TIER1_VARIANTS.find((v) => v.id === 'mail');
    let atLeastOneMultiDiff = false;
    for (let i = 0; i < 30; i++) {
      const round = generateRound(mail);
      for (let j = 0; j < round.options.length; j++) {
        if (j === round.correctIndex) continue;
        let diffs = 0;
        for (let k = 0; k < round.key.length; k++) {
          if (round.options[j][k] !== round.key[k]) diffs++;
        }
        assert.ok(diffs >= 2, `opzione mail differisce di ${diffs} simboli, attesi >=2`);
        if (diffs >= 2) atLeastOneMultiDiff = true;
      }
    }
    assert.ok(atLeastOneMultiDiff);
  });
});

describe('generateDistinctWrongPattern', () => {
  it('differisce di 2 o 3 simboli dal pattern corretto', () => {
    const correct = ['◆', '▲', '●', '■'];
    for (let i = 0; i < 30; i++) {
      const wrong = generateDistinctWrongPattern(correct);
      let diffs = 0;
      for (let k = 0; k < correct.length; k++) {
        if (wrong[k] !== correct[k]) diffs++;
      }
      assert.ok(diffs >= 2 && diffs <= 3, `differisce di ${diffs}, atteso 2-3`);
    }
  });

  it('usa solo simboli validi', () => {
    const correct = ['◆', '▲', '●', '■', '★'];
    for (let i = 0; i < 20; i++) {
      const wrong = generateDistinctWrongPattern(correct);
      for (const s of wrong) {
        assert.ok(SYMBOLS.includes(s), `simbolo non valido: ${s}`);
      }
    }
  });

  it('non modifica il pattern originale', () => {
    const correct = ['◆', '▲', '●', '■'];
    const copy = [...correct];
    generateDistinctWrongPattern(correct);
    assert.deepEqual(correct, copy);
  });
});
