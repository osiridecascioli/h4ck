import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formatTime } from '../src/v2/data/format-time.js';

describe('formatTime', () => {
  it('0ms → "0s"', () => {
    assert.equal(formatTime(0), '0s');
  });

  it('under 1 minute → seconds only', () => {
    assert.equal(formatTime(42_000), '42s');
    assert.equal(formatTime(999), '0s');
    assert.equal(formatTime(59_999), '59s');
  });

  it('1-59 minutes → "Xm Ys"', () => {
    assert.equal(formatTime(60_000), '1m 0s');
    assert.equal(formatTime(392_000), '6m 32s');
    assert.equal(formatTime(3_599_000), '59m 59s');
  });

  it('1+ hours → "Xh Ym"', () => {
    assert.equal(formatTime(3_600_000), '1h 0m');
    assert.equal(formatTime(4_320_000), '1h 12m');
  });
});
