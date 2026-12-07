import test from 'node:test';
import assert from 'node:assert/strict';
import { drawWide } from '../../site/share/wide.js';

test('G1: not a record', () => {
  assert.throws(() => drawWide(null), TypeError);
});
