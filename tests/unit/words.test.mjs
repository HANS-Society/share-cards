import test from 'node:test';
import assert from 'node:assert/strict';
import * as words from '../../site/share/words.js';
import { FONTS, art, shareOf } from '../public/cards.mjs';

// SC-1's own tests of SPEC.md sections 2 and 3.
const { KINDS, kindsOf, cardOf, postLink, fileName } = words;
const ELLIPSIS = String.fromCodePoint(0x2026);
/** The longest data: value of `head` with a body of R5 and a whole length of at most `max`. */
const sized = (head, max) => head + 'A'.repeat(Math.floor((max - head.length) / 4) * 4);
/** The shortest one longer than `max`. */
const over = (head, max) => `${sized(head, max)}AAAA`;
/** ada's share, changed by `change`. */
function ada(change = () => {}) {
  const s = shareOf('ada');
  change(s);
  return s;
}
const refused = (kind, change, why) => assert.throws(() => kindsOf(ada(change)), kind, why);
const accepted = (change, why) => assert.doesNotThrow(() => kindsOf(ada(change)), why);

test('W1, W11: the five exports, KINDS frozen in its order', () => {
  assert.deepEqual(Object.keys(words).sort(), ['KINDS', 'cardOf', 'fileName', 'kindsOf', 'postLink']);
  assert.deepEqual(KINDS, ['passport', 'badge', 'payout', 'rank']);
  assert.ok(Object.isFrozen(KINDS));
});

test('W2: the kinds a member has, a new array each time', () => {
  assert.deepEqual(kindsOf(shareOf('ada')), ['passport', 'badge', 'payout', 'rank']);
  assert.deepEqual(kindsOf(shareOf('mira')), ['passport', 'badge']);
  assert.deepEqual(kindsOf(shareOf('otto99')), ['passport']);
  assert.deepEqual(kindsOf(ada((s) => { s.badges = []; s.payout = null; })), ['passport', 'rank']);
  assert.notEqual(kindsOf(shareOf('ada')), KINDS);
  kindsOf(shareOf('ada')).push('x');
  assert.equal(KINDS.length, 4);
});

test('R2, B7a: every type rule comes before any value rule', () => {
  for (const [change, why] of [
    [(s) => { s.name = 'Ada'; s.hansian = 3; }, 'hansian'], [(s) => { s.level = 9; s.residency = 1; }, 'residency'],
    [(s) => { s.status = 'mayor'; s.testNetwork = 1; }, 'testNetwork'],
    [(s) => { s.picture = 'x'; s.levelIcon = null; }, 'levelIcon'],
    [(s) => { s.levelIcon = 'x'; s.residencyIcon = 1; }, 'residencyIcon'],
    [(s) => { s.badges[0].id = 'mayor'; s.badges[2].picture = 1; }, 'a later badge\'s picture'],
    [(s) => { s.badges = 'none'; }, 'badges'], [(s) => { s.badges[1] = null; }, 'a badge that is not a record'],
    [(s) => { s.badges[1] = [1]; }, 'a badge that is an array'], [(s) => { delete s.badges[2].id; }, 'a missing id'],
    [(s) => { s.badges[0].tier = Infinity; }, 'an infinite tier'],
    [(s) => { s.name = 'x'; s.payout = 'none'; }, 'payout'], [(s) => { s.payout = []; }, 'a payout array'],
    [(s) => { s.payout.title = 5; }, 'title'], [(s) => { s.payout.role = null; }, 'role'],
    [(s) => { s.payout.ubai = '1'; }, 'ubai'], [(s) => { s.rank = 1; }, 'rank'],
    [(s) => { s.rank.board = 1; }, 'board'],
    [(s) => { s.rank.place = '1'; }, 'place'], [(s) => { s.fonts = []; }, 'fonts'],
    [(s) => { s.fonts.display = undefined; }, 'display'], [(s) => { delete s.fonts.body; }, 'a missing body'],
    [(s) => { delete s.hansian; }, 'a missing hansian'], [(s) => { s.level = 2n; }, 'a bigint level'],
  ]) refused(TypeError, change, why);
});

test('R3, R5: the values at their limits', () => {
  const PNG = 'data:image/png;base64,';
  const SVG = 'data:image/svg+xml;base64,';
  const WOFF = 'data:font/woff2;base64,';
  for (const [change, why] of [
    [(s) => { s.name = 'a_9'; }, 'three'], [(s) => { s.name = 'a'.repeat(20); }, 'twenty'],
    [(s) => { s.hansian = null; }, 'no hansian'], [(s) => { s.level = 0; }, 'level 0'],
    [(s) => { s.status = 'resident'; s.residency = 'temp'; }, 'resident'],
    [(s) => { s.picture = sized(PNG, 240000); }, 'a picture of 240,000'],
    [(s) => { s.picture = 'data:image/jpeg;base64,QUJDRA=='; }, 'jpeg, two ='],
    [(s) => { s.picture = 'data:image/webp;base64,QUJDRE0='; }, 'webp, one ='],
    [(s) => { s.picture = `${SVG}+/+/`; }, 'svg, + and /'],
    [(s) => { s.levelIcon = sized(SVG, 8000); }, 'an icon of 8,000'],
    [(s) => { s.badges[0].picture = sized(SVG, 12000); }, 'a badge of 12,000'],
    [(s) => { s.badges = ['first-task', 'first-bug', 'all-rounder', 'pioneer'].map((id) => ({ id, tier: 0,
      picture: art('x') })).concat(['top-marks', 'builder', 'bug-hunter', 'guardian', 'on-a-roll', 'factory-top-3',
      'society-top-3', 'hub-voice'].map((id) => ({ id, tier: 3, picture: art('x') }))); }, 'all twelve'],
    [(s) => { s.payout.title = 'A'.repeat(80); }, 'a title of 80'],
    [(s) => { s.payout.title = "R&D, (v2)! ok? a+b-c: d; e's."; }, 'every sign'],
    [(s) => { s.payout.title = 'One. Two'; }, 'a dot then a space'],
    [(s) => { s.payout.grade = 90; s.payout.ubai = 1; s.payout.role = 'checked'; }, 'the low ends'],
    [(s) => { s.payout.grade = 100; s.payout.ubai = 1000000; }, 'the high ends'],
    [(s) => { s.rank = { board: 'society', place: 100 }; }, 'place 100'],
    [(s) => { s.fonts = { display: null, body: sized(WOFF, 100000) }; }, 'a font of 100,000'],
  ]) accepted(change, why);
  for (const [change, why] of [
    [(s) => { s.name = 'a-b'; }, 'a dash'], [(s) => { s.name = 'a'.repeat(21); }, 'twenty-one'],
    [(s) => { s.hansian = '00003'; }, 'five digits'], [(s) => { s.level = 1.5; }, 'a fraction'],
    [(s) => { s.level = -1; }, 'below 0'], [(s) => { s.residency = 'resident'; }, 'a residency'],
    [(s) => { s.picture = over(PNG, 240000); }, 'a picture too long'],
    [(s) => { s.picture = `${PNG}Q===`; }, 'three ='], [(s) => { s.picture = `${PNG}====`; }, 'only ='],
    [(s) => { s.picture = `${PNG}QU=D`; }, 'an = inside'], [(s) => { s.picture = `${PNG}QUJDQ`; }, 'five'],
    [(s) => { s.picture = `${PNG}`; }, 'no body'], [(s) => { s.picture = `DATA:image/png;base64,QUJD`; }, 'DATA'],
    [(s) => { s.picture = `${PNG}QUJD\n`; }, 'a line break'],
    [(s) => { s.levelIcon = over(SVG, 8000); }, 'an icon too long'],
    [(s) => { s.residencyIcon = `${PNG}QUJD`; }, 'a png icon'],
    [(s) => { s.badges[0].picture = over(SVG, 12000); }, 'a badge picture too long'],
    [(s) => { s.badges[0].picture = `${PNG}QUJD`; }, 'a png badge'],
    [(s) => { s.badges = Array.from({ length: 13 }, () => ({ id: 'pioneer', tier: 0, picture: art('x') })); }, '13'],
    [(s) => { s.badges[0].tier = 4; }, 'tier 4'], [(s) => { s.badges[0].tier = 1.5; }, 'tier 1.5'],
    [(s) => { s.badges[0] = { id: 'pioneer', tier: 1, picture: art('x') }; }, 'a tier on a badge without tiers'],
    [(s) => { s.payout.title = ''; }, 'an empty title'], [(s) => { s.payout.title = 'A'.repeat(81); }, '81'],
    [(s) => { s.payout.title = 'Card '; }, 'a space at the end'], [(s) => { s.payout.title = 'A\tB'; }, 'a tab'],
    [(s) => { s.payout.title = `Caf${String.fromCodePoint(0xe9)}`; }, 'a letter outside A to Z'],
    [(s) => { s.payout.title = 'x.com'; }, 'an address'], [(s) => { s.payout.title = 'a/b'; }, 'a slash'],
    [(s) => { s.payout.title = 'a"b'; }, 'a quote'], [(s) => { s.payout.title = 'a..'; }, 'two dots'],
    [(s) => { s.payout.role = 'made'; }, 'a role'], [(s) => { s.payout.grade = 101; }, 'grade 101'],
    [(s) => { s.payout.grade = 95.5; }, 'a grade with a fraction'], [(s) => { s.payout.ubai = 0; }, 'no UBAI'],
    [(s) => { s.rank.place = 101; }, 'place 101'], [(s) => { s.fonts.body = over(WOFF, 100000); }, 'a font too long'],
    [(s) => { s.fonts.body = `${PNG}QUJD`; }, 'a picture as a font'],
  ]) refused(RangeError, change, why);
});

test('W5: a passport without a Hansian number, the residency words, the badges left out', () => {
  const words5 = [['visitor', 'visitor', 'Visitor'], ['temp', 'resident', 'Temp Resident'],
    ['permanent', 'visitor', 'Permanent Resident'], ['visitor', 'citizen', 'Citizen'], ['temp', 'founder', 'Founder']];
  for (const [residency, status, word] of words5) {
    const c = cardOf(ada((s) => { Object.assign(s, { residency, status }); }), { kind: 'passport' });
    assert.equal(c.residency, word, `${residency} ${status}`);
  }
  const otto = cardOf(shareOf('otto99'), { kind: 'passport' });
  assert.deepEqual([otto.hansian, otto.level, otto.alt, otto.post, otto.badges, otto.more, otto.testNetwork],
    ['Your story starts here', 'Level 0', 'Passport of @otto99: Level 0, Visitor',
      'My passport in @hanssociety: Level 0, Visitor.', [], 0, 'TEST NETWORK']);
  const five = ada((s) => {
    s.badges.push({ id: 'pioneer', tier: 0, picture: art('badges/pioneer') },
      { id: 'hub-voice', tier: 1, picture: art('badges/hub-voice') });
  });
  const c = cardOf(five, { kind: 'passport', badge: null });
  assert.deepEqual(c.badges.map((b) => b.label), ['Factory top 3 I', 'Top marks III', 'Builder II']);
  assert.equal(c.more, 2);
  assert.equal(c.handle, '@ada');
});

test('W6: the badge card, the first badge when none is named', () => {
  const kenji = shareOf('kenji_m');
  for (const badge of [undefined, null]) {
    const c = cardOf(kenji, badge === undefined ? { kind: 'badge' } : { kind: 'badge', badge });
    assert.deepEqual(c.badge, { id: 'bug-hunter', tier: 2, label: 'Bug hunter II', picture: art('badges/bug-hunter') });
    assert.equal(c.kicker, 'BADGE EARNED');
  }
  const first = cardOf(kenji, { kind: 'badge', badge: 'first-bug' });
  assert.deepEqual([first.badge.label, first.alt, first.post], ['First bug', '@kenji_m earned the First bug badge',
    'I earned the First bug badge in @hanssociety.']);
  assert.throws(() => cardOf(kenji, { kind: 'badge', badge: '' }), RangeError);
});

test('W7: the payout card, its commas and its cut', () => {
  const pay = (payout) => cardOf(ada((s) => { s.payout = payout; }), { kind: 'payout' });
  assert.equal(pay({ title: 'A', role: 'built', grade: 90, ubai: 999 }).ubai, '999 UBAI');
  assert.equal(pay({ title: 'A', role: 'built', grade: 90, ubai: 1000 }).ubai, '1,000 UBAI');
  assert.equal(pay({ title: 'A', role: 'built', grade: 90, ubai: 1000000 }).ubai, '1,000,000 UBAI');
  const c = pay({ title: 'Rank board', role: 'checked', grade: 99, ubai: 860 });
  assert.deepEqual([c.kicker, c.title, c.grade, c.alt, c.post], ['CHECKED IN THE FACTORY', 'Rank board', 99,
    '@ada checked Rank board: graded 99, 860 UBAI',
    'I checked Rank board in the @hanssociety Factory: graded 99, 860 UBAI earned.']);
  const long = 'Tiny text in the panel and more';
  assert.equal(long.length, 31);
  for (const [title, cut] of [
    ['A'.repeat(32), 'A'.repeat(32)], ['A'.repeat(33), `${'A'.repeat(31)}${ELLIPSIS}`],
    [`${long} words`, `${long}${ELLIPSIS}`], ['Tiny text in the panel and mor e', 'Tiny text in the panel and mor e'],
    ['Tiny text in the panel and mor e words', `Tiny text in the panel and mor${ELLIPSIS}`],
  ]) {
    const card = pay({ title, role: 'built', grade: 98, ubai: 1 });
    assert.equal(card.title, cut, title);
    assert.ok(card.alt.includes(title) && card.post.includes(title), 'the whole title in the words');
  }
});

test('W8: the rank card, its kickers and its boards', () => {
  const rank = (board, place) => cardOf(ada((s) => { s.rank = { board, place }; }), { kind: 'rank' });
  assert.deepEqual([1, 3, 4, 10, 11, 100].map((p) => rank('factory', p).kicker),
    ['TOP 3', 'TOP 3', 'TOP 10', 'TOP 10', 'TOP 100', 'TOP 100']);
  const f = rank('factory', 57);
  assert.deepEqual([f.place, f.board, f.alt, f.post], [57, 'Factory', '@ada is #57 on the Factory leaderboard',
    'I\'m #57 on the @hanssociety Factory leaderboard.']);
  const s = rank('society', 2);
  assert.deepEqual([s.board, s.alt, s.post], ['HANS Society', '@ada is #2 on the HANS Society leaderboard',
    'I\'m #2 on the @hanssociety leaderboard.']);
  for (const kind of KINDS) assert.ok(!cardOf(shareOf('ada'), { kind }).post.includes('@ada'), `${kind}: no mention`);
});

test('W3: the choice, in its order; another kind never reads the badge', () => {
  const s = shareOf('ada');
  for (const choice of [[], 'passport', { kind: null }, { kind: 'badge', badge: 1 }, { kind: 'poster', badge: 1 },
    { kind: 'rank', badge: {} }]) {
    assert.throws(() => cardOf(s, choice), TypeError, JSON.stringify(choice));
  }
  assert.throws(() => cardOf(shareOf('mira'), { kind: 'payout', badge: 'nope' }), RangeError);
  assert.throws(() => cardOf(s, { kind: 'Badge' }), RangeError);
  assert.equal(cardOf(s, { kind: 'rank', badge: 'nope' }).kind, 'rank');
  assert.throws(() => cardOf(ada((x) => { x.fonts.body = 1; }), null), TypeError, 'the share first');
});

test('W4, B7c: the share is left as it was; the card shares nothing with it', () => {
  const s = shareOf('ada');
  const copy = structuredClone(s);
  for (const kind of KINDS) {
    const c = cardOf(s, { kind });
    assert.notEqual(c.fonts, s.fonts);
    assert.deepEqual(c.fonts, FONTS);
    if (c.badges) c.badges.forEach((b, i) => assert.notEqual(b, s.badges[i]));
    if (c.badge) assert.ok(!s.badges.includes(c.badge));
    assert.deepEqual(Object.keys(c).slice(0, 8).sort(), ['alt', 'fonts', 'handle', 'kind', 'name', 'picture', 'post',
      'testNetwork']);
  }
  assert.deepEqual(s, copy);
});

test('W9: the post link at its limits', () => {
  const card = { post: 'x'.repeat(240) };
  const want = (post, link) => {
    const u = new URL('https://x.com/intent/post');
    u.searchParams.set('text', post);
    u.searchParams.set('url', link);
    return u.href;
  };
  for (const link of ['https://app.joinhans.io/', `https://app.joinhans.io/${'a'.repeat(100)}`,
    'https://app.joinhans.io/@a_b-c/d', 'https://app.joinhans.io/x/']) {
    assert.equal(postLink(card, link), want(card.post, link), link);
  }
  assert.equal(postLink({ post: `a & b #c ${ELLIPSIS}` }, 'https://app.joinhans.io/@ada'),
    want(`a & b #c ${ELLIPSIS}`, 'https://app.joinhans.io/@ada'));
  for (const link of [`https://app.joinhans.io/${'a'.repeat(101)}`, 'https://app.joinhans.io/A',
    'https://app.joinhans.io/x//y', 'https://app.joinhans.io/x#y', 'https://app.joinhans.io']) {
    assert.throws(() => postLink(card, link), RangeError, link);
  }
  assert.throws(() => postLink([], 'https://app.joinhans.io/'), TypeError);
  assert.throws(() => postLink({}, 5), TypeError, 'the post before the link');
  assert.throws(() => postLink({ post: '' }, 5), TypeError, 'types before values');
});

test('W10: the file name, its checks in order', () => {
  assert.equal(fileName({ kind: 'payout', name: 'a_very_long_name_020' }, 'square'),
    'hans-a_very_long_name_020-payout-square.png');
  for (const [card, size, kind] of [[{ kind: 1, name: 'ada' }, 'wide', TypeError],
    [{ kind: 'rank' }, 'wide', TypeError],
    [[], 'wide', TypeError], [{ kind: 'poster', name: 'ada' }, 5, TypeError], [{ kind: 'Rank', name: 'ada' }, 'wide',
      RangeError], [{ kind: 'rank', name: 'ad' }, 'wide', RangeError], [{ kind: 'rank', name: 'ada' }, 'Wide',
      RangeError]]) {
    assert.throws(() => fileName(card, size), kind, JSON.stringify([card, size]));
  }
});
