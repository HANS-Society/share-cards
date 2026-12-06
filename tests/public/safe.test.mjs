import test from 'node:test';
import assert from 'node:assert/strict';
import * as safe from '../../site/share/safe.js';
import { fromReference } from './cards.mjs';

// SPEC.md section 4: safeSvg says yes to HANS's drawings and no to anything that could run, reach out or confuse.
const { safeSvg } = safe;
const OK = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10">'
  + '<rect id="sc-a" width="10" height="10" fill="#02050D"/><text id="sc-b" x="1" y="9">R&amp;D</text></svg>';
const PIC = 'data:image/png;base64,QUJD';
const FONT = 'data:font/woff2;base64,QUJD';
const swap = (from, to) => OK.replace(from, to);
const end = (more) => OK.replace('</svg>', `${more}</svg>`);

test('S1 to S12: every drawing of HANS\'s reference/ is safe; safe.js has the one export', () => {
  assert.deepEqual(Object.keys(safe), ['safeSvg']);
  for (const name of ['ada-passport-wide', 'ada-badge-square', 'ada-payout-wide', 'ada-rank-square',
    'otto99-passport-wide', 'a_very_long_name_020-passport-square', 'zed-rank-wide']) {
    assert.equal(safeSvg(fromReference(name)), true, name);
  }
  assert.equal(safeSvg(OK), true);
  assert.equal(safeSvg(end(`<defs><style>@font-face{font-family:"Unbounded";font-weight:200 900;src:url(${FONT})}`
    + '</style></defs>')), true);
  assert.equal(safeSvg(end(`<image id="sc-c" href="${PIC}"/>`)), true);
});

test('S1, S12: it never throws, and says no to what is not a string or is too long', () => {
  for (const v of [null, undefined, 5, {}, [], true]) assert.equal(safeSvg(v), false, String(v));
  const long = end(`<path id="sc-c" d="M0 0${' h1'.repeat(266700)}"/>`);
  assert.ok(long.length > 800000);
  assert.equal(safeSvg(long), false);
});

test('S2, S3, S6: the start and the end, tags only, one root', () => {
  for (const [why, text] of [
    ['a space before', ` ${OK}`], ['a line break after', `${OK}\n`], ['an XML declaration', `<?xml version="1.0"?>${OK}`],
    ['a doctype', `<!DOCTYPE svg>${OK}`], ['a comment', end('<!-- x -->')], ['an upper case root', OK.replace('<svg', '<SVG')],
    ['two roots', OK + OK], ['an svg inside', end('<svg xmlns="http://www.w3.org/2000/svg" width="1"></svg>')],
    ['xmlns twice', swap('<rect ', '<rect xmlns="http://www.w3.org/2000/svg" ')],
    ['an attribute without a value', swap('<rect ', '<rect hidden ')], ['single quotes', swap('fill="#02050D"', "fill='#02050D'")],
    ['a space before />', swap('"/>', '" />')], ['an element left open', OK.replace('</text>', '')],
    ['a namespaced attribute', end(`<image id="sc-c" xlink:href="${PIC}"/>`)],
  ]) assert.equal(safeSvg(text), false, why);
});

test('S4, S5: only the listed elements and attributes, none twice', () => {
  for (const [why, text] of [
    ['a script', end('<script>1</script>')], ['a foreignObject', end('<foreignObject></foreignObject>')],
    ['a link', end('<a href="https://x.com"></a>')], ['a use', end('<use href="#sc-a"/>')],
    ['an animate', end('<animate/>')], ['an event attribute', swap('<rect ', '<rect onload="x" ')],
    ['a style attribute', swap('<rect ', '<rect style="fill:red" ')], ['an attribute twice', swap('<rect ', '<rect x="1" x="2" ')],
  ]) assert.equal(safeSvg(text), false, why);
});

test('S7: words only inside text, tspan and style; no >; only the five entities', () => {
  for (const [why, text] of [
    ['words in a group', end('<g id="sc-c">hello</g>')], ['a > in words', OK.replace('R&amp;D', 'a > b')],
    ['a bare &', OK.replace('R&amp;D', 'R&D')], ['another entity', OK.replace('R&amp;D', 'R&nbsp;D')],
    ['a number entity', OK.replace('R&amp;D', '&#60;')], ['a > in a value', swap('fill="#02050D"', 'fill=">"')],
  ]) assert.equal(safeSvg(text), false, why);
});

test('S8: one style, in defs, holding only the two font rules of their exact form', () => {
  const face = (family, weights, src = FONT) => `@font-face{font-family:"${family}";font-weight:${weights};src:url(${src})}`;
  const style = (css) => end(`<defs><style>${css}</style></defs>`);
  assert.equal(safeSvg(style(face('Unbounded', '200 900') + face('Space Grotesk', '300 700'))), true);
  for (const [why, text] of [
    ['an import', style('@import url(https://x.com/a.css);')], ['a rule', style('rect{fill:red}')],
    ['a font by address', style(face('Unbounded', '200 900', 'https://app.joinhans.io/a.woff2'))],
    ['another family', style(face('Comic', '200 900'))], ['the weights swapped', style(face('Unbounded', '300 700'))],
    ['the body font first', style(face('Space Grotesk', '300 700') + face('Unbounded', '200 900'))],
    ['a family twice', style(face('Unbounded', '200 900') + face('Unbounded', '200 900'))],
    ['a style outside defs', end(`<style>${face('Unbounded', '200 900')}</style>`)],
    ['two styles', end(`<defs><style>${face('Unbounded', '200 900')}</style><style></style></defs>`)],
    ['an empty style', style('')],
  ]) assert.equal(safeSvg(text), false, why);
});

test('S9 to S11: pictures only as data: values; ids of sc-; no address and no script in a value', () => {
  for (const [why, text] of [
    ['a picture by address', end('<image id="sc-c" href="https://app.joinhans.io/a.png"/>')],
    ['an image without href', end('<image id="sc-c" width="1"/>')], ['href on a rect', swap('<rect ', `<rect href="${PIC}" `)],
    ['a gif', end('<image id="sc-c" href="data:image/gif;base64,QUJD"/>')],
    ['a body that is not base64', end('<image id="sc-c" href="data:image/png;base64,QU*D"/>')],
    ['an id without sc-', swap('id="sc-a"', 'id="a"')], ['an id twice', swap('id="sc-b"', 'id="sc-a"')],
    ['a url to an address', swap('fill="#02050D"', 'fill="url(https://x.com/a)"')],
    ['a url to a missing id', swap('fill="#02050D"', 'fill="url(#sc-missing)"')],
    ['javascript in a value', swap('fill="#02050D"', 'fill="JavaScript:1"')],
    ['data in a value', swap('fill="#02050D"', 'fill="data:x"')], ['// in a value', swap('fill="#02050D"', 'fill="//x"')],
  ]) assert.equal(safeSvg(text), false, why);
  assert.equal(safeSvg(swap('fill="#02050D"', 'fill="url(#sc-a)"')), true, 'a url to an id it has');
});
