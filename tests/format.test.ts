import test from 'node:test';
import assert from 'node:assert/strict';

import { formatNumber, formatNumericText } from '../src/format.ts';

test('groups thousands', () => {
  assert.equal(formatNumericText('1234567.891', 2), '1,234,567.89');
});

test('pads decimals', () => {
  assert.equal(formatNumericText('42', 2), '42.00');
});

test('formats finite numbers', () => {
  assert.equal(formatNumber(1234.5, 1), '1,234.5');
});
