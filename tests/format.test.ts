import test from 'node:test';
import assert from 'node:assert/strict';

import { DEFAULT_DECIMALS, MAX_DECIMALS, formatNumber, formatNumericText } from '../src/format.ts';

test('groups thousands with commas', () => {
  assert.equal(formatNumericText('1234567.891', 2), '1,234,567.89');
});

test('uses two decimals by default', () => {
  assert.equal(DEFAULT_DECIMALS, 2);
  assert.equal(formatNumericText('42'), '42.00');
});

test('pads short fractions', () => {
  assert.equal(formatNumericText('12.3', 4), '12.3000');
});

test('rounds half up on the absolute value', () => {
  assert.equal(formatNumericText('1.005', 2), '1.01');
  assert.equal(formatNumericText('-1.005', 2), '-1.01');
});

test('rounds down below five', () => {
  assert.equal(formatNumericText('9.994', 2), '9.99');
});

test('supports zero decimals', () => {
  assert.equal(formatNumericText('999.5', 0), '1,000');
  assert.equal(formatNumericText('4.49', 0), '4');
});

test('handles values below one', () => {
  assert.equal(formatNumericText('.5', 2), '0.50');
  assert.equal(formatNumericText('-.5', 2), '-0.50');
});

test('does not print negative zero', () => {
  assert.equal(formatNumericText('-0.001', 2), '0.00');
  assert.equal(formatNumericText('-0.005', 2), '-0.01');
});

test('rejects invalid decimal counts', () => {
  assert.throws(() => formatNumericText('1', -1), RangeError);
  assert.throws(() => formatNumericText('1', MAX_DECIMALS + 1), RangeError);
  assert.throws(() => formatNumericText('1', 1.5), RangeError);
});

test('rejects malformed input', () => {
  assert.throws(() => formatNumericText('', 2), RangeError);
  assert.throws(() => formatNumericText('1,000', 2), RangeError);
  assert.throws(() => formatNumericText('abc', 2), RangeError);
});

test('formats finite numbers', () => {
  assert.equal(formatNumber(1234567.891, 2), '1,234,567.89');
  assert.equal(formatNumber(-1234.5, 1), '-1,234.5');
});

test('rejects non-finite numbers', () => {
  assert.throws(() => formatNumber(Number.NaN, 2), RangeError);
  assert.throws(() => formatNumber(Number.POSITIVE_INFINITY, 2), RangeError);
});
