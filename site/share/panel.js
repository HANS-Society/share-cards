// SC-5 builds this (tasks/SC-5.md). Keep the two exports as they are. Until it is built, the page says so (demo.js).

import { KINDS, cardOf, fileName, kindsOf, postLink } from './words.js';
import { safeSvg } from './safe.js';
import { drawWide } from './wide.js';
import { drawSquare } from './square.js';

const ID = /^scp-[0-9]{1,6}$/;
const KIND_WORDS = { passport: 'Passport', badge: 'Badge', payout: 'Payout', rank: 'Rank' };
const SIZES = { wide: [1200, 630], square: [1080, 1080] };
const SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" '
  + 'stroke-linecap="round" stroke-linejoin="round">';
const ICONS = {
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  x: '<path d="M4.5 4h4.3l10.7 16h-4.3z" fill="currentColor" stroke="none"/><path d="M19 4l-6.1 6.9M5 20l6.2-7"/>',
  link: '<path d="m10 14 4-4m-4-2 3-3a4.25 4.25 0 0 1 6 6l-3 3m-2 2-3 3a4.25 4.25 0 0 1-6-6l3-3"/>',
  download: '<path d="M12 4.5v10.5M7.5 10.8L12 15.3l4.5-4.5"/><path d="M5 19.5h14"/>',
};
const icon = (name) => `${SVG}${ICONS[name]}</svg>`;
const REDUCED = '(prefers-reduced-motion: reduce)';
const SRC = 'data:image/svg+xml;charset=utf-8,';
const CLOSE_MS = 200;
const SAID_MS = 2400;

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function needType(valid, what) {
  if (!valid) throw new TypeError('Invalid type for ' + what);
}

function needValue(valid, what) {
  if (!valid) throw new RangeError('Invalid value for ' + what);
}

/** P1: kinds start with passport and hold only names of KINDS, each once, in KINDS order. */
function inOrder(kinds) {
  if (kinds[0] !== 'passport') return false;
  let at = -1;
  for (const kind of kinds) {
    const next = KINDS.indexOf(kind);
    if (next <= at) return false;
    at = next;
  }
  return true;
}

/** The panel as one string of markup (SPEC.md P1 to P3). */
export function panelMarkup(view) {
  needType(isRecord(view), 'view');
  const { id, kinds, kind, size } = view;
  needType(typeof id === 'string', 'id');
  needType(Array.isArray(kinds) && kinds.every((k) => typeof k === 'string'), 'kinds');
  needType(typeof kind === 'string', 'kind');
  needType(typeof size === 'string', 'size');
  needValue(ID.test(id), 'id');
  needValue(inOrder(kinds), 'kinds');
  needValue(kinds.includes(kind), 'kind');
  needValue(Object.hasOwn(SIZES, size), 'size');
  const [width, height] = SIZES[size];
  const pill = (cls, attr, value, words, on) => `<button class="${cls}" type="button" aria-pressed="${on}" `
    + `data-${attr}="${value}">${words}</button>`;
  return '<div class="scp-backdrop" data-act="close"></div>'
    + `<div class="scp-sheet" role="dialog" aria-modal="true" aria-label="Share" id="${id}">`
    + `<button class="scp-x" type="button" aria-label="Close" data-act="close">${icon('close')}</button>`
    + '<div class="scp-stage"><div class="scp-pic" data-turn="a">'
    + `<img class="scp-img" alt="" width="${width}" height="${height}"></div></div>`
    + '<div class="scp-kinds" role="group" aria-label="Picture">'
    + kinds.map((k) => pill('scp-kind', 'kind', k, KIND_WORDS[k], k === kind)).join('') + '</div>'
    + '<div class="scp-sizes" role="group" aria-label="Size">'
    + pill('scp-size', 'size', 'wide', 'Wide', size === 'wide') + pill('scp-size', 'size', 'square', 'Square',
      size === 'square') + '</div>'
    + '<div class="scp-acts">'
    + `<a class="scp-act scp-post" target="_blank" rel="noopener noreferrer">${icon('x')}<span>Share on X</span></a>`
    + `<button class="scp-act scp-copy" type="button">${icon('link')}<span>Copy my link</span></button>`
    + `<button class="scp-act scp-down" type="button">${icon('download')}<span>Download PNG</span></button></div>`
    + '<p class="scp-said" role="status"></p></div>';
}

let mounted = 0;

/** The panel on a page (SPEC.md P4 to P18): returns { open(request), close(), destroy() }. */
export function mountShare(env) {
  const doc = env && env.document ? env.document : globalThis.document;
  const win = env && env.window ? env.window : globalThis.window;
  mounted += 1;
  const id = `scp-${mounted}`;
  const reduced = () => win.matchMedia(REDUCED).matches;

  let root = null;
  let state = 'closed'; // 'open', 'closing' or 'closed'
  let gone = false;
  let opener = null;
  let closeTimer = null;
  let saidTimer = null;
  let busy = false;
  let safe = false;
  let epoch = 0; // a count of opens and closes: an answer from an earlier one changes nothing
  let current = null; // what is shown: { share, link, badge, kinds, kind, size, card }

  const q = (selector) => root.querySelector(selector);
  const stop = (timer) => {
    if (timer !== null) win.clearTimeout(timer);
    return null;
  };

  /** P12: one message at a time, gone 2,400 ms after it came. */
  function say(words) {
    saidTimer = stop(saidTimer);
    q('.scp-said').textContent = words;
    saidTimer = win.setTimeout(() => {
      saidTimer = null;
      q('.scp-said').textContent = '';
    }, SAID_MS);
  }

  /** P8: the picture of the epoch card at the epoch size, and everything that tells which it is. */
  function paint() {
    const { card, kind, size, kinds, link } = current;
    const [width, height] = SIZES[size];
    const picture = size === 'wide' ? drawWide(card) : drawSquare(card);
    const img = q('.scp-img');
    const down = q('.scp-down');
    safe = safeSvg(picture);
    if (safe) {
      img.setAttribute('src', SRC + encodeURIComponent(picture));
      down.removeAttribute('disabled');
    } else {
      img.removeAttribute('src');
      down.setAttribute('disabled', '');
    }
    // P11, D9: a download still runs after an open rebuilt the markup (P7), so this button is busy until it ends
    if (busy) down.setAttribute('aria-busy', 'true');
    img.setAttribute('width', String(width));
    img.setAttribute('height', String(height));
    img.setAttribute('alt', card.alt);
    q('.scp-post').setAttribute('href', postLink(card, link));
    root.setAttribute('data-kind', kind);
    root.setAttribute('data-size', size);
    q('.scp-kinds').style.setProperty('--scp-n', String(kinds.length));
    q('.scp-kinds').style.setProperty('--scp-k', String(kinds.indexOf(kind)));
    q('.scp-sizes').style.setProperty('--scp-k', size === 'wide' ? '0' : '1');
    for (const b of q('.scp-kinds').children) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-kind') === kind));
    }
    for (const b of q('.scp-sizes').children) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-size') === size));
    }
    saidTimer = stop(saidTimer);
    q('.scp-said').textContent = '';
  }

  /** P14. */
  function close() {
    if (gone || state !== 'open') return;
    current = null;
    epoch += 1;
    saidTimer = stop(saidTimer);
    if (reduced()) {
      root.setAttribute('hidden', '');
      root.removeAttribute('data-state');
      state = 'closed';
    } else {
      root.setAttribute('data-state', 'closing');
      state = 'closing';
      closeTimer = win.setTimeout(() => {
        closeTimer = null;
        root.setAttribute('hidden', '');
        root.removeAttribute('data-state');
        state = 'closed';
      }, CLOSE_MS);
    }
    if (opener !== null && doc.body.contains(opener)) opener.focus();
  }

  /** P10. */
  function copy() {
    const at = epoch;
    const answer = (words) => {
      if (!gone && at === epoch && state === 'open') say(words);
    };
    let pending;
    try {
      const board = win.navigator.clipboard;
      if (!board) {
        answer('Copy failed');
        return;
      }
      pending = Promise.resolve(board.writeText(current.link));
    } catch {
      answer('Copy failed');
      return;
    }
    pending.then(() => answer('Link copied'), () => answer('Copy failed'));
  }

  /** P11: the epoch card at the epoch size, drawn on a canvas and saved as a PNG. */
  function download() {
    if (busy || !safe) return;
    busy = true;
    q('.scp-down').setAttribute('aria-busy', 'true');
    const { card, size } = current;
    const [width, height] = SIZES[size];
    const at = epoch;
    let ended = false;
    const end = (words) => {
      if (ended || gone) return;
      ended = true;
      busy = false;
      // the button shown now: an open during the download (P7) built a new one, which paint() marked busy
      q('.scp-down').removeAttribute('aria-busy');
      if (at === epoch && state === 'open') say(words);
    };
    let image;
    const draw = () => {
      if (gone || ended) return;
      try {
        const canvas = doc.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('no context');
        context.drawImage(image, 0, 0, width, height);
        const png = canvas.toDataURL('image/png');
        const a = doc.createElement('a');
        a.setAttribute('href', png);
        a.setAttribute('download', fileName(card, size));
        a.click();
        end('Downloaded');
      } catch {
        end('Download failed');
      }
    };
    try {
      image = new win.Image();
      image.addEventListener('load', draw);
      image.addEventListener('error', () => end('Download failed'));
      image.src = q('.scp-img').getAttribute('src');
    } catch {
      end('Download failed');
    }
  }

  /** P9. */
  function heardClick(event) {
    if (state !== 'open') return;
    const target = event.target;
    const closer = target.closest('[data-act="close"]');
    if (closer !== null && root.contains(closer)) {
      close();
      return;
    }
    const kindButton = target.closest('.scp-kind');
    if (kindButton !== null && root.contains(kindButton)) {
      const kind = kindButton.getAttribute('data-kind');
      if (kind === current.kind) return;
      const badge = kind === 'badge' ? current.badge : undefined;
      current = { ...current, kind, card: cardOf(current.share, { kind, badge }) };
      paint();
      return;
    }
    const sizeButton = target.closest('.scp-size');
    if (sizeButton !== null && root.contains(sizeButton)) {
      const size = sizeButton.getAttribute('data-size');
      if (size === current.size) return;
      current = { ...current, size };
      paint();
      return;
    }
    const copyButton = target.closest('.scp-copy');
    if (copyButton !== null && root.contains(copyButton)) {
      copy();
      return;
    }
    const downButton = target.closest('.scp-down');
    if (downButton !== null && root.contains(downButton)) download();
  }

  /** P13: Escape, and Tab kept inside. */
  /** P4, P13: with two panels open on one page, the focus that is in neither belongs to the one on top, the later. */
  function onTop() {
    const open = [...doc.body.children].filter((e) => e.classList.contains('scp')
      && e.getAttribute('data-state') === 'open');
    return open[open.length - 1] === root;
  }

  function heardKey(event) {
    if (state !== 'open') return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const order = [q('.scp-x'), ...q('.scp-kinds').children, ...q('.scp-sizes').children, q('.scp-post'),
      q('.scp-copy'), q('.scp-down')].filter((e) => !e.hasAttribute('disabled'));
    const at = order.indexOf(doc.activeElement);
    if (at === -1 && !onTop()) return;
    let to = null;
    if (at === -1) [to] = order;
    else if (!event.shiftKey && at === order.length - 1) [to] = order;
    else if (event.shiftKey && at === 0) to = order[order.length - 1];
    if (to === null) return;
    event.preventDefault();
    to.focus();
  }

  /** P15: the lean, from where the pointer is across the stage. */
  const lean = (n) => {
    const r = Math.round(Math.min(1, Math.max(-1, n)) * 100) / 100;
    return String(r === 0 || Number.isNaN(r) ? 0 : r);
  };
  function setLean(tx, ty) {
    const pic = q('.scp-pic');
    if (pic === null) return;
    pic.style.setProperty('--scp-tx', tx);
    pic.style.setProperty('--scp-ty', ty);
  }
  function heardMove(event) {
    const stage = q('.scp-stage');
    if (stage === null || !stage.contains(event.target) || event.pointerType === 'touch' || reduced()) return;
    const box = stage.getBoundingClientRect();
    if (!(box.width > 0 && box.height > 0)) return;
    setLean(lean(((event.clientX - box.left) / box.width) * 2 - 1), lean(((event.clientY - box.top) / box.height) * 2
      - 1));
  }
  function heardOut(event) {
    const stage = q('.scp-stage');
    if (stage === null || !stage.contains(event.target)) return;
    if (event.relatedTarget && stage.contains(event.relatedTarget)) return;
    setLean('0', '0');
  }

  /** P16: each load of the picture plays the turn again. */
  function heardLoad(event) {
    const img = event.target;
    if (!img || !img.classList || !img.classList.contains('scp-img') || !root.contains(img)) return;
    const pic = q('.scp-pic');
    pic.setAttribute('data-turn', pic.getAttribute('data-turn') === 'a' ? 'b' : 'a');
  }

  /** P5 to P7. */
  function open(request) {
    if (gone) return;
    needType(isRecord(request), 'request');
    const { share, link, badge } = request;
    const kinds = kindsOf(share);
    const kind = request.kind === undefined ? 'passport' : request.kind;
    const card = cardOf(share, { kind, badge });
    postLink(card, link);

    if (root === null) {
      root = doc.createElement('div');
      root.setAttribute('class', 'scp');
      root.setAttribute('hidden', '');
      doc.body.appendChild(root);
      root.addEventListener('click', heardClick);
      root.addEventListener('pointermove', heardMove);
      root.addEventListener('pointerout', heardOut);
      root.addEventListener('load', heardLoad, true);
      doc.addEventListener('keydown', heardKey);
    }
    const wasOpen = state === 'open';
    const size = wasOpen ? current.size : 'wide';
    if (state === 'closed') opener = doc.activeElement;
    closeTimer = stop(closeTimer);
    saidTimer = stop(saidTimer);
    epoch += 1;
    root.innerHTML = panelMarkup({ id, kinds, kind, size });
    current = { share, link, badge, kinds, kind, size, card };
    paint();
    root.removeAttribute('hidden');
    root.setAttribute('data-state', 'open');
    state = 'open';
    q('.scp-x').focus();
  }

  /** P18. */
  function destroy() {
    if (gone) return;
    gone = true;
    closeTimer = stop(closeTimer);
    saidTimer = stop(saidTimer);
    doc.removeEventListener('keydown', heardKey);
    if (root !== null) {
      root.removeEventListener('click', heardClick);
      root.removeEventListener('pointermove', heardMove);
      root.removeEventListener('pointerout', heardOut);
      root.removeEventListener('load', heardLoad, true);
      root.remove();
    }
    state = 'closed';
  }

  return { open, close, destroy };
}
