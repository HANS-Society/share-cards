import test from 'node:test';
import assert from 'node:assert/strict';
import { KINDS } from '../../site/share/words.js';

test('W1: the kinds', () => {
  assert.equal(KINDS.length, 4);
});
