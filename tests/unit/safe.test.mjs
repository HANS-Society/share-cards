import test from 'node:test';
import assert from 'node:assert/strict';
import { safeSvg } from '../../site/share/safe.js';

test('S1: not a string', () => {
  assert.equal(safeSvg(5), false);
});
