import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getComboMultiplier } from '../src/systems/combo.js';
import { COMBO_MULTIPLIERS } from '../src/utils/constants.js';

describe('getComboMultiplier', () => {
  it('combo 0 → x1.0', () => {
    assert.equal(getComboMultiplier(0), 1.0);
  });

  it('combo 1 → x1.0', () => {
    assert.equal(getComboMultiplier(1), COMBO_MULTIPLIERS[0]);
    assert.equal(getComboMultiplier(1), 1.0);
  });

  it('combo 2 → x1.5', () => {
    assert.equal(getComboMultiplier(2), 1.5);
  });

  it('combo 3 → x2.0', () => {
    assert.equal(getComboMultiplier(3), 2.0);
  });

  it('combo 4 → x2.5', () => {
    assert.equal(getComboMultiplier(4), 2.5);
  });

  it('combo 5 → x3.0 (cap)', () => {
    assert.equal(getComboMultiplier(5), 3.0);
  });

  it('combo > 5 → x3.0 (cap)', () => {
    assert.equal(getComboMultiplier(10), 3.0);
    assert.equal(getComboMultiplier(100), 3.0);
  });

  it('combo negativo → x1.0', () => {
    assert.equal(getComboMultiplier(-1), 1.0);
    assert.equal(getComboMultiplier(-100), 1.0);
  });

  it('i valori seguono la tabella design doc', () => {
    const expected = [1.0, 1.5, 2.0, 2.5, 3.0];
    for (let i = 1; i <= 5; i++) {
      assert.equal(getComboMultiplier(i), expected[i - 1], `combo ${i}`);
    }
  });

  it('è monotonicamente crescente', () => {
    let prev = getComboMultiplier(0);
    for (let i = 1; i <= 5; i++) {
      const curr = getComboMultiplier(i);
      assert.ok(curr >= prev, `combo ${i} (${curr}) < combo ${i - 1} (${prev})`);
      prev = curr;
    }
  });
});
