import test from 'node:test';
import assert from 'node:assert/strict';
import { safeSvg } from '../../site/share/safe.js';
import { fromReference } from '../public/cards.mjs';

// SC-1's own tests of SPEC.md section 4: the edges of each rule, and inputs that must stay fast.
const HEAD = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10">';
const OK = `${HEAD}<rect id="sc-a" width="10" height="10" fill="#02050D"/>`
  + '<text id="sc-b" x="1" y="9">R&amp;D</text></svg>';
const PIC = 'data:image/png;base64,QUJD';
const FONT = 'data:font/woff2;base64,QUJD';
const UNB = `@font-face{font-family:"Unbounded";font-weight:200 900;src:url(${FONT})}`;
const GRO = `@font-face{font-family:"Space Grotesk";font-weight:300 700;src:url(${FONT})}`;
const end = (more) => OK.replace('</svg>', `${more}</svg>`);
const swap = (from, to) => OK.replace(from, to);
const yes = (text, why) => assert.equal(safeSvg(text), true, why);
const no = (text, why) => assert.equal(safeSvg(text), false, why);

test('S1, S12: no throw, whatever it is given', () => {
  const nasty = [Symbol('x'), 10n, () => OK, new String(OK), { toString() { throw new Error('x'); } },
    Object.create(null), new Proxy({}, { get() { throw new Error('x'); } })];
  for (const v of nasty) assert.equal(safeSvg(v), false);
  assert.equal(safeSvg(), false);
});

test('S1: a safe text of exactly 800,000 characters passes; one more does not', () => {
  const shell = end('<path id="sc-c" d="M0 0"/>');
  const fill = (n) => shell.replace('d="M0 0"', `d="M0 0${' '.repeat(n)}"`);
  const room = 800000 - shell.length;
  yes(fill(room));
  assert.equal(fill(room).length, 800000);
  no(fill(room + 1));
});

test('S2, S3, S6: the root and the grammar', () => {
  yes(`${HEAD}</svg>`, 'an empty root');
  yes(`${HEAD}\n\t<g id="sc-g">\r\n  <rect width="1"/></g>\n</svg>`, 'blank lines and tabs between tags');
  for (const [why, text] of [
    ['a root that closes itself', HEAD.replace('>', '/>')], ['text after the root', OK.replace('</svg>',
      '</svg>x</svg>')],
    ['the root closed early', end('</svg><g></g>')], ['a tag left open', `${HEAD}<g></svg>`],
    ['tags crossed', end('<g><text></g></text>')], ['a closing tag with a space', end('<g></g >')],
    ['a space after <', end('< g></g>')], ['an attribute name with a colon', swap('<rect ', '<rect xml:space="x" ')],
    ['two spaces before an attribute', swap('<rect ', '<rect  ')], ['no space between attributes',
      swap('width="10" height="10" fill', 'width="10"height="10" fill')],
    ['CDATA', end('<text><![CDATA[x]]></text>')], ['a processing instruction', end('<?x?>')],
    ['a < in a value', swap('fill="#02050D"', 'fill="a<b"')], ['a name that starts with a digit', end('<1g></1g>')],
    ['a dash in an element name', end('<font-face></font-face>')], ['an svg tag in the middle', end(`${HEAD}</svg>`)],
    ['no root at all', '<g xmlns="http://www.w3.org/2000/svg" ></g></svg>'], ['only the end', '</svg>'],
  ]) no(text, why);
});

test('S4, S5: the lists are exact, case and all', () => {
  yes(end('<filter id="sc-f"><feGaussianBlur stdDeviation="2"/></filter><clipPath id="sc-k" clipPathUnits="x"/>'));
  yes(end('<radialGradient id="sc-r" fx="1" fy="1" gradientTransform="x"><stop offset="0" stop-opacity="1"/>'
    + '</radialGradient><ellipse rx="1" ry="1" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>'));
  for (const [why, text] of [
    ['an element in the wrong case', end('<Rect/>')], ['an attribute in the wrong case', swap('<rect ',
      '<rect Fill="x" ')],
    ['a mask', end('<mask/>')], ['a symbol', end('<symbol/>')], ['a set', end('<set/>')], ['a textPath',
      end('<textPath/>')],
    ['a class', swap('<rect ', '<rect class="x" ')], ['a xlink', swap('<rect ', '<rect xlink="x" ')],
    ['the same attribute twice, far apart', swap('fill="#02050D"', 'fill="#02050D" width="2"')],
  ]) no(text, why);
});

test('S6: xmlns only on the root', () => {
  no(end('<g xmlns="http://www.w3.org/2000/svg"></g>'));
  no(`<svg xmlns="http://www.w3.org/2000/svg" xmlns="http://www.w3.org/2000/svg"></svg>`, 'twice on the root');
});

test('S7: words and entities', () => {
  yes(end('<text>&lt;&gt;&quot;&#39;&amp; "x" \'y\'<tspan>z &amp;</tspan></text>'), 'the five entities');
  for (const [why, text] of [
    ['words in defs', end('<defs>x</defs>')], ['words in the root', OK.replace('</svg>', 'x</svg>')],
    ['a no-break space between tags', end(`<g>${String.fromCodePoint(0xa0)}</g>`)],
    ['a hex entity', end('<text>&#x27;</text>')], ['an entity without its ;', end('<text>&amp</text>')],
    ['an & in a value', swap('fill="#02050D"', 'fill="a&b"')], ['an entity in a value is fine, a bare one is not',
      swap('fill="#02050D"', 'fill="&amp;&"')], ['a > in a tspan', end('<text><tspan>a > b</tspan></text>')],
  ]) no(text, why);
  yes(swap('fill="#02050D"', 'fill="&amp;"'), 'an entity in a value');
});

test('S8: the style in all its forms', () => {
  const style = (css, around = (s) => `<defs>${s}</defs>`) => end(around(`<style>${css}</style>`));
  yes(style(UNB), 'Unbounded alone');
  yes(style(GRO), 'Space Grotesk alone');
  yes(style(UNB + GRO), 'both, in order');
  for (const [why, text] of [
    ['a self-closing style', end('<defs><style/></defs>')], ['a style in a g in defs', end(`<defs><g><style>${UNB}`
      + '</style></g></defs>')], ['styles in two defs', end(`<defs><style>${UNB}</style></defs><defs><style>${GRO}`
      + '</style></defs>')], ['an element in the style', style(`${UNB}<g/>`)], ['a space between the rules',
      style(`${UNB} ${GRO}`)], ['a line break after', style(`${UNB}\n`)], ['three rules', style(UNB + GRO + GRO)],
    ['a font body of 3', style(UNB.replace('QUJD', 'QUJ'))], ['a font body with *', style(UNB.replace('QUJD', 'QU*D'))],
    ['a woff', style(UNB.replace('woff2', 'woff'))], ['single quotes', style(UNB.replace('"Unbounded"',
      "'Unbounded'"))],
    ['a space in the rule', style(UNB.replace('{font-family', '{ font-family'))],
  ]) no(text, why);
});

test('S9: href, only on image, only a picture value', () => {
  for (const type of ['png', 'jpeg', 'webp', 'svg+xml']) yes(end(`<image href="data:image/${type};base64,QUJD"/>`));
  yes(end('<image href="data:image/png;base64,QUI="/>'), 'one =');
  for (const [why, text] of [
    ['a href on text', end(`<text href="${PIC}">x</text>`)], ['a body of 3',
      end('<image href="data:image/png;base64,QUJ"/>')],
    ['three =', end('<image href="data:image/png;base64,Q==="/>')], ['an upper case type',
      end('<image href="data:image/PNG;base64,QUJD"/>')], ['no base64', end('<image href="data:image/png,QUJD"/>')],
    ['a space in the body', end('<image href="data:image/png;base64,QU D"/>')],
    ['an empty href', end('<image href=""/>')],
  ]) no(text, why);
});

test('S10, S11: ids and values', () => {
  yes(swap('id="sc-a"', `id="sc-${'a'.repeat(40)}"`), 'an id of 40 after sc-');
  yes(swap('fill="#02050D"', 'fill="url(#sc-b)" clip-path="url(#sc-a)"'), 'urls to ids it has, before and after');
  for (const [why, text] of [
    ['an id of 41 after sc-', swap('id="sc-a"', `id="sc-${'a'.repeat(41)}"`)], ['an upper case id', swap('id="sc-a"',
      'id="sc-A"')], ['an empty id', swap('id="sc-a"', 'id="sc-"')], ['an upper case URL', swap('fill="#02050D"',
      'fill="URL(#sc-a)"')], ['a url with a space', swap('fill="#02050D"', 'fill="url( #sc-a)"')],
    ['a url with quotes', swap('fill="#02050D"', 'fill="url(&quot;#sc-a&quot;)"')],
    ['one good url then a bad one', swap('fill="#02050D"', 'fill="url(#sc-a) url(x)"')],
    ['a backslash', swap('fill="#02050D"', 'fill="#02050D\\"')],
      ['vbscript is fine but javascript in a transform is not',
      swap('fill="#02050D"', 'transform="JAVASCRIPT:x"')], ['// in a d', end('<path d="M0 0//"/>')],
  ]) no(text, why);
});

test('S1 to S12: HANS\'s drawings all pass, and quickly', () => {
  for (const name of ['ada-badge-wide', 'ada-passport-square', 'ada-payout-square', 'ada-rank-wide',
    'kenji_m-rank-square', 'a_very_long_name_020-payout-wide']) {
    yes(fromReference(name), name);
  }
});

test('S1, S12: crafted texts of 800,000 characters are answered at once', () => {
  const OPEN = `${HEAD}<rect id="sc-a" fill="`;
  const texts = [
    `${OPEN}${'url(#'.repeat(150000)})"/></svg>`, `${HEAD}<g${' a="x"'.repeat(110000)}</svg>`,
    `${HEAD}${'<g>'.repeat(260000)}</svg>`, `${HEAD}<text>${'&amp'.repeat(190000)}</text></svg>`,
    `${OPEN}${'url(#sc-a) '.repeat(70000)}"/></svg>`, `${HEAD}${'<'.repeat(790000)}</svg>`,
  ];
  for (const text of texts) {
    const start = process.hrtime.bigint();
    safeSvg(text);
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    assert.ok(ms < 1500, `${text.slice(50, 80)}: ${ms} ms`);
  }
});
