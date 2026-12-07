// SC-1 builds this (tasks/SC-1.md). Keep the export as it is.

const START = '<svg xmlns="http://www.w3.org/2000/svg" ';
const END = '</svg>';
const MAX = 800000;
const OPEN = /<([A-Za-z][A-Za-z0-9]*)((?: [A-Za-z][A-Za-z0-9-]*="[^"<]*")*)(\/?)>/y;
const CLOSE = /<\/([A-Za-z][A-Za-z0-9]*)>/y;
const ATTRIBUTE = / ([A-Za-z][A-Za-z0-9-]*)="([^"<]*)"/g;
const ELEMENTS = new Set(['svg', 'defs', 'style', 'g', 'rect', 'circle', 'ellipse', 'line', 'path', 'text', 'tspan',
  'image', 'linearGradient', 'radialGradient', 'stop', 'clipPath', 'filter', 'feGaussianBlur']);
const ATTRIBUTES = new Set(['xmlns', 'width', 'height', 'viewBox', 'id', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy',
  'r', 'rx', 'ry', 'fx', 'fy', 'd', 'transform', 'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-opacity',
  'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-dashoffset', 'opacity', 'offset',
  'stop-color', 'stop-opacity', 'gradientUnits', 'gradientTransform', 'clip-path', 'clipPathUnits', 'filter',
  'stdDeviation', 'font-family', 'font-size', 'font-weight', 'letter-spacing', 'text-anchor', 'href',
  'preserveAspectRatio', 'pathLength']);
const WORDY = new Set(['text', 'tspan', 'style']);
const BLANK = /^[ \t\r\n]*$/;
const ENTITY = /&(?!(?:amp|lt|gt|quot|#39);)/;
const ID = /^sc-[a-z0-9-]{1,40}$/;
const REF = /url\(#(sc-[a-z0-9-]{1,40})\)/y;
const BASE64 = '[A-Za-z0-9+/]+={0,2}';
const PICTURE = new RegExp(`^data:image/(?:png|jpeg|webp|svg\\+xml);base64,(${BASE64})$`);
const FONT = `data:font/woff2;base64,(${BASE64})`;
const UNBOUNDED = `@font-face\\{font-family:"Unbounded";font-weight:200 900;src:url\\(${FONT}\\)\\}`;
const GROTESK = `@font-face\\{font-family:"Space Grotesk";font-weight:300 700;src:url\\(${FONT}\\)\\}`;
const STYLE = new RegExp(`^(?:${UNBOUNDED}(?:${GROTESK})?|${GROTESK})$`);

/** R5: a base64 body of at least 4 characters, a multiple of 4. */
const isBody = (body) => body === undefined || (body.length >= 4 && body.length % 4 === 0);

/** S8: the text of the one style: one or two font rules of their exact form, Unbounded first. */
function isStyle(text) {
  const m = STYLE.exec(text);
  return m !== null && m.slice(1).every(isBody);
}

/** S1 to S11, read once by the grammar of S3: false at the first rule broken. */
function check(text) {
  if (typeof text !== 'string' || text.length > MAX) return false;
  if (!text.startsWith(START) || !text.endsWith(END)) return false;
  const stack = []; // the elements open now: { name, words: [] }
  const ids = new Set();
  const urls = [];
  let styles = 0;
  let closedRoot = false;
  let i = 0;
  while (i < text.length) {
    if (closedRoot) return false; // S6: nothing after the root
    if (text[i] !== '<') {
      const next = text.indexOf('<', i);
      const words = text.slice(i, next < 0 ? text.length : next);
      i = next < 0 ? text.length : next;
      const parent = stack.at(-1);
      if (parent === undefined) return false;
      if (!WORDY.has(parent.name) && !BLANK.test(words)) return false; // S7
      if (words.includes('>')) return false;
      if (parent.name !== 'style' && ENTITY.test(words)) return false;
      parent.words.push(words);
      continue;
    }
    CLOSE.lastIndex = i;
    const close = CLOSE.exec(text);
    if (close !== null) {
      const top = stack.pop();
      if (top === undefined || top.name !== close[1]) return false; // S6: in order
      if (top.name === 'style' && (top.kids > 0 || !isStyle(top.words.join('')))) return false; // S8
      i = CLOSE.lastIndex;
      if (stack.length === 0) closedRoot = true;
      continue;
    }
    OPEN.lastIndex = i;
    const open = OPEN.exec(text);
    if (open === null) return false; // S3: nothing else is a tag
    i = OPEN.lastIndex;
    const [, name, list, self] = open;
    const root = stack.length === 0;
    if (!ELEMENTS.has(name)) return false; // S4
    if ((name === 'svg') !== root) return false; // S6: the root is the one svg
    if (root && self === '/') return false; // S6: the root closes last
    const seen = new Map();
    for (const [, key, value] of list.matchAll(ATTRIBUTE)) {
      if (!ATTRIBUTES.has(key) || seen.has(key)) return false; // S5
      seen.set(key, value);
    }
    if (seen.has('xmlns') !== root) return false; // S6
    if (seen.has('href') !== (name === 'image')) return false; // S9
    for (const [key, value] of seen) {
      if (value.includes('>') || value.includes('\\') || ENTITY.test(value)) return false; // S7, S11
      if (key === 'href') {
        const m = PICTURE.exec(value);
        if (m === null || !isBody(m[1])) return false; // S9
      } else if (key !== 'xmlns' && /data:|javascript:|\/\//i.test(value)) return false; // S11
      if (key === 'id') {
        if (!ID.test(value) || ids.has(value)) return false; // S10
        ids.add(value);
      }
      for (const m of value.matchAll(/url\(/gi)) {
        REF.lastIndex = m.index;
        const ref = REF.exec(value); // a bounded read at each url(, so many of them stay fast
        if (ref === null) return false; // S11
        urls.push(ref[1]);
      }
    }
    if (name === 'style') {
      styles += 1;
      if (styles > 1 || self === '/' || stack.at(-1).name !== 'defs') return false; // S8
    }
    if (!root) stack.at(-1).kids += 1;
    if (self !== '/') stack.push({ name, words: [], kids: 0 });
  }
  return closedRoot && stack.length === 0 && urls.every((ref) => ids.has(ref));
}

/** True when the text is a picture the panel may show and a member may post (SPEC.md S1 to S12). */
export function safeSvg(text) {
  try {
    return check(text);
  } catch {
    return false;
  }
}
