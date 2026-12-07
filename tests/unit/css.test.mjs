import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const CSS = readFileSync(new URL('../../site/share/panel.css', import.meta.url), 'utf8');

test('K8: the sheet', () => {
  assert.ok(CSS.includes('max-width: 40em'));
});
