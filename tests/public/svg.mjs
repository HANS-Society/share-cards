// HANS's reader of a picture, for the public tests of SPEC.md sections 5 and 6. No task changes this file.
import assert from 'node:assert/strict';

const TAG = /<(\/?)([A-Za-z][A-Za-z0-9]*)((?: [A-Za-z][A-Za-z0-9-]*="[^"<]*")*)(\/?)>/y;

/**
 * The picture as a list of its elements in order: { tag, attrs, words, depth }. `words` is the text written directly
 * inside the element, as written (escaped). Throws when the text is not tags and words only (SPEC.md S3).
 */
export function readSvg(text) {
  assert.equal(typeof text, 'string', 'a drawing is a string');
  const nodes = [];
  const open = [];
  let at = 0;
  while (at < text.length) {
    if (text[at] !== '<') {
      const end = text.indexOf('<', at);
      const words = text.slice(at, end === -1 ? text.length : end);
      assert.ok(open.length > 0, `words outside the picture: ${JSON.stringify(words.slice(0, 40))}`);
      open[open.length - 1].words += words;
      at += words.length;
      continue;
    }
    TAG.lastIndex = at;
    const m = TAG.exec(text);
    assert.ok(m, `not a tag at ${at}: ${JSON.stringify(text.slice(at, at + 40))}`);
    at = TAG.lastIndex;
    const [, closing, tag, list, self] = m;
    if (closing) {
      const last = open.pop();
      assert.equal(last?.tag, tag, `</${tag}> closes <${last?.tag}>`);
      continue;
    }
    const attrs = {};
    for (const a of list.matchAll(/ ([A-Za-z][A-Za-z0-9-]*)="([^"]*)"/g)) {
      assert.ok(!Object.hasOwn(attrs, a[1]), `<${tag}> has ${a[1]} twice`);
      attrs[a[1]] = a[2];
    }
    const node = { tag, attrs, words: '', depth: open.length };
    nodes.push(node);
    if (!self) open.push(node);
  }
  assert.equal(open.length, 0, `<${open[open.length - 1]?.tag}> is never closed`);
  return nodes;
}

const show = (n) => `<${n.tag}${n.attrs.id ? ` id="${n.attrs.id}"` : ''}>`;
const sorted = (attrs) => Object.keys(attrs).sort().map((k) => [k, attrs[k]]);

/** Asserts two pictures have the same elements, in the same order and nesting, with the same attributes and words. */
export function sameDrawing(actual, expected) {
  const a = readSvg(actual);
  const e = readSvg(expected);
  for (let i = 0; i < Math.max(a.length, e.length); i += 1) {
    const x = a[i];
    const y = e[i];
    const where = `element ${i + 1}`;
    assert.ok(x, `${where}: the drawing ends; expected ${y && show(y)}`);
    assert.ok(y, `${where}: ${show(x)} is not in the picture`);
    assert.equal(`${x.tag} ${x.attrs.id ?? ''}`, `${y.tag} ${y.attrs.id ?? ''}`, `${where}: ${show(x)}`);
    assert.equal(x.depth, y.depth, `${where}: ${show(x)} sits at the wrong depth`);
    assert.deepEqual(sorted(x.attrs), sorted(y.attrs), `${where}: ${show(x)}: its attributes`);
    assert.equal(x.words, y.words, `${where}: ${show(x)}: its words`);
  }
}

/** The element with this id, or undefined. */
export const part = (text, id) => readSvg(text).find((n) => n.attrs.id === id);
