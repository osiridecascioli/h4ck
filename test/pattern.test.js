import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  generatePattern,
  generateWrongPattern,
  patternsEqual,
  generateRound,
} from '../src/systems/pattern.js';
import { SYMBOLS, PATTERN } from '../src/utils/constants.js';

describe('generatePattern', () => {
  it('restituisce un array della lunghezza richiesta', () => {
    const p = generatePattern(4);
    assert.equal(p.length, 4);
  });

  it('restituisce un array della lunghezza richiesta (6)', () => {
    const p = generatePattern(6);
    assert.equal(p.length, 6);
  });

  it('usa solo simboli dal set SYMBOLS', () => {
    const p = generatePattern(20);
    for (const s of p) {
      assert.ok(SYMBOLS.includes(s), `Simbolo "${s}" non nel set`);
    }
  });

  it('restituisce array vuoto per length 0', () => {
    const p = generatePattern(0);
    assert.deepEqual(p, []);
  });
});

describe('generateWrongPattern', () => {
  it('differisce di esattamente 1 simbolo dal pattern corretto', () => {
    const correct = ['◆', '▲', '●', '■'];
    for (let i = 0; i < 50; i++) {
      const wrong = generateWrongPattern(correct);
      assert.equal(wrong.length, correct.length);
      let diffs = 0;
      for (let j = 0; j < correct.length; j++) {
        if (wrong[j] !== correct[j]) diffs++;
      }
      assert.equal(diffs, 1, `Differenze: ${diffs}, attesa: 1`);
    }
  });

  it('usa solo simboli validi', () => {
    const correct = ['◆', '▲', '●', '■'];
    for (let i = 0; i < 20; i++) {
      const wrong = generateWrongPattern(correct);
      for (const s of wrong) {
        assert.ok(SYMBOLS.includes(s), `Simbolo "${s}" non valido`);
      }
    }
  });

  it('non modifica il pattern originale', () => {
    const correct = ['◆', '▲', '●', '■'];
    const copy = [...correct];
    generateWrongPattern(correct);
    assert.deepEqual(correct, copy);
  });
});

describe('patternsEqual', () => {
  it('restituisce true per pattern identici', () => {
    assert.ok(patternsEqual(['◆', '▲'], ['◆', '▲']));
  });

  it('restituisce false per pattern diversi', () => {
    assert.ok(!patternsEqual(['◆', '▲'], ['◆', '●']));
  });

  it('restituisce false per lunghezze diverse', () => {
    assert.ok(!patternsEqual(['◆'], ['◆', '▲']));
  });

  it('restituisce true per array vuoti', () => {
    assert.ok(patternsEqual([], []));
  });
});

describe('generateRound', () => {
  it('restituisce key, options e correctIndex', () => {
    const round = generateRound();
    assert.ok(Array.isArray(round.key));
    assert.ok(Array.isArray(round.options));
    assert.equal(typeof round.correctIndex, 'number');
  });

  it('key ha la lunghezza corretta', () => {
    const round = generateRound();
    assert.equal(round.key.length, PATTERN.symbolCount);
  });

  it('options ha il numero corretto di opzioni', () => {
    const round = generateRound();
    assert.equal(round.options.length, PATTERN.optionCount);
  });

  it('correctIndex punta a un pattern identico alla key', () => {
    for (let i = 0; i < 20; i++) {
      const round = generateRound();
      assert.ok(
        patternsEqual(round.key, round.options[round.correctIndex]),
        'L\'opzione corretta deve essere identica alla key',
      );
    }
  });

  it('le opzioni sbagliate differiscono dalla key', () => {
    for (let i = 0; i < 20; i++) {
      const round = generateRound();
      for (let j = 0; j < round.options.length; j++) {
        if (j === round.correctIndex) continue;
        assert.ok(
          !patternsEqual(round.key, round.options[j]),
          `Opzione ${j} non dovrebbe essere uguale alla key`,
        );
      }
    }
  });

  it('le opzioni sbagliate differiscono di 1 simbolo dalla key', () => {
    for (let i = 0; i < 20; i++) {
      const round = generateRound();
      for (let j = 0; j < round.options.length; j++) {
        if (j === round.correctIndex) continue;
        let diffs = 0;
        for (let k = 0; k < round.key.length; k++) {
          if (round.options[j][k] !== round.key[k]) diffs++;
        }
        assert.equal(diffs, 1, `Opzione ${j} differisce di ${diffs} simboli, atteso 1`);
      }
    }
  });

  it('correctIndex è nel range valido', () => {
    for (let i = 0; i < 20; i++) {
      const round = generateRound();
      assert.ok(round.correctIndex >= 0);
      assert.ok(round.correctIndex < PATTERN.optionCount);
    }
  });
});
