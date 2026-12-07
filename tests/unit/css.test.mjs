import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// SC-4's own tests: the D and M rules of SPEC.md section 8 that the file states in words a test can read.
const CSS = readFileSync(new URL('../../site/share/panel.css', import.meta.url), 'utf8');
const PHONE = '(max-width:44.9375em)';
const REDUCED = '@media(prefers-reduced-motion:reduce)';

/** The rules: { selectors, decls: Map, within: [at-rule preludes, spaces taken out] }, comments taken out. */
function read(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, ' ');
  const rules = [];
  const frames = new Map();
  const walk = (body, within, frame) => {
    let i = 0;
    while (i < body.length) {
      const open = body.indexOf('{', i);
      if (open < 0) return;
      const prelude = body.slice(i, open).trim();
      let depth = 0;
      let end = open;
      for (; end < body.length; end += 1) {
        if (body[end] === '{') depth += 1;
        else if (body[end] === '}' && (depth -= 1) === 0) break;
      }
      const inner = body.slice(open + 1, end);
      if (prelude.startsWith('@keyframes')) {
        const name = prelude.slice(10).trim();
        frames.set(name, []);
        walk(inner, within, name);
      } else if (prelude.startsWith('@')) walk(inner, [...within, prelude.replace(/\s+/g, '')], null);
      else {
        const decls = new Map(inner.split(';').map((d) => d.trim()).filter(Boolean)
          .map((d) => [d.slice(0, d.indexOf(':')).trim(), d.slice(d.indexOf(':') + 1).trim().replace(/\s+/g, ' ')]));
        const selectors = prelude.split(',').map((x) => x.trim().replace(/\s+/g, ' '));
        if (frame) frames.get(frame).push({ at: prelude, decls });
        else rules.push({ selectors, decls, within });
      }
      i = end + 1;
    }
  };
  walk(text, [], null);
  return { rules, frames };
}
const sheet = read(CSS);
/** The last value `prop` gets for `selector`, in rules whose at-rules all pass `where`. */
function get(selector, prop, where = (within) => within.length === 0) {
  const found = sheet.rules.filter((r) => r.selectors.includes(selector) && where(r.within) && r.decls.has(prop));
  return found.at(-1)?.decls.get(prop);
}
const phone = (within) => within.length === 1 && within[0] === `@media${PHONE}`;
/** An animation value as { name, ms, delay, rest }: times in milliseconds. */
function motion(value) {
  const words = value.replace(/var\([^)]*\)/g, (v) => v.replace(/\s/g, '')).split(' ');
  const times = words.filter((w) => /^(?:\d*\.)?\d+m?s$/.test(w))
    .map((w) => (w.endsWith('ms') ? Number.parseFloat(w) : Number.parseFloat(w) * 1000));
  const rest = words.filter((w) => !/^(?:\d*\.)?\d+m?s$/.test(w));
  return { name: rest[0], ms: times[0], delay: times[1] ?? 0, rest: rest.slice(1) };
}
/** The frames of the @keyframes an animation names, as { at: decls }. */
const KEY = { from: '0%', to: '100%' };
const framesOf = (value) => Object.fromEntries(sheet.frames.get(motion(value).name)
  .flatMap((f) => f.at.split(',').map((at) => [KEY[at.trim()] ?? at.trim(), Object.fromEntries(f.decls)])));
/** The items of an animation value, each as motion() reads it. */
const items = (value) => (value ?? '').split(/,(?![^(]*\))/).map((v) => motion(v.trim()));
const has = (value, parts) => parts.every((part) => (value ?? '').includes(part));

/** A padding or margin shorthand as its four sides. */
function box(value) {
  const [a, b = a, c = a, d = b] = (value ?? '').split(' ');
  return [a, b, c, d].join(' ');
}

const reduced = (within) => within.length === 1 && within[0] === REDUCED;
const hover = (within) => within.length === 1 && within[0] === '@media(hover:hover)';
const narrow = (within) => within.length === 1 && within[0] === '@media(max-width:24.9375em)';
/** An em length as pixels at `base`, to a tenth of a pixel. */
const px = (value, base) => Math.round(Number.parseFloat(value) * base * 10) / 10;
const near = (value, base, want, what) => assert.ok(Math.abs(px(value, base) - want) <= 0.1,
  `${what}: ${value} at ${base}px is ${px(value, base)}, not ${want}`);
const ms = (value) => motion(value).ms;
const PILL = 13;

test('D1, D2: the backdrop and the sheet', () => {
  assert.equal(get('.scp-backdrop', 'background'), 'rgba(2, 5, 13, .62)');
  assert.equal(get('.scp-backdrop', 'backdrop-filter'), 'blur(.75em) saturate(1.2)');
  assert.equal(get('.scp-sheet', 'background'),
    'var(--hv-glass-hi), linear-gradient(155deg, var(--hv-navy2), var(--hv-navy))');
  assert.equal(get('.scp-sheet', 'box-shadow'), 'inset 0 0 0 1px var(--hv-line-2), inset 0 1px 0 rgba(235, 244, 255, '
    + '.45), 0 2em 4em -1em rgba(0, 0, 0, .7), 0 .5em 2.5em -.75em rgba(98, 160, 255, .3)');
  assert.equal(get('.scp-sheet', 'border-radius'), '1.75em');
  assert.equal(box(get('.scp-sheet', 'padding')), '1em 1.25em 1.25em 1.25em');
  assert.equal(get('.scp', 'padding'), '1em', '1em of room around the sheet');
  assert.equal(get('.scp', 'place-items'), 'center');
});

test('D3, D4: four rows, the X a disc in its corner', () => {
  assert.equal(get('.scp-sheet', 'gap'), '1em .75em');
  assert.equal(get('.scp-sheet', 'grid-template-areas').split('" "').length, 4, 'four rows');
  assert.equal(get('.scp-x', 'width'), '2.75em');
  assert.equal(get('.scp-x', 'height'), '2.75em');
  assert.equal(get('.scp-x', 'margin-right'), '-.5em');
  assert.equal(get('.scp-x', 'color'), 'var(--hv-ice2)');
  assert.deepEqual([get('.scp-x::before', 'width'), get('.scp-x::before', 'background'),
    get('.scp-x::before', 'box-shadow')], ['2em', 'var(--hv-navy2)', 'inset 0 0 0 1px var(--hv-line-2)']);
  assert.equal(get('.scp-x svg', 'width'), '1.125em');
});

test('D5: the frame, a square picture at most 24em (20em on a phone), never stretched', () => {
  assert.equal(get('.scp-pic', 'background'), 'var(--hv-bg)');
  assert.equal(get('.scp-pic', 'border-radius'), '.875em');
  assert.equal(get('.scp-pic', 'box-shadow'), '0 0 0 1px var(--hv-line-2), 0 1.5em 3em -1em rgba(0, 0, 0, .7)');
  assert.equal(get('.scp-pic', 'overflow'), 'hidden');
  assert.equal(get('.scp[data-size="square"] .scp-pic', 'max-width'), '24em');
  assert.equal(get('.scp[data-size="square"] .scp-pic', 'max-width', phone), '20em');
  assert.deepEqual([get('.scp-img', 'width'), get('.scp-img', 'height')], ['100%', 'auto']);
});

test('D6: the pills, their room and words, the lens one button wide', () => {
  for (const sel of ['.scp-kinds', '.scp-sizes']) {
    assert.equal(get(sel, 'background') ?? get('.scp-kinds', 'background'), 'rgba(10, 22, 52, .6)');
  }
  assert.equal(get('.scp-kinds', 'box-shadow'), 'inset 0 0 0 1px var(--hv-line)');
  assert.equal(get('.scp-kinds', 'padding'), '.25em');
  assert.equal(get('.scp-kinds', 'justify-self'), 'start', 'it hugs its buttons');
  assert.equal(get('.scp-kinds', 'justify-self', narrow), 'stretch', 'under 400 it fills its row');
  assert.equal(get('.scp-kinds', 'grid-auto-columns'), 'minmax(0, 1fr)', 'equal widths');
  const font = get('.scp-kind', 'font');
  assert.ok(font.startsWith('600 .8125em'), font);
  assert.ok(px(get('.scp-kind', 'min-height'), PILL) >= 44);
  near(box(get('.scp-kind', 'padding')).split(' ')[1], PILL, 16, 'room at the sides');
  near(box(get('.scp-kind', 'padding', phone)).split(' ')[1], PILL, 12, 'on a phone');
  near(box(get('.scp-kind', 'padding', narrow)).split(' ')[1], PILL, 4, 'under 400');
  assert.equal(get('.scp-kind', 'color'), 'var(--hv-muted)');
  assert.equal(get('.scp-kind[aria-pressed="true"]', 'color'), 'var(--hv-paper)');
  assert.equal(get('.scp-kind:hover', 'color', hover), 'var(--hv-paper)');
  near(get('.scp-kind:hover', 'transform', hover).replace(/translateY\(|\)/g, ''), PILL, -1, 'the lift');
  assert.equal(get('.scp-kinds::before', 'width'), 'calc((100% - .5em) / var(--scp-n, 1))');
  assert.deepEqual([get('.scp-kinds::before', 'left'), get('.scp-kinds::before', 'top')], ['.25em', '.25em']);
  assert.equal(get('.scp-kinds::before', 'background'), 'radial-gradient(120% 140% at 50% 0%, rgba(220, 236, 255, '
    + '.34), rgba(98, 160, 255, .14) 55%, rgba(98, 160, 255, .04))');
  assert.equal(get('.scp-kinds::before', 'box-shadow'), 'inset 0 1px 0 rgba(255, 255, 255, .55), inset 0 -1px 0 '
    + 'rgba(140, 190, 255, .25), 0 .375em 1.375em -.375em rgba(98, 160, 255, .6)');
  assert.equal(get('.scp-sizes', '--scp-n'), '2', 'two sizes share the capsule');
});

test('D7: the message line keeps its height', () => {
  assert.equal(get('.scp-said', 'color'), 'var(--hv-sky)');
  assert.equal(get('.scp-said', 'text-align'), 'right');
  near(get('.scp-said', 'min-height'), PILL, 20, 'its height');
  assert.ok(get('.scp-said', 'font').startsWith('600 .8125em'));
});

test('D7: the message line keeps its sky blue against a page\'s own paragraph rule', () => {
  // [ids, classes and attributes, elements] of a plain selector, enough for the selectors compared here.
  const weight = (selector) => [0, (selector.match(/[.[]/g) ?? []).length,
    selector.split(/[\s>+~]+/).filter((part) => /^[a-z]/i.test(part)).length];
  const outranks = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
  const page = readFileSync(new URL('../../site/kit/page.css', import.meta.url), 'utf8');
  assert.match(page, /\.sample p \{ color: var\(--hv-muted\); \}/, 'the sample page colours its paragraphs');
  assert.deepEqual(weight('.sample p'), [0, 1, 1]);
  const own = sheet.rules.filter((r) => r.within.length === 0 && r.decls.get('color') === 'var(--hv-sky)')
    .flatMap((r) => r.selectors).filter((s) => s.endsWith('.scp-said'));
  assert.ok(own.some((s) => outranks(weight(s), weight('.sample p')) > 0), own.join(', '));
  assert.ok(!sheet.rules.some((r) => r.selectors.some((s) => s.includes('scp-said')) && r.decls.has('color')
    && r.decls.get('color') !== 'var(--hv-sky)'), 'no other colour for the line');
});

test('D8, D9: the actions, the primary and the quiet ones, busy and disabled', () => {
  assert.equal(get('.scp-acts', 'grid-template-columns'), 'repeat(3, minmax(0, 1fr))');
  assert.equal(get('.scp-acts', 'gap'), '.625em');
  assert.equal(get('.scp-act', 'min-height'), '3em');
  assert.equal(get('.scp-act', 'gap'), '.5em');
  assert.equal(get('.scp-act', 'white-space'), 'nowrap');
  assert.equal(get('.scp-act svg', 'width'), '1.125em');
  assert.equal(get('.scp-act span', 'font-size'), '.875em');
  assert.equal(get('.scp-act', 'font-weight'), '600');
  assert.equal(get('.scp-copy', 'background'), 'var(--hv-glass-hi), rgba(10, 24, 58, .78)');
  assert.equal(get('.scp-copy', 'box-shadow'), 'inset 0 1px 0 rgba(235, 244, 255, .24), inset 0 0 1.5em '
    + 'rgba(120, 170, 255, .07), inset 0 0 0 1px var(--hv-line)');
  assert.equal(get('.scp-post', 'background'), 'linear-gradient(180deg, rgba(246, 250, 255, 1), rgba(207, 227, 255, 1) '
    + '48%, rgba(156, 196, 255, 1))');
  assert.equal(get('.scp-post', 'color'), 'rgba(6, 18, 46, 1)');
  assert.equal(get('.scp-post', 'box-shadow'), 'inset 0 1px 0 rgba(255, 255, 255, 1), inset 0 -.125em .5em '
    + 'rgba(40, 90, 200, .35), 0 .75em 2.125em -.75em rgba(98, 160, 255, .85), 0 0 0 1px rgba(200, 225, 255, .55)');
  assert.deepEqual([get('.scp-down[aria-busy="true"]', 'opacity'), get('.scp-down[aria-busy="true"]', 'cursor')],
    ['.75', 'progress']);
  assert.deepEqual([get('.scp-down[disabled]', 'opacity'), get('.scp-down[disabled]', 'cursor')], ['.5',
    'not-allowed']);
});

test('D10: the focus ring', () => {
  for (const [sel, base] of [['.scp-x:focus-visible', 16], ['.scp-act:focus-visible', 16],
    ['.scp-kind:focus-visible', PILL], ['.scp-size:focus-visible', PILL]]) {
    const [w, style, colour] = get(sel, 'outline').split(' ');
    near(w, base, 2, sel);
    assert.deepEqual([style, colour], ['solid', 'var(--hv-sky)'], sel);
    near(get(sel, 'outline-offset'), base, 2, sel);
  }
});

test('D11: the phone and the narrow phone', () => {
  assert.equal(get('.scp-sheet', 'border-radius', phone), '1.5em 1.5em 0 0');
  assert.equal(get('.scp-sheet', 'padding-bottom', phone), 'max(1.5em, env(safe-area-inset-bottom))');
  assert.equal(get('.scp-sheet', 'max-width', phone), 'none');
  assert.equal(get('.scp-acts', 'grid-template-columns', phone), 'repeat(2, minmax(0, 1fr))');
  assert.equal(get('.scp-post', 'grid-column', phone), '1 / -1');
  assert.equal(get('.scp-x', 'margin', narrow), '-.5em -.5em -.5em 0');
  assert.equal(get('.scp-sheet', 'grid-template-areas', narrow).split('" "').length, 5, 'the X on a row of its own');
});

test('M1, M2: the open and the close, the close over before 200 ms', () => {
  const rise = get('.scp[data-state="open"] .scp-sheet', 'animation');
  assert.ok(ms(rise) <= 420 && ms(rise) >= 210 && has(rise, ['var(--hv-spring)']));
  assert.deepEqual(framesOf(rise)['0%'], { opacity: '0', transform: 'translateY(1.5em) scale(.96)' });
  const fade = get('.scp[data-state="open"] .scp-backdrop', 'animation');
  assert.ok(ms(fade) <= 240 && ms(fade) >= 120);
  for (const where of [undefined, phone]) {
    for (const sel of ['.scp[data-state="closing"] .scp-sheet', '.scp[data-state="closing"] .scp-backdrop']) {
      const close = get(sel, 'animation', where ?? ((w) => w.length === 0));
      if (close === undefined) continue;
      assert.ok(ms(close) + motion(close).delay < 200 && has(close, ['forwards']), `${sel}: ${close}`);
    }
  }
  const sink = get('.scp[data-state="closing"] .scp-sheet', 'animation');
  assert.deepEqual(framesOf(sink)['100%'], { opacity: '0', transform: 'translateY(1em) scale(.97)' });
  const up = get('.scp[data-state="open"] .scp-sheet', 'animation', phone);
  assert.ok(ms(up) <= 380 && has(up, ['var(--hv-ease)']));
  assert.deepEqual(framesOf(up)['0%'], { transform: 'translateY(100%)' });
});

test('M3, M4: the turn on the picture and the sweep, a and b alike', () => {
  assert.equal(get('.scp-pic', 'perspective'), '60em');
  assert.equal(get('.scp-stage', 'perspective'), '60em');
  for (const t of ['a', 'b']) {
    const turn = get(`.scp-pic[data-turn="${t}"] .scp-img`, 'animation');
    assert.ok(ms(turn) <= 560 && ms(turn) >= 280 && has(turn, ['var(--hv-spring)']));
    const from = framesOf(turn)['0%'];
    assert.equal(from.opacity, '.6');
    assert.ok(has(from.transform, ['rotateY(-24deg)', 'translateX(-3%)', 'scale(.94)']), from.transform);
    const sweep = get(`.scp-pic[data-turn="${t}"]::before`, 'animation');
    assert.deepEqual([ms(sweep), motion(sweep).delay], [900, 180]);
    assert.deepEqual(framesOf(sweep), { '0%': { transform: 'translateX(-130%)' },
      '100%': { transform: 'translateX(130%)' } });
  }
  assert.notEqual(motion(get('.scp-pic[data-turn="a"] .scp-img', 'animation')).name,
    motion(get('.scp-pic[data-turn="b"] .scp-img', 'animation')).name);
  assert.equal(get('.scp-pic::before', 'background'),
    'linear-gradient(105deg, transparent 35%, rgba(234, 243, 255, .3) 50%, transparent 65%)');
});

test('M5, M6, M7: the lens, the lean, the glare and the actions', () => {
  assert.equal(get('.scp-kinds::before', 'transform'), 'translateX(calc(var(--scp-k, 0) * 100%))');
  assert.ok(has(get('.scp-kinds::before', 'transition'), ['transform 380ms', 'var(--hv-spring)']));
  assert.equal(get('.scp-kind:active', 'transform'), 'scale(.96)');
  assert.equal(get('.scp-pic', 'transform'),
    'rotateX(calc(var(--scp-ty, 0) * -6deg)) rotateY(calc(var(--scp-tx, 0) * 8deg))');
  assert.ok(has(get('.scp-pic', 'transition'), ['transform 260ms', 'var(--hv-ease)']));
  assert.equal(get('.scp-pic::after', 'inset'), '-30%');
  assert.equal(get('.scp-pic::after', 'background'), 'radial-gradient(circle, rgba(234, 243, 255, .16), '
    + 'transparent 45%)');
  assert.equal(get('.scp-pic::after', 'transform'), 'translate(calc(var(--scp-tx, 0) * 18%), calc(var(--scp-ty, 0) '
    + '* 18%))');
  assert.equal(get('.scp-pic::after', 'opacity'), '0', 'only under the pointer');
  assert.equal(get('.scp-stage:hover .scp-pic::after', 'opacity', hover), '1');
  assert.equal(get('.scp-act:hover', 'transform', hover), 'translateY(-.0625em)');
  assert.equal(get('.scp-act:hover', 'filter', hover), 'brightness(1.12)');
  assert.equal(get('.scp-act:active', 'transform'), 'scale(.97)');
  assert.equal(get('.scp-x:hover', 'transform', hover), 'rotate(90deg)');
  assert.ok(has(get('.scp-act', 'transition'), ['160ms', 'var(--hv-spring)']));
  assert.equal(get('.scp-act:hover', 'transform'), undefined, 'no lift outside (hover: hover)');
});

test('M9: with reduced motion nothing leans, lifts, shrinks or turns', () => {
  assert.equal(get('.scp-pic', 'transform', reduced), 'none');
  assert.equal(get('.scp-pic::after', 'display', reduced), 'none');
  for (const sel of ['.scp-kind:hover', '.scp-act:hover', '.scp-act:active', '.scp-kind:active', '.scp-x:hover']) {
    assert.equal(get(sel, 'transform', reduced), 'none', sel);
  }
  for (const sel of ['.scp-kinds::before', '.scp-pic::after', '.scp-pic[data-turn="a"]::before']) {
    assert.equal(get(sel, 'transition', reduced) ?? get(sel, 'animation', reduced), 'none', sel);
  }
});

test('D2, D4, D7, D8: the sheet keeps its width, the X its size, the message its own column', () => {
  assert.equal(get('.scp *', 'box-sizing'), 'border-box', 'padding inside the width');
  assert.equal(get('.scp-x', 'font-size'), '1em', 'a button takes the panel\'s 16px, not its own');
  assert.equal(get('.scp-act', 'font-size'), '1em');
  assert.equal(get('.scp-x', 'border-radius'), '50%', 'a round focus ring');
  assert.equal(get('.scp-sheet', 'grid-template-columns'), 'auto minmax(0, 1fr) 2.25em',
    'the X column fixed, so a message never moves the kind pills');
  assert.equal(get('.scp-img', 'aspect-ratio'), '1200 / 630');
  assert.equal(get('.scp[data-size="square"] .scp-img', 'aspect-ratio'), '1');
});

test('D8, D11, D12: on a narrow phone Download PNG fits its half of the panel, the sample\'s 288px one too', () => {
  // Download PNG at .875em (14px), Space Grotesk 600: 97.41px (measured from the kit's font file); then its 1.125em
  // icon and .5em between them. The panel is 16px to the em.
  const EM = 16;
  const content = 1.125 * EM + 0.5 * EM + 97.41;
  const narrow = (within) => within.length === 1 && within[0] === '@media(max-width:24.9375em)';
  const em = (value) => Number.parseFloat(value) * EM;
  const sides = em(get('.scp-sheet', 'padding-left', narrow));
  assert.equal(sides, em(get('.scp-sheet', 'padding-right', narrow)));
  const pad = get('.scp-act', 'padding', narrow) === '0' ? 0 : em(get('.scp-act', 'padding', narrow).split(' ')[1]);
  const gap = em(get('.scp-acts', 'gap'));
  assert.equal(get('.scp-acts', 'grid-template-columns', phone), 'repeat(2, minmax(0, 1fr))');
  // windows from 320 to 399 wide: the panel spans the window, or the window less 32px in the sample's frame
  for (let window = 320; window < 400; window += 1) {
    for (const panel of [window, window - 32]) {
      const half = (panel - 2 * sides - gap) / 2;
      assert.ok(half - 2 * pad >= content + 3, `${half}px of button for ${content}px at a ${panel}px panel`);
    }
  }
  // from 400 the phone's own sides (1.25em) and the button's (.25em) hold it: the sample's panel is 368px there
  assert.ok((368 - 2 * 1.25 * EM - gap) / 2 - 2 * 0.25 * EM >= content);
  assert.equal(get('.scp-act', 'padding'), '0 .25em');
});

test('M3: the turn has one depth, the frame\'s, so its near edge stays inside the frame', () => {
  // The frame's perspective and a perspective() in the turn's transform would both project the picture: two 60em
  // projections are one of 30em.
  assert.equal(get('.scp-pic', 'perspective'), '60em');
  let depths = 1;
  for (const t of ['a', 'b']) {
    for (const frame of Object.values(framesOf(get(`.scp-pic[data-turn="${t}"] .scp-img`, 'animation')))) {
      depths += (frame.transform.match(/perspective\(/g) ?? []).length;
    }
  }
  assert.equal(depths, 1, 'no perspective() in the turn');
  // The turn's first frame, projected as a browser does about the frame's centre: x of the left and right edges
  const edges = (width, d) => [-1, 1].map((side) => {
    const x = side * (width / 2) * 0.94;
    const rad = (-24 * Math.PI) / 180;
    const z = -x * Math.sin(rad);
    return width / 2 + (x * Math.cos(rad) - 0.03 * width) * (d / (d - z));
  });
  const one = edges(600, 60 * 16).map((v) => Math.round(v * 10) / 10);
  assert.deepEqual(one, [53.8, 572.1], 'the finding\'s single projection, in a 600px frame');
  // the frames the panel has: wide up to 600px (40em less the sheet's sides), square 24em or 20em, a 320px phone's
  for (const width of [600, 24 * 16, 20 * 16, 296]) {
    const [left, right] = edges(width, 60 * 16);
    assert.ok(left >= 0 && right <= width, `${left} to ${right} in ${width}px`);
  }
  assert.ok(edges(600, 30 * 16)[1] > 600, 'two projections would cross the right side');
});
