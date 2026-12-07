import test from 'node:test';
import assert from 'node:assert/strict';
import * as wide from '../../site/share/wide.js';
import { safeSvg } from '../../site/share/safe.js';
import { fitSize, units } from '../../site/share/fit.js';
import { part, readSvg } from '../public/svg.mjs';
import { art, card } from '../public/cards.mjs';

// SC-2's own tests of SPEC.md sections 5 and 6, wide: G1's checks and the cases the reference drawings do not show.
const { drawWide } = wide;
const ELLIPSIS = String.fromCodePoint(0x2026);
/** A card of `name`, changed by `change`. */
function changed(name, change) {
  const c = card(name);
  change(c);
  return c;
}
const refused = (name, change, kind, why) => assert.throws(() => drawWide(changed(name, change)), kind, why);
const accepted = (name, change, why) => assert.doesNotThrow(() => drawWide(changed(name, change)), why);
const attrs = (svg, id) => part(svg, id)?.attrs;
const ids = (svg) => readSvg(svg).map((n) => n.attrs.id).filter(Boolean);
const badge = (id, tier, label) => ({ id, tier, label, picture: art(`badges/${id}`) });

test('G2: the one export', () => {
  assert.deepEqual(Object.keys(wide), ['drawWide']);
});

test('G1: the kind, then every type, then every value', () => {
  assert.throws(() => drawWide({ kind: 'poster', handle: 5 }), RangeError, 'the kind before the types');
  assert.throws(() => drawWide({ kind: 5 }), TypeError);
  for (const [name, change, why] of [
    ['ada-passport', (c) => { c.handle = '@Ada'; c.badges[2].picture = 5; }, 'a later badge picture'],
    ['ada-passport', (c) => { c.badges[0].tier = 9; c.badges[1] = null; }, 'a badge that is not a record'],
    ['ada-passport', (c) => { c.badges = {}; }, 'badges'], ['ada-passport', (c) => { c.more = '0'; }, 'more'],
    ['ada-passport', (c) => { c.level = 3; }, 'level'], ['ada-passport', (c) => { delete c.residencyIcon; }, 'icon'],
    ['ada-passport', (c) => { c.badges[0].tier = Number.NaN; }, 'a NaN tier'],
    ['ada-badge', (c) => { c.badge = [1]; }, 'a badge array'], ['ada-badge', (c) => { c.badge.label = 1; }, 'label'],
    ['ada-badge', (c) => { delete c.kicker; }, 'kicker'], ['ada-payout', (c) => { c.grade = '98'; }, 'grade'],
    ['ada-payout', (c) => { c.ubai = 24500; }, 'ubai'], ['ada-rank', (c) => { c.board = null; }, 'board'],
    ['ada-rank', (c) => { c.fonts = null; }, 'fonts'], ['ada-rank', (c) => { c.fonts.body = undefined; }, 'body'],
    ['ada-rank', (c) => { c.testNetwork = false; }, 'testNetwork'], ['ada-rank', (c) => { c.picture = null; }, 'pic'],
  ]) refused(name, change, TypeError, why);
});

test('G1: the values of a passport', () => {
  for (const [change, why] of [
    [(c) => { c.hansian = 'Your story starts here'; }, 'no Hansian'], [(c) => { c.level = 'Level 0'; }, 'level 0'],
    [(c) => { c.residency = 'Permanent Resident'; }, 'permanent'], [(c) => { c.badges = []; }, 'no badges'],
    [(c) => { c.more = 9; }, 'more 9 with three'], [(c) => { c.badges = [badge('pioneer', 0, 'Pioneer')]; }, 'one'],
    [(c) => { c.badges[0] = badge('hub-voice', 3, 'Hub voice III'); }, 'a third tier'],
  ]) accepted('ada-passport', change, why);
  for (const [change, why] of [
    [(c) => { c.hansian = 'Hansian #003'; }, 'three digits'], [(c) => { c.hansian = 'Hansian 0003'; }, 'no #'],
    [(c) => { c.level = 'Level 4'; }, 'level 4'], [(c) => { c.residency = 'Resident'; }, 'a residency'],
    [(c) => { c.levelIcon = 'data:image/png;base64,QUJD'; }, 'a png icon'],
    [(c) => { c.badges[0] = badge('builder', 0, 'Builder'); }, 'tier 0 on a badge with tiers'],
    [(c) => { c.badges[0] = badge('pioneer', 1, 'Pioneer I'); }, 'a tier on a badge without'],
    [(c) => { c.badges[0] = badge('builder', 2, 'Builder III'); }, 'the wrong numeral'],
    [(c) => { c.badges[0] = badge('builder', 2, 'builder II'); }, 'a lower case name'],
    [(c) => { c.badges[0].picture = 'data:image/webp;base64,QUJD'; }, 'a webp badge'],
    [(c) => { c.more = 1.5; }, 'more 1.5'], [(c) => { c.more = -1; }, 'more below 0'],
    [(c) => { c.badges = []; c.more = 1; }, 'more with no badges'],
  ]) refused('ada-passport', change, RangeError, why);
});

test('G1: the values of a badge, a payout and a rank', () => {
  accepted('ada-badge', (c) => { c.badge = badge('first-bug', 0, 'First bug'); }, 'tier 0');
  refused('ada-badge', (c) => { c.kicker = 'BADGE'; }, RangeError, 'a kicker');
  refused('ada-badge', (c) => { c.badge.tier = 2; }, RangeError, 'a tier against its label');
  for (const [title, ok] of [['A'.repeat(32), true], ['A'.repeat(33), false], [`${'A'.repeat(31)}${ELLIPSIS}`, true],
    [`${'A'.repeat(32)}${ELLIPSIS}`, false], [ELLIPSIS, false], ['', false], ["R&D: Tom's (v2)!", true],
    ['a/b', false], ['a"b', false], [`a${ELLIPSIS}b`, false], [`a${ELLIPSIS}b${ELLIPSIS}`, false]]) {
    if (ok) accepted('ada-payout', (c) => { c.title = title; }, title);
    else refused('ada-payout', (c) => { c.title = title; }, RangeError, title);
  }
  for (const [ubai, ok] of [['1 UBAI', true], ['999 UBAI', true], ['1,000,000 UBAI', true], ['01 UBAI', false],
    ['1000 UBAI', false], ['1,00 UBAI', false], ['1,000,000,000 UBAI', false], ['24,500', false]]) {
    if (ok) accepted('ada-payout', (c) => { c.ubai = ubai; }, ubai);
    else refused('ada-payout', (c) => { c.ubai = ubai; }, RangeError, ubai);
  }
  accepted('ada-payout', (c) => { c.kicker = 'CHECKED IN THE FACTORY'; c.grade = 90; }, 'checked, 90');
  for (const change of [(c) => { c.grade = 89; }, (c) => { c.grade = 99.5; }, (c) => { c.kicker = 'BUILT'; }]) {
    refused('ada-payout', change, RangeError);
  }
  accepted('ada-rank', (c) => { c.kicker = 'TOP 100'; c.board = 'HANS Society'; c.place = 100; }, 'the society');
  for (const change of [(c) => { c.place = 0; }, (c) => { c.place = 2.5; }, (c) => { c.board = 'Society'; },
    (c) => { c.kicker = 'TOP 5'; }, (c) => { c.handle = '@ab'; }, (c) => { c.testNetwork = 'test network'; },
    (c) => { c.fonts.display = 'data:font/woff2;base64,QUJ'; }]) {
    refused('ada-rank', change, RangeError);
  }
});

test('6.2: one badge, a tier of 1, and the more chip', () => {
  const one = drawWide(changed('ada-passport', (c) => { c.badges = [badge('guardian', 1, 'Guardian I')]; }));
  assert.deepEqual(ids(one).filter((id) => /^sc-(badge|pips|more|socket)/.test(id)), ['sc-badges', 'sc-badge-1',
    'sc-pips-1']);
  assert.deepEqual(readSvg(one).filter((n) => n.tag === 'circle' && !n.attrs.id).map((n) => n.attrs.cx), ['564']);
  const two = drawWide(changed('ada-passport', (c) => { c.badges = [badge('guardian', 2, 'Guardian II')]; }));
  assert.deepEqual(readSvg(two).filter((n) => n.tag === 'circle' && !n.attrs.id).map((n) => n.attrs.cx),
    ['556.5', '571.5']);
  const more = drawWide(changed('ada-passport', (c) => { c.more = 4; }));
  assert.deepEqual(attrs(more, 'sc-more-chip'), { id: 'sc-more-chip', x: '898', y: '425', width: '76', height: '50',
    rx: '25', fill: 'url(#sc-chip)', stroke: '#CFE3FF', 'stroke-opacity': '0.28', 'stroke-width': '1.5' });
  const plus = part(more, 'sc-more');
  assert.deepEqual([plus.attrs.x, plus.attrs.y, plus.attrs['font-size'], plus.attrs['text-anchor'], plus.words],
    ['936', '458', '22', 'middle', '+4']);
  const order = ids(more);
  assert.ok(order.indexOf('sc-pips-3') < order.indexOf('sc-more-chip'));
});

test('6.2: every chip width, the residency chip 16 after the level chip', () => {
  for (const [residency, width] of [['Visitor', 150], ['Temp Resident', 238], ['Permanent Resident', 298],
    ['Citizen', 156], ['Founder', 170]]) {
    const svg = drawWide(changed('ada-passport', (c) => { c.residency = residency; }));
    const a = attrs(svg, 'sc-residency-chip');
    assert.deepEqual([a.x, a.width], ['686', String(width)], residency);
    assert.equal(attrs(svg, 'sc-residency-words').x, '744');
  }
});

test('6.3: a badge of tier 0 has no pips; a tier of 3 has three, centred', () => {
  const none = drawWide(changed('ada-badge', (c) => { c.badge = badge('pioneer', 0, 'Pioneer'); }));
  assert.equal(part(none, 'sc-pips'), undefined);
  assert.equal(part(none, 'sc-label').attrs['font-size'], String(fitSize('Pioneer', 560, 64)));
  const three = drawWide(changed('ada-badge', (c) => { c.badge = badge('builder', 3, 'Builder III'); }));
  const pips = readSvg(three).filter((n) => n.tag === 'circle' && n.depth === 2 && n.attrs.cy === '548');
  assert.deepEqual(pips.map((n) => n.attrs.cx), ['278', '300', '322']);
});

test('6.4: a grade of two digits and its arc', () => {
  const svg = drawWide(changed('ada-payout', (c) => { c.grade = 90; }));
  assert.equal(attrs(svg, 'sc-arc')['stroke-dasharray'], '90 100');
  const grade = part(svg, 'sc-grade');
  assert.deepEqual([grade.attrs.y, grade.attrs['font-size'], grade.words], ['378', '112', '90']);
});

test('6.5: the place in one, two and three digits; the halo dims from 4', () => {
  for (const [place, y, size, opacity] of [[1, '379', '160', undefined], [3, '379', '160', undefined],
    [4, '379', '160', '0.7'], [10, '367', '128', '0.7'], [100, '357', '100', '0.7']]) {
    const svg = drawWide(changed('ada-rank', (c) => { c.place = place; }));
    const p = part(svg, 'sc-place');
    assert.deepEqual([p.attrs.y, p.attrs['font-size'], p.words], [y, size, String(place)], String(place));
    assert.equal(attrs(svg, 'sc-ring-halo').opacity, opacity, String(place));
  }
  const society = drawWide(changed('ada-rank', (c) => { c.board = 'HANS Society'; }));
  assert.equal(part(society, 'sc-board').words, 'HANS Society');
  assert.equal(part(society, 'sc-board-2').words, 'leaderboard');
});

test('6.1, G5: the test network line, and the style of each pair of fonts', () => {
  const test1 = drawWide(changed('ada-rank', (c) => { c.testNetwork = 'TEST NETWORK'; }));
  const t = part(test1, 'sc-test');
  assert.deepEqual([t.attrs.x, t.attrs.y, t.attrs['font-size'], t.attrs['letter-spacing'], t.words],
    ['1152', '63', '16', '2.4', 'TEST NETWORK']);
  assert.ok(ids(test1).indexOf('sc-site') < ids(test1).indexOf('sc-test'));
  const display = drawWide(changed('ada-rank', (c) => { c.fonts.body = null; }));
  assert.match(display, /<style>@font-face\{font-family:"Unbounded";[^<]*\)\}<\/style>/);
  assert.ok(!display.includes('Space Grotesk";'));
});

test('6.6, G11: the who row fits a long handle', () => {
  const handle = '@a_very_long_name_02';
  const svg = drawWide(changed('ada-rank', (c) => { c.handle = handle; }));
  const t = fitSize(handle, 500, 30);
  const w = part(svg, 'sc-who');
  assert.deepEqual([w.attrs['font-size'], w.attrs.x, w.attrs.y], [String(t), '620', String(Math.round(418 + 32
    + t * 0.36))]);
  assert.ok(t * units(handle) <= 500 * 1000);
});

test('B5, E1, G11: with the computer\'s own font, each fitted line stays in its box', () => {
  // The widest a bold sans-serif sets these characters (Arial, Verdana, Segoe UI, Tahoma, Calibri, Trebuchet MS and
  // Inter, bold, rounded up); every other character is narrower there than fit.js's Unbounded widths.
  const wider = { 1: 711, _: 711, i: 342, j: 403, l: 342, I: 546, ' ': 342, '.': 368, ',': 368, ':': 403, ';': 403,
    "'": 339, '(': 544, ')': 544, '!': 403, '+': 868, '-': 480, [ELLIPSIS]: 1049 };
  const width = (words) => [...words].reduce((sum, c) => sum + Math.max(units(c), wider[c] ?? 0), 0);
  const size = (words, box, max) => Math.min(fitSize(words, box, max), Math.floor((box * 1000) / width(words)));
  const none = (c) => { c.fonts = { display: null, body: null }; };
  const sizeOf = (svg, id) => Number(attrs(svg, id)['font-size']);
  const long = `@${'_'.repeat(16)}`;
  for (const handle of [long, `@${'_'.repeat(20)}`, '@ill1jl1_ji1lj_1il1j', '@ada', '@otto99']) {
    const passport = drawWide(changed('ada-passport', (c) => { none(c); c.handle = handle; }));
    assert.equal(sizeOf(passport, 'sc-name'), size(handle, 606, 72), handle);
    assert.ok(sizeOf(passport, 'sc-name') * width(handle) <= 606 * 1000, handle);
    const rank = drawWide(changed('ada-rank', (c) => { none(c); c.handle = handle; }));
    assert.equal(sizeOf(rank, 'sc-who'), size(handle, 500, 30), handle);
  }
  assert.equal(sizeOf(drawWide(changed('ada-passport', (c) => { none(c); c.handle = long; })), 'sc-name'), 48);
  assert.equal(fitSize(long, 606, 72), 69, 'Unbounded\'s own fit of the same handle');
  for (const title of ["Ill-fit: (j.1), lil' i! +1;", `${'l'.repeat(31)}${ELLIPSIS}`, 'Payout table']) {
    const svg = drawWide(changed('ada-payout', (c) => { none(c); c.title = title; }));
    assert.equal(sizeOf(svg, 'sc-title'), size(title, 580, 60), title);
  }
  for (const [label, tier] of [['All-rounder', 0], ['Hub voice III', 3], ['First task', 0]]) {
    const id = label === 'Hub voice III' ? 'hub-voice' : label === 'All-rounder' ? 'all-rounder' : 'first-task';
    const svg = drawWide(changed('ada-badge', (c) => { none(c); c.badge = badge(id, tier, label); }));
    assert.equal(sizeOf(svg, 'sc-label'), size(label, 560, 64), label);
  }
  // With the display font handed in, every size is fitSize's, as G11 has it.
  const kept = drawWide(changed('ada-passport', (c) => { c.fonts.body = null; c.handle = long; }));
  assert.equal(sizeOf(kept, 'sc-name'), 69);
});

test('G10: words escaped in the title and the label', () => {
  const svg = drawWide(changed('ada-payout', (c) => { c.title = "R&D: Tom's (v2)!"; }));
  assert.equal(part(svg, 'sc-title').words, 'R&amp;D: Tom&#39;s (v2)!');
  assert.equal(part(svg, 'sc-title').attrs['font-size'], String(fitSize("R&D: Tom's (v2)!", 580, 60)));
});

test('G12: every variant is safe, the same each time, and the card is left as it was', () => {
  const cards = [
    changed('ada-passport', (c) => { c.more = 7; c.testNetwork = 'TEST NETWORK'; }),
    changed('otto99-passport', (c) => { c.fonts = { display: null, body: null }; }),
    changed('ada-badge', (c) => { c.badge = badge('first-task', 0, 'First task'); }),
    changed('ada-payout', (c) => { c.title = "R&D: Tom's (v2)!"; }), changed('zed-rank', (c) => { c.place = 100; }),
  ];
  for (const c of cards) {
    const before = structuredClone(c);
    const svg = drawWide(c);
    assert.equal(safeSvg(svg), true, c.kind);
    assert.equal(drawWide(c), svg);
    assert.deepEqual(c, before);
  }
});
