import test from 'node:test';
import assert from 'node:assert/strict';
import { drawSquare } from '../../site/share/square.js';

test('G1: not a record', () => {
  assert.throws(() => drawSquare(null), TypeError);
});
