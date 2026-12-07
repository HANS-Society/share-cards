import test from 'node:test';
import assert from 'node:assert/strict';
import * as square from '../../site/share/square.js';
import { safeSvg } from '../../site/share/safe.js';
import { fitSize, units } from '../../site/share/fit.js';
import { part, readSvg } from '../public/svg.mjs';
import { art, card } from '../public/cards.mjs';

// SC-3's own tests of SPEC.md sections 5 and 6, square: the centred sums and the cases the drawings do not show.
const { drawSquare } = square;
const ELLIPSIS = String.fromCodePoint(0x2026);
function changed(name, change) {
  const c = card(name);
  change(c);
  return c;
}
const draw = (name, change = () => {}) => drawSquare(changed(name, change));
const attrs = (svg, id) => part(svg, id)?.attrs;
const ids = (svg) => readSvg(svg).map((n) => n.attrs.id).filter(Boolean);
const badge = (id, tier, label) => ({ id, tier, label, picture: art(`badges/${id}`) });
const pipsOf = (svg, cy) => readSvg(svg).filter((n) => n.tag === 'circle' && !n.attrs.id && n.attrs.cy === cy)
  .map((n) => n.attrs.cx);

test('G2: the one export, and the square root', () => {
  assert.deepEqual(Object.keys(square), ['drawSquare']);
  assert.ok(draw('ada-rank').startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" '
    + 'viewBox="0 0 1080 1080"><defs>'));
});

test('G1: its order and its kinds', () => {
  assert.throws(() => drawSquare({ kind: 'poster', handle: 5 }), RangeError, 'the kind before the types');
  for (const [name, change] of [['ada-passport', (c) => { c.handle = '@Ada'; c.more = '0'; }],
    ['ada-passport', (c) => { c.badges[1] = null; }], ['ada-badge', (c) => { c.badge.tier = '1'; }],
    ['ada-payout', (c) => { c.title = 5; }], ['ada-rank', (c) => { c.place = Number.NaN; }]]) {
    assert.throws(() => draw(name, change), TypeError);
  }
  for (const [name, change] of [['ada-passport', (c) => { c.badges[0] = badge('builder', 0, 'Builder'); }],
    ['ada-passport', (c) => { c.badges.pop(); c.more = 2; }], ['ada-payout', (c) => { c.title = `${'A'.repeat(32)}`
      + ELLIPSIS; }], ['ada-payout', (c) => { c.ubai = '1000 UBAI'; }], ['ada-rank', (c) => { c.board = 'Factory '; }],
    ['ada-rank', (c) => { c.testNetwork = 'TEST'; }]]) {
    assert.throws(() => draw(name, change), RangeError);
  }
});

test('6.1: the frame of a square, and its test network line', () => {
  const svg = draw('ada-rank', (c) => { c.testNetwork = 'TEST NETWORK'; });
  const t = part(svg, 'sc-test');
  assert.deepEqual([t.attrs.x, t.attrs.y, t.attrs['font-size'], t.attrs['letter-spacing'], t.attrs['text-anchor']],
    ['1024', '77', '18', '2.8', 'end']);
  const society = attrs(svg, 'sc-society');
  assert.deepEqual([society.x, society.y, society['font-size'], society['letter-spacing']], ['120', '77', '20', '3.6']);
  assert.deepEqual([attrs(svg, 'sc-glow-a').cy, attrs(svg, 'sc-glow-b').cy, attrs(svg, 'sc-glow-b').r],
    ['-40', '560', '700']);
});

test('6.2: the chip row centred on 540 for each pair of widths', () => {
  for (const [residency, levelX, residencyX, width] of [['Visitor', 355, 551, 174], ['Temp Resident', 303, 499, 278],
    ['Permanent Resident', 268, 464, 348], ['Citizen', 352, 548, 180], ['Founder', 344, 540, 196]]) {
    const svg = draw('ada-passport', (c) => { c.residency = residency; });
    assert.equal(attrs(svg, 'sc-level-chip').x, String(levelX), residency);
    const r = attrs(svg, 'sc-residency-chip');
    assert.deepEqual([r.x, r.width], [String(residencyX), String(width)], residency);
    assert.deepEqual([attrs(svg, 'sc-residency-icon').x, attrs(svg, 'sc-residency-words').x],
      [String(residencyX + 18), String(residencyX + 66)], residency);
    assert.equal(attrs(svg, 'sc-residency-words')['text-anchor'], undefined, 'chip words start at x');
  }
});

test('6.2: the badge row centred for one, two and three badges, and the more chip', () => {
  const one = draw('ada-passport', (c) => { c.badges = [badge('guardian', 2, 'Guardian II')]; });
  assert.equal(attrs(one, 'sc-badge-1').x, '492');
  assert.deepEqual(pipsOf(one, '962'), ['532', '548']);
  const two = draw('ada-passport', (c) => { c.badges = c.badges.slice(0, 2); });
  assert.deepEqual([attrs(two, 'sc-badge-1').x, attrs(two, 'sc-badge-2').x], ['428', '556']);
  const three = draw('ada-passport');
  assert.deepEqual(['sc-badge-1', 'sc-badge-2', 'sc-badge-3'].map((id) => attrs(three, id).x), ['364', '492', '620']);
  const more = draw('ada-passport', (c) => { c.more = 4; });
  assert.equal(attrs(more, 'sc-badge-1').x, '308');
  assert.deepEqual(attrs(more, 'sc-more-chip'), { id: 'sc-more-chip', x: '692', y: '870', width: '80', height: '52',
    rx: '26', fill: 'url(#sc-chip)', stroke: '#CFE3FF', 'stroke-opacity': '0.28', 'stroke-width': '1.5' });
  const plus = part(more, 'sc-more');
  assert.deepEqual([plus.attrs.x, plus.attrs.y, plus.attrs['font-size'], plus.words], ['732', '905', '26', '+4']);
});

test('6.2: the quiet row centred, and the name and Hansian line in the middle', () => {
  const svg = draw('otto99-passport');
  const sockets = ['sc-socket-1', 'sc-socket-2', 'sc-socket-3'].map((id) => attrs(svg, id));
  assert.deepEqual(sockets.map((s) => [s.cx, s.cy, s.r]), [['412', '896', '42'], ['540', '896', '42'],
    ['668', '896', '42']]);
  const name = attrs(svg, 'sc-name');
  assert.deepEqual([name.x, name.y, name['font-size'], name['text-anchor']], ['540', '664',
    String(fitSize('@otto99', 888, 80)), 'middle']);
  const hansian = part(svg, 'sc-hansian');
  assert.deepEqual([hansian.attrs.y, hansian.attrs['font-size'], hansian.attrs['text-anchor'], hansian.words],
    ['716', '30', 'middle', 'Your story starts here']);
});

test('6.3: a badge of tier 0 and of tier 3', () => {
  assert.equal(part(draw('ada-badge', (c) => { c.badge = badge('pioneer', 0, 'Pioneer'); }), 'sc-pips'), undefined);
  assert.deepEqual(pipsOf(draw('ada-badge', (c) => { c.badge = badge('builder', 3, 'Builder III'); }), '700'),
    ['514', '540', '566']);
});

test('6.4, 6.5: the grade and the place in each digit count; the halo dims from 4', () => {
  for (const [grade, y, size] of [[90, '450', '140'], [100, '440', '112']]) {
    const svg = draw('ada-payout', (c) => { c.grade = grade; });
    const g = attrs(svg, 'sc-grade');
    assert.deepEqual([g.y, g['font-size'], attrs(svg, 'sc-arc')['stroke-dasharray']], [y, size, `${grade} 100`]);
  }
  for (const [place, y, size, opacity] of [[1, '450', '200', undefined], [3, '450', '200', undefined],
    [4, '450', '200', '0.7'], [10, '436', '160', '0.7'], [100, '423', '124', '0.7']]) {
    const svg = draw('ada-rank', (c) => { c.place = place; });
    const p = attrs(svg, 'sc-place');
    assert.deepEqual([p.y, p['font-size'], attrs(svg, 'sc-ring-halo').opacity], [y, size, opacity], String(place));
  }
});

test('6.6: the who row centred on 540 for short and long handles', () => {
  const wide = `@${'w'.repeat(20)}`;
  assert.notEqual(fitSize(wide, 600, 32), fitSize(wide, 500, 32), 'a handle that tells the box apart');
  for (const [name, handle, Y] of [['ada-badge', '@ada', 892], ['ada-payout', '@a_very_long_name_02', 876],
    ['ada-rank', '@zed', 876], ['ada-badge', wide, 892]]) {
    const svg = draw(name, (c) => { c.handle = handle; });
    const t = fitSize(handle, 600, 32);
    const L = Math.round(540 - (64 + 16 + (t * units(handle)) / 1000) / 2);
    assert.deepEqual([attrs(svg, 'sc-who-picture').x, attrs(svg, 'sc-who-picture').y], [String(L), String(Y)]);
    const w = attrs(svg, 'sc-who');
    assert.deepEqual([w.x, w.y, w['font-size']], [String(L + 80), String(Math.round(Y + 32 + t * 0.36)), String(t)]);
    const clip = readSvg(svg).find((n) => n.tag === 'circle' && n.depth === 3);
    assert.deepEqual([clip.attrs.cx, clip.attrs.cy], [String(L + 32), String(Y + 32)], 'the clip circle');
  }
});

test('G10, G12: escaped words; every variant safe, the same each time, the card untouched', () => {
  const svg = draw('ada-payout', (c) => { c.title = "R&D: Tom's (v2)!"; });
  assert.equal(part(svg, 'sc-title').words, 'R&amp;D: Tom&#39;s (v2)!');
  for (const c of [changed('ada-passport', (x) => { x.more = 9; x.testNetwork = 'TEST NETWORK'; }),
    changed('otto99-passport', (x) => { x.fonts = { display: null, body: null }; }),
    changed('ada-badge', (x) => { x.badge = badge('first-task', 0, 'First task'); }),
    changed('zed-rank', (x) => { x.place = 100; })]) {
    const before = structuredClone(c);
    const out = drawSquare(c);
    assert.equal(safeSvg(out), true, c.kind);
    assert.equal(drawSquare(c), out);
    assert.deepEqual(c, before);
    assert.doesNotMatch(out, />\s+</);
  }
  assert.ok(ids(draw('ada-rank')).indexOf('sc-board-2') < ids(draw('ada-rank')).indexOf('sc-who-ring'));
});

test('6.6, B5, E1: with the computer\'s own font the who row stays centred on 540', () => {
  // Helvetica, Arial and Liberation Sans set a handle at these bold widths (from Arial Bold), the computer's own
  // sans-serif on most machines; with the display font handed in, Unbounded's widths (fit.js) centre the row.
  const sans = { '@': 975, _: 556, a: 556, e: 556, g: 611, l: 278, m: 889, n: 611, o: 611, r: 389, v: 556, y: 556,
    0: 556, 2: 556 };
  const handle = '@a_very_long_name_020';
  const t = fitSize(handle, 600, 32);
  const own = [...handle].reduce((sum, c) => sum + sans[c], 0);
  assert.equal(own, 12203);
  const none = (c) => { c.fonts = { display: null, body: null }; c.handle = handle; };
  for (const name of ['ada-rank', 'ada-payout', 'ada-badge']) {
    const svg = draw(name, none);
    const L = Number(attrs(svg, 'sc-who-picture').x);
    assert.equal(L, Math.round(540 - (64 + 16 + (t * own) / 1000) / 2), name);
    assert.equal(Number(attrs(svg, 'sc-who').x), L + 80, name);
    assert.ok(Math.abs(L + (80 + (t * own) / 1000) / 2 - 540) <= 0.5, `${name}: the row's middle`);
  }
  // the finding's row: its ring starts at 250 (L 253) with Unbounded's widths, at 302 (L 305) with the computer's own
  assert.equal(Number(attrs(draw('ada-rank', none), 'sc-who-picture').x), 305);
  const kept = draw('ada-rank', (c) => { c.handle = handle; });
  assert.equal(Number(attrs(kept, 'sc-who-picture').x), Math.round(540 - (80 + (t * units(handle)) / 1000) / 2));
  assert.equal(Number(attrs(kept, 'sc-who-picture').x), 253, 'with the display font, as before');
  // with only the body font missing the display font still sets the handle, so Unbounded's widths hold
  const body = draw('ada-rank', (c) => { c.fonts.body = null; c.handle = handle; });
  assert.equal(Number(attrs(body, 'sc-who-picture').x), 253);
});
