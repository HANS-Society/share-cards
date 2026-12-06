import test from 'node:test';
import assert from 'node:assert/strict';
import * as words from '../../site/share/words.js';
import { CARDS, card, shareOf } from './cards.mjs';

// SPEC.md sections 2 and 3: the share record, the cards, the post for X and the file name.
const { KINDS, cardOf, fileName, kindsOf, postLink } = words;

/** A share record of a member, changed by `change`, and the call that must throw. */
function refused(Err, change, why, call = (s) => kindsOf(s)) {
  const share = shareOf('ada');
  change(share);
  assert.throws(() => call(share), Err, why);
}

test('W1, W2, W11: the five exports; each member has the kinds of what they really have', () => {
  const all = ['passport', 'badge', 'payout', 'rank'];
  assert.deepEqual(KINDS, all);
  assert.ok(Object.isFrozen(KINDS));
  assert.deepEqual(Object.keys(words).sort(), ['KINDS', 'cardOf', 'fileName', 'kindsOf', 'postLink']);
  assert.deepEqual(kindsOf(shareOf('ada')), all);
  assert.deepEqual(kindsOf(shareOf('kenji_m')), all);
  assert.deepEqual(kindsOf(shareOf('mira')), ['passport', 'badge']);
  assert.deepEqual(kindsOf(shareOf('otto99')), ['passport']);
  assert.deepEqual(kindsOf(shareOf('zed')), all);
  const s = shareOf('ada');
  s.badges = [];
  s.payout = null;
  assert.deepEqual(kindsOf(s), ['passport', 'rank']);
});

test('W4 to W8: the cards of HANS\'s drawings', () => {
  const choice = { 'ada-passport': { kind: 'passport' }, 'ada-badge': { kind: 'badge' }, 'ada-payout': { kind: 'payout' },
    'ada-rank': { kind: 'rank' }, 'otto99-passport': { kind: 'passport' },
    'a_very_long_name_020-passport': { kind: 'passport', badge: 'pioneer' },
    'a_very_long_name_020-payout': { kind: 'payout' }, 'zed-rank': { kind: 'rank' }, 'kenji_m-rank': { kind: 'rank' } };
  for (const [name, c] of Object.entries(choice)) {
    assert.deepEqual(cardOf(shareOf(name.slice(0, name.lastIndexOf('-'))), c), CARDS[name], name);
  }
});

test('W6: the badge the choice names, or the first; W7: a checked payout', () => {
  const builder = cardOf(shareOf('ada'), { kind: 'badge', badge: 'builder' });
  assert.deepEqual(builder.badge, card('ada-passport').badges[2]);
  assert.equal(builder.alt, '@ada earned the Builder II badge');
  assert.equal(builder.post, 'I earned the Builder II badge in @hanssociety.');
  const first = cardOf(shareOf('mira'), { kind: 'badge', badge: null });
  assert.equal(first.badge.label, 'First task');
  assert.equal(first.badge.tier, 0);
  const checked = cardOf(shareOf('kenji_m'), { kind: 'payout' });
  assert.equal(checked.kicker, 'CHECKED IN THE FACTORY');
  assert.equal(checked.alt, '@kenji_m checked Profile facts: graded 98, 3,150 UBAI');
  assert.equal(checked.post, 'I checked Profile facts in the @hanssociety Factory: graded 98, 3,150 UBAI earned.');
  assert.equal(cardOf(shareOf('zed'), { kind: 'payout' }).ubai, '860 UBAI');
});

test('W7: the cut rule: 32 characters stay, a longer title keeps 31, loses its end spaces, and gets \u2026', () => {
  const titled = (title) => {
    const s = shareOf('ada');
    s.payout.title = title;
    return cardOf(s, { kind: 'payout' }).title;
  };
  assert.equal(titled('A'.repeat(32)), 'A'.repeat(32));
  assert.equal(titled('A'.repeat(33)), `${'A'.repeat(31)}\u2026`);
  assert.equal(titled(`${'B'.repeat(30)} xyz`), `${'B'.repeat(30)}\u2026`);
});

test('B7c: pure: the share is left as it was, and the card shares no object with it', () => {
  const s = shareOf('ada');
  const before = structuredClone(s);
  const c = cardOf(s, { kind: 'passport' });
  assert.deepEqual(s, before);
  assert.notEqual(c.fonts, s.fonts);
  assert.notEqual(c.badges[0], s.badges[0]);
  const b = cardOf(s, { kind: 'badge' });
  assert.notEqual(b.badge, s.badges[0]);
});

test('R1 to R3: wrong types are TypeErrors, refused values RangeErrors, in their order', () => {
  assert.throws(() => kindsOf(null), TypeError);
  assert.throws(() => kindsOf([]), TypeError);
  refused(TypeError, (s) => { s.name = 5; }, 'name');
  refused(TypeError, (s) => { s.level = '3'; }, 'level');
  refused(TypeError, (s) => { s.level = Number.NaN; }, 'NaN is a wrong type');
  refused(TypeError, (s) => { s.testNetwork = 'no'; }, 'testNetwork');
  refused(TypeError, (s) => { s.badges[2].tier = '2'; }, 'a tier');
  refused(TypeError, (s) => { s.payout.grade = '98'; }, 'a grade');
  refused(TypeError, (s) => { delete s.rank; }, 'a missing rank');
  refused(TypeError, (s) => { s.fonts = null; }, 'fonts');
  refused(TypeError, (s) => { s.name = 'Ada'; s.fonts.body = 5; }, 'types before values');
  refused(RangeError, (s) => { s.name = 'Ada'; }, 'a name with a capital');
  refused(RangeError, (s) => { s.name = 'ab'; }, 'a name of two');
  refused(RangeError, (s) => { s.hansian = '003'; }, 'three digits');
  refused(RangeError, (s) => { s.level = 4; }, 'level 4');
  refused(RangeError, (s) => { s.status = 'mayor'; }, 'a status');
  refused(RangeError, (s) => { s.picture = 'https://app.joinhans.io/x.webp'; }, 'a picture by address');
  refused(RangeError, (s) => { s.picture = 'data:image/gif;base64,QUJD'; }, 'a gif');
  refused(RangeError, (s) => { s.picture = 'data:image/png;base64,QUJ'; }, 'a body that is not a multiple of 4');
  refused(RangeError, (s) => { s.levelIcon = 'data:image/png;base64,QUJD'; }, 'an icon that is not an svg');
  refused(RangeError, (s) => { s.badges[0].tier = 0; }, 'tier 0 on a badge with tiers');
  refused(RangeError, (s) => { s.badges.push({ ...s.badges[0] }); }, 'a badge twice');
  refused(RangeError, (s) => { s.badges[0].id = 'mayor'; }, 'an unknown badge');
  refused(RangeError, (s) => { s.payout.title = 'x <b>'; }, 'a title outside the set');
  refused(RangeError, (s) => { s.payout.title = ' Passport card'; }, 'a space at the start');
  refused(RangeError, (s) => { s.payout.title = 'Passport  card'; }, 'two spaces');
  refused(RangeError, (s) => { s.payout.title = 'Rank board 2.0'; }, 'a dot inside a word');
  refused(RangeError, (s) => { s.payout.grade = 89; }, 'grade 89');
  refused(RangeError, (s) => { s.payout.ubai = 1000001; }, 'too much UBAI');
  refused(RangeError, (s) => { s.rank.place = 0; }, 'place 0');
  refused(RangeError, (s) => { s.rank.board = 'hub'; }, 'a board');
  refused(RangeError, (s) => { s.fonts.display = 'data:font/woff;base64,QUJD'; }, 'a woff font');
  refused(RangeError, (s) => { s.name = 'Ada'; s.level = 9; }, 'the first broken value decides');
});

test('W3: the choice is checked after the share, in its order', () => {
  const s = shareOf('otto99');
  assert.throws(() => cardOf(s, null), TypeError);
  assert.throws(() => cardOf(s, { kind: 1 }), TypeError);
  assert.throws(() => cardOf(s, { kind: 'badge', badge: 7 }), TypeError);
  assert.throws(() => cardOf(s, { kind: 'poster' }), RangeError);
  assert.throws(() => cardOf(s, { kind: 'rank' }), RangeError, 'otto99 has no rank');
  assert.throws(() => cardOf(shareOf('ada'), { kind: 'badge', badge: 'pioneer' }), RangeError, 'not her badge');
  assert.equal(cardOf(s, { kind: 'passport', badge: 'nothing' }).kind, 'passport', 'badge is not read');
  const bad = shareOf('otto99');
  bad.level = 9;
  assert.throws(() => cardOf(bad, null), RangeError, 'the share is checked first');
});

test('W9: the address of X\'s post page', () => {
  const link = 'https://app.joinhans.io/@ada';
  assert.equal(postLink(card('ada-passport'), link), 'https://x.com/intent/post?text=My+passport+in+%40hanssociety'
    + '%3A+Hansian+%230003%2C+Level+3%2C+Founder.&url=https%3A%2F%2Fapp.joinhans.io%2F%40ada');
  assert.equal(postLink(card('kenji_m-rank'), 'https://app.joinhans.io/@kenji_m'), 'https://x.com/intent/post?text='
    + 'I%27m+%233+on+the+%40hanssociety+leaderboard.&url=https%3A%2F%2Fapp.joinhans.io%2F%40kenji_m');
  assert.throws(() => postLink(null, link), TypeError);
  assert.throws(() => postLink({ post: 5 }, link), TypeError);
  assert.throws(() => postLink(card('ada-rank'), 5), TypeError);
  assert.throws(() => postLink({ post: '' }, link), RangeError);
  assert.throws(() => postLink({ post: 'x'.repeat(241) }, link), RangeError);
  for (const bad of ['http://app.joinhans.io/@ada', 'https://evil.example/@ada', 'https://app.joinhans.io//x',
    'https://app.joinhans.io/@ada?x=1', 'https://app.joinhans.io.evil.example/@ada']) {
    assert.throws(() => postLink(card('ada-rank'), bad), RangeError, bad);
  }
});

test('W10: the file name', () => {
  assert.equal(fileName(card('ada-passport'), 'wide'), 'hans-ada-passport-wide.png');
  assert.equal(fileName(card('kenji_m-rank'), 'square'), 'hans-kenji_m-rank-square.png');
  assert.throws(() => fileName(null, 'wide'), TypeError);
  assert.throws(() => fileName(card('ada-rank'), 1), TypeError);
  assert.throws(() => fileName({ kind: 'poster', name: 'ada' }, 'wide'), RangeError);
  assert.throws(() => fileName({ kind: 'rank', name: '../ada' }, 'wide'), RangeError);
  assert.throws(() => fileName(card('ada-rank'), 'tall'), RangeError);
});
