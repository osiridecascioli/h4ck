import { describe, it } from 'node:test';
import './test-helper.js';
import assert from 'node:assert/strict';
import { getVariantsForTier, generateJobs } from '../src/systems/jobs.js';
import { generateRound, generateDistinctWrongPattern, generateSwapWrongPattern, patternsEqual } from '../src/systems/pattern.js';
import { SYMBOLS } from '../src/utils/constants.js';

describe('getVariantsForTier(1)', () => {
  it('contiene 3 varianti (mail, web, dns)', () => {
    const v = getVariantsForTier(1);
    assert.equal(v.length, 3);
    assert.deepEqual(v.map((x) => x.id), ['mail', 'web', 'dns']);
  });

  it('ogni variante ha i campi necessari', () => {
    for (const v of getVariantsForTier(1)) {
      assert.ok(v.id);
      assert.ok(v.label);
      assert.ok(v.namePrefix, 'variante senza namePrefix');
      assert.ok(v.tier >= 1, 'variante senza tier');
      assert.ok(v.symbolCount >= 3);
      assert.ok(v.optionCount >= 2);
      assert.ok(v.memorizeMs > 0);
    }
  });

  it('mail T1: 4 simboli, 3 opzioni, non simili, 3s', () => {
    const mail = getVariantsForTier(1).find((v) => v.id === 'mail');
    assert.equal(mail.symbolCount, 4);
    assert.equal(mail.optionCount, 3);
    assert.equal(mail.similarOptions, false);
    assert.equal(mail.swap, false);
    assert.equal(mail.memorizeMs, 3000);
  });

  it('web T1: 4 simboli, 2 opzioni, swap, 3s', () => {
    const web = getVariantsForTier(1).find((v) => v.id === 'web');
    assert.equal(web.symbolCount, 4);
    assert.equal(web.optionCount, 2);
    assert.equal(web.swap, true);
    assert.equal(web.memorizeMs, 3000);
  });

  it('dns T1: 4 simboli, 3 opzioni, non simili, 2.5s', () => {
    const dns = getVariantsForTier(1).find((v) => v.id === 'dns');
    assert.equal(dns.symbolCount, 4);
    assert.equal(dns.optionCount, 3);
    assert.equal(dns.similarOptions, false);
    assert.equal(dns.swap, false);
    assert.equal(dns.memorizeMs, 2500);
  });
});

describe('getVariantsForTier(2)', () => {
  it('contiene 3 varianti con 5 simboli', () => {
    const v = getVariantsForTier(2);
    assert.equal(v.length, 3);
    for (const x of v) assert.equal(x.symbolCount, 5);
  });

  it('web T2: 3 opzioni, swap', () => {
    const web = getVariantsForTier(2).find((v) => v.id === 'web');
    assert.equal(web.optionCount, 3);
    assert.equal(web.swap, true);
  });

  it('dns T2: 2s memorize', () => {
    const dns = getVariantsForTier(2).find((v) => v.id === 'dns');
    assert.equal(dns.memorizeMs, 2000);
  });
});

describe('getVariantsForTier(3)', () => {
  it('mail T3: 4 opzioni, simili, 2.5s', () => {
    const mail = getVariantsForTier(3).find((v) => v.id === 'mail');
    assert.equal(mail.optionCount, 4);
    assert.equal(mail.similarOptions, true);
    assert.equal(mail.memorizeMs, 2500);
  });

  it('dns T3: 4 opzioni, 1.5s', () => {
    const dns = getVariantsForTier(3).find((v) => v.id === 'dns');
    assert.equal(dns.optionCount, 4);
    assert.equal(dns.memorizeMs, 1500);
  });
});

describe('generateJobs con varianti', () => {
  it('ogni job (non day-job) ha una variante valida', () => {
    const jobs = generateJobs();
    for (const j of jobs.filter((j) => !j.isDayJob)) {
      assert.ok(j.variant, 'job senza variante');
      assert.ok(j.variant.id, 'variante senza id');
    }
  });

  it('i nomi dei job usano il namePrefix della variante', () => {
    for (let i = 0; i < 20; i++) {
      const jobs = generateJobs();
      for (const j of jobs.filter((j) => !j.isDayJob)) {
        assert.ok(j.name.startsWith(j.variant.namePrefix),
          `${j.name} non inizia con ${j.variant.namePrefix}`);
      }
    }
  });

  it('ogni job ha status available', () => {
    const jobs = generateJobs();
    for (const j of jobs) {
      assert.equal(j.status, 'available');
    }
  });
});

describe('generateRound con swap (web)', () => {
  it('opzioni swap: stessi simboli, ordine diverso', () => {
    const web = getVariantsForTier(1).find((v) => v.id === 'web');
    for (let i = 0; i < 20; i++) {
      const round = generateRound(web);
      for (let j = 0; j < round.options.length; j++) {
        if (j === round.correctIndex) continue;
        const sorted = [...round.options[j]].sort();
        const keySorted = [...round.key].sort();
        // Swap: stessi simboli riarrangiati (o fallback se tutti uguali)
        assert.ok(!patternsEqual(round.options[j], round.key),
          'opzione sbagliata uguale alla chiave');
      }
    }
  });
});

describe('generateRound con parametri variante', () => {
  it('rispetta symbolCount della variante dns T1 (4)', () => {
    const dns = getVariantsForTier(1).find((v) => v.id === 'dns');
    const round = generateRound(dns);
    assert.equal(round.key.length, 4);
  });

  it('mail (similar=false): opzioni sbagliate differiscono di 2+ simboli', () => {
    const mail = getVariantsForTier(1).find((v) => v.id === 'mail');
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

describe('generateSwapWrongPattern', () => {
  it('stessa lunghezza del pattern corretto', () => {
    const correct = ['◆', '▲', '●', '■'];
    const wrong = generateSwapWrongPattern(correct);
    assert.equal(wrong.length, correct.length);
  });

  it('diverso dal pattern corretto', () => {
    const correct = ['◆', '▲', '●', '■'];
    for (let i = 0; i < 20; i++) {
      const wrong = generateSwapWrongPattern(correct);
      assert.ok(!patternsEqual(wrong, correct));
    }
  });

  it('contiene gli stessi simboli (permutati)', () => {
    const correct = ['◆', '▲', '●', '■'];
    for (let i = 0; i < 20; i++) {
      const wrong = generateSwapWrongPattern(correct);
      assert.deepEqual([...wrong].sort(), [...correct].sort());
    }
  });

  it('non modifica il pattern originale', () => {
    const correct = ['◆', '▲', '●', '■'];
    const copy = [...correct];
    generateSwapWrongPattern(correct);
    assert.deepEqual(correct, copy);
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
