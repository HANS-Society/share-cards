// SC-V1: edges of the words and of the safety check (SPEC.md W7, W9, W10, R3, S1, S12).
import assert from 'node:assert/strict';
import test from 'node:test';
import { cardOf, fileName, postLink } from '../../../site/share/words.js';
import { safeSvg } from '../../../site/share/safe.js';
import { shareOf } from '../../public/cards.mjs';

function payoutShare(title) {
  const share = shareOf('ada');
  share.payout = { title, role: 'built', grade: 98, ubai: 1000000 };
  return share;
}

test('W7: the cut keeps 32 characters whole and cuts the 33rd, losing the spaces at its end', () => {
  const t32 = 'Abcdefghij Abcdefghij Abcdefghij';
  assert.equal(t32.length, 32);
  assert.equal(cardOf(payoutShare(t32), { kind: 'payout' }).title, t32);
  const t33 = 'Abcdefghij Abcdefghij Abcdefghi  x'.replace('  ', ' ');
  assert.equal(t33.length, 33);
  assert.equal(cardOf(payoutShare(t33), { kind: 'payout' }).title, `${t33.slice(0, 31)}…`);
  const spaced = 'Abcdefghij Abcdefghij Abcdefgh x y z';
  assert.equal(spaced.slice(0, 31), 'Abcdefghij Abcdefghij Abcdefgh ');
  assert.equal(cardOf(payoutShare(spaced), { kind: 'payout' }).title, 'Abcdefghij Abcdefghij Abcdefgh…');
  const card = cardOf(payoutShare(t33), { kind: 'payout' });
  assert.equal(card.ubai, '1,000,000 UBAI');
  assert.equal(card.post, `I built ${t33} in the @hanssociety Factory: graded 98, 1,000,000 UBAI earned.`);
});

test('R3.10: a full stop must be followed by a space or end the title', () => {
  for (const ok of ['v1.', 'Fix A. Then B', 'Wow!', 'A (b) & c; d: e? f + g - h, i\'s']) {
    assert.doesNotThrow(() => cardOf(payoutShare(ok), { kind: 'payout' }), ok);
  }
  for (const bad of ['app.joinhans.io', 'a.b', ' x', 'x ', 'a  b', 'x y', 'café', 'a/b', 'a_b', '',
    'x'.repeat(81), 'a..', 'v1.\n']) {
    assert.throws(() => cardOf(payoutShare(bad), { kind: 'payout' }), RangeError, JSON.stringify(bad));
  }
});

test('W9: the link may be the bare site, never two slashes, never past 100 characters after the host', () => {
  const card = cardOf(shareOf('ada'), { kind: 'passport' });
  const href = postLink(card, 'https://app.joinhans.io/');
  assert.equal(new URL(href).searchParams.get('url'), 'https://app.joinhans.io/');
  assert.equal(new URL(href).searchParams.get('text'), card.post);
  assert.ok(href.startsWith('https://x.com/intent/post?text='));
  postLink(card, `https://app.joinhans.io/${'a'.repeat(100)}`);
  for (const bad of ['https://app.joinhans.io//x', 'https://app.joinhans.io/a//b', 'https://app.joinhans.io/A',
    `https://app.joinhans.io/${'a'.repeat(101)}`, 'https://app.joinhans.io', 'https://app.joinhans.io/a?b',
    'https://app.joinhans.io/a#b', 'https://app.joinhans.io/a\n', 'http://app.joinhans.io/a']) {
    assert.throws(() => postLink(card, bad), RangeError, JSON.stringify(bad));
  }
  assert.throws(() => postLink({ post: '' }, 'https://app.joinhans.io/'), RangeError);
  assert.throws(() => postLink({ post: 'x'.repeat(241) }, 'https://app.joinhans.io/'), RangeError);
  postLink({ post: 'x'.repeat(240) }, 'https://app.joinhans.io/');
  assert.throws(() => postLink({ post: 5 }, 'nope'), TypeError);
});

test('W10: the checks come in their order, types first', () => {
  assert.equal(fileName({ kind: 'rank', name: 'a_9' }, 'square'), 'hans-a_9-rank-square.png');
  assert.throws(() => fileName({ kind: 'nope', name: 5 }, 'wide'), TypeError);
  assert.throws(() => fileName({ kind: 'nope', name: 'ada' }, 7), TypeError);
  assert.throws(() => fileName({ kind: 'nope', name: 'AD' }, 'tall'), (e) => e instanceof RangeError);
  assert.throws(() => fileName({ kind: 'rank', name: 'AD' }, 'tall'), RangeError);
  assert.throws(() => fileName({ kind: 'rank', name: 'ada' }, 'Wide'), RangeError);
  assert.throws(() => fileName([], 'wide'), TypeError);
});

test('S1, S12: safeSvg never throws, whatever it is handed', () => {
  const nasty = [undefined, null, 0, 1n, Symbol('s'), () => '<svg/>', [], {},
    { toString() { throw new Error('boom'); } }, new Proxy({}, { get() { throw new Error('trap'); } }),
    Object.create(null), new String('<svg xmlns="http://www.w3.org/2000/svg" ></svg>')];
  for (const value of nasty) assert.equal(safeSvg(value), false);
  const head = '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1">';
  assert.equal(safeSvg(`${head}</svg>`), true);
  assert.equal(safeSvg(`${head}<g>${' '.repeat(800000 - head.length - 13)}</g></svg>`), true);
  assert.equal(safeSvg(`${head}<g>${' '.repeat(800001 - head.length - 13)}</g></svg>`), false);
});
