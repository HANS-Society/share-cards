// The public tests both drawings share (SPEC.md sections 5 and 6), called by wide.test.mjs and square.test.mjs with
// their own function and size. No task changes this file.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readSvg, part, sameDrawing } from './svg.mjs';
import { CARDS, FONTS, card, fromReference } from './cards.mjs';
import { STARS_SQUARE, STARS_WIDE, MARK } from '../../site/share/art.js';
import { fitSize } from '../../site/share/fit.js';

const COLOURS = new Set(['#02050D', '#071027', '#0C1A3D', '#1F4FB8', '#3D7BFF', '#62A0FF', '#94C3FF', '#CFE3FF',
  '#EAF3FF', '#EEF4FF', '#7D90B6', '#5A6C92', '#DCEBFF', '#FFFFFF', 'none']);

/** Registers the tests of one size: `draw` is drawWide or drawSquare, `names` the cards with a drawing of that size. */
export function drawingTests(draw, size, names) {
  const [w, h] = size === 'wide' ? [1200, 630] : [1080, 1080];
  const stars = size === 'wide' ? STARS_WIDE : STARS_SQUARE;

  for (const name of names) {
    test(`section 6: ${name} matches reference/${name}-${size}.svg`, () => {
      sameDrawing(draw(card(name)), fromReference(`${name}-${size}`));
    });
  }

  test('G2: the root, then defs, then the parts; nothing between two tags', () => {
    const svg = draw(card('ada-passport'));
    assert.ok(svg.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `
      + `viewBox="0 0 ${w} ${h}"><defs>`), svg.slice(0, 120));
    assert.ok(svg.endsWith('</svg>'));
    assert.doesNotMatch(svg, />\s+</, 'nothing stands between two tags');
  });

  test('A1 to A3: the star field and the mark are HANS\'s strings, as they are, once', () => {
    const svg = draw(card('ada-rank'));
    assert.equal(svg.split(stars).length, 2, 'the star field of this size, once');
    assert.equal(svg.split(MARK).length, 2, 'the mark, once');
  });

  test('G3, G5: the style holds the fonts the card brings, and nothing when it brings none', () => {
    const both = draw(card('ada-badge'));
    assert.ok(both.includes(`<defs><style>@font-face{font-family:"Unbounded";font-weight:200 900;src:url(${
      FONTS.display})}@font-face{font-family:"Space Grotesk";font-weight:300 700;src:url(${FONTS.body})}</style>`));
    const one = card('ada-badge');
    one.fonts.display = null;
    assert.ok(draw(one).includes(`<defs><style>@font-face{font-family:"Space Grotesk";font-weight:300 700;src:url(${
      FONTS.body})}</style><radialGradient`));
    const none = card('ada-badge');
    none.fonts = { display: null, body: null };
    assert.ok(!draw(none).includes('<style'), 'no style without a font');
  });

  test('G6: every fill, stroke and stop colour is the kit\'s, none, or a paint of the picture', () => {
    for (const name of names) {
      for (const n of readSvg(draw(card(name)))) {
        for (const k of ['fill', 'stroke', 'stop-color']) {
          const v = n.attrs[k];
          if (v === undefined) continue;
          assert.ok(COLOURS.has(v) || /^url\(#sc-[a-z0-9-]+\)$/.test(v), `${name}: <${n.tag}> ${k}="${v}"`);
        }
      }
    }
  });

  test('G10, G11: a title is escaped, and fit to its box', () => {
    const c = card('ada-payout');
    c.title = 'R&D: Tom\'s tools';
    const svg = draw(c);
    assert.ok(svg.includes('>R&amp;D: Tom&#39;s tools</text>'), 'the title, escaped');
    const box = size === 'wide' ? [580, 60] : [888, 64];
    assert.equal(part(svg, 'sc-title').attrs['font-size'], String(fitSize(c.title, ...box)));
  });

  test('G12: the same card gives the same string, and the card is left as it was', () => {
    for (const name of names) {
      const c = card(name);
      const first = draw(c);
      assert.deepEqual(c, CARDS[name], `${name}: the card is left as it was`);
      assert.equal(draw(card(name)), first, `${name}: the same string`);
    }
  });

  test('G12: a picture is a safe one: no script, no outside address, pictures only as data: values', () => {
    for (const name of names) {
      const svg = draw(card(name));
      assert.doesNotMatch(svg, /<(?:script|foreignObject|a|iframe|use)\b/i, name);
      assert.doesNotMatch(svg, /\son[a-z]+=/i, `${name}: no event attribute`);
      for (const n of readSvg(svg)) {
        if (n.attrs.href !== undefined) assert.match(n.attrs.href, /^data:image\/(?:png|jpeg|webp|svg\+xml);base64,/);
        for (const [k, v] of Object.entries(n.attrs)) {
          if (k !== 'href' && k !== 'xmlns') assert.doesNotMatch(v, /\/\/|data:|javascript:/i, `${name}: ${k}="${v}"`);
        }
      }
    }
  });

  test('G1: a wrong type is a TypeError, a refused value a RangeError, in the order of G1', () => {
    const throws = (change, kind, Err, why) => {
      const c = card(kind);
      change(c);
      assert.throws(() => draw(c), Err, why);
    };
    assert.throws(() => draw(null), TypeError, 'not a record');
    assert.throws(() => draw([]), TypeError, 'an array');
    throws((c) => { c.kind = 'poster'; }, 'ada-rank', RangeError, 'an unknown kind');
    throws((c) => { c.kind = 7; }, 'ada-rank', TypeError, 'a kind that is not a string');
    throws((c) => { c.handle = '@Ada'; }, 'ada-rank', RangeError, 'a handle of another form');
    throws((c) => { c.picture = 'https://app.joinhans.io/a.png'; }, 'ada-rank', RangeError, 'a picture by address');
    throws((c) => { c.testNetwork = 'TEST'; }, 'ada-rank', RangeError, 'testNetwork is TEST NETWORK or null');
    throws((c) => { c.place = 101; }, 'ada-rank', RangeError, 'a place above 100');
    throws((c) => { c.place = '1'; }, 'ada-rank', TypeError, 'a place that is not a number');
    throws((c) => { c.place = 0; c.board = 5; }, 'ada-rank', TypeError, 'types before values');
    throws((c) => { c.title = '<b>'; }, 'ada-payout', RangeError, 'a title outside the set');
    throws((c) => { c.title = 'A'.repeat(33); }, 'ada-payout', RangeError, 'a title of 33 characters');
    throws((c) => { c.badges.push(c.badges[0]); }, 'ada-passport', RangeError, 'four badges');
    throws((c) => { c.badges[1].label = 'Top marks'; }, 'ada-passport', RangeError, 'a label without its tier');
    throws((c) => { c.more = 10; }, 'ada-passport', RangeError, 'more above 9');
    throws((c) => { c.badges.pop(); c.more = 1; }, 'ada-passport', RangeError, 'more 1 with two badges');
    throws((c) => { c.badge.tier = 4; }, 'ada-badge', RangeError, 'a tier above 3');
    throws((c) => { c.fonts.body = 'data:font/woff;base64,QUJD'; }, 'ada-badge', RangeError, 'a font of another form');
  });
}
