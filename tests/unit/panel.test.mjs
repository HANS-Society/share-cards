import test from 'node:test';
import assert from 'node:assert/strict';
import { panelMarkup } from '../../site/share/panel.js';

test('P1: view', () => {
  assert.throws(() => panelMarkup(null), TypeError);
});
