// The stand-in page (SPEC.md P17): a small document and window with exactly the DOM that panel.js may use, and a
// stage the tests drive (the pointer, the keyboard, the clock, the clipboard, pictures and canvases). HANS supplies
// it; no task changes it. Its objects take no other property: writing one that P17 does not list throws a TypeError.

const VOID = new Set(['img', 'input', 'br', 'hr', 'meta', 'link', 'source']);
const REDUCED = '(prefers-reduced-motion: reduce)';
const inner = new WeakMap(); // element -> { stage, name, attrs: [[name, value]], kids, parent, rect }
const heard = new WeakMap(); // document, window or element -> [{ type, listener, capture }]

function fail(what) {
  throw new TypeError(`the stand-in page has no ${what} (SPEC.md P17 lists what panel.js may use)`);
}

/** One compound selector: a tag name, .class, [name] and [name="value"] parts, nothing else. */
function parseSelector(selector) {
  const parts = [];
  const re = /([a-z][a-z0-9-]*)|\.([\w-]+)|\[([\w-]+)(?:="([^"]*)")?\]/gy;
  let at = 0;
  while (at < String(selector).length) {
    re.lastIndex = at;
    const m = re.exec(selector);
    if (!m) fail(`selector like ${JSON.stringify(selector)}`);
    at = re.lastIndex;
    if (m[1]) parts.push((e) => inner.get(e).name === m[1]);
    else if (m[2]) parts.push((e) => (e.getAttribute('class') ?? '').split(/\s+/).includes(m[2]));
    else parts.push((e) => (m[4] === undefined ? e.hasAttribute(m[3]) : e.getAttribute(m[3]) === m[4]));
  }
  if (!parts.length) fail('empty selector');
  return (e) => parts.every((p) => p(e));
}

const capturing = (options) => options === true || Boolean(options?.capture);
const parentOf = (e) => inner.get(e)?.parent ?? null;
const props = new WeakMap(); // element -> Map of the style properties set on it

/** What hears events: `addEventListener` only (the picture new Image() makes). */
class Hearing {
  constructor(stage) {
    heard.set(this, []);
    stage.targets.push(this);
  }
  addEventListener(type, listener, options) {
    const list = heard.get(this);
    const capture = capturing(options);
    if (!list.some((l) => l.type === type && l.listener === listener && l.capture === capture)) {
      list.push({ type, listener, capture });
    }
  }
}

/** The document and the elements: `addEventListener` and `removeEventListener`. */
class Listening extends Hearing {
  removeEventListener(type, listener, options) {
    const capture = capturing(options);
    const same = (l) => l.type === type && l.listener === listener && l.capture === capture;
    heard.set(this, heard.get(this).filter((l) => !same(l)));
  }
}

class FakeElement extends Listening {
  constructor(stage, name) {
    super(stage);
    inner.set(this, { stage, name: String(name).toLowerCase(), attrs: [], kids: [], parent: null });
    props.set(this, new Map());
    const classes = () => (this.getAttribute('class') ?? '').split(/\s+/).filter(Boolean);
    const classList = Object.freeze({ contains: (c) => classes().includes(c) });
    const style = Object.freeze({
      setProperty: (name, value) => { props.get(this).set(String(name), String(value)); },
    });
    Object.defineProperties(this, { style: { value: style }, classList: { value: classList } });
    Object.preventExtensions(this);
  }

  get width() { return this.#canvas('width'); }
  set width(v) { this.#canvas('width'); this.setAttribute('width', String(v)); }
  get height() { return this.#canvas('height'); }
  set height(v) { this.#canvas('height'); this.setAttribute('height', String(v)); }
  #canvas(what) {
    if (inner.get(this).name !== 'canvas') fail(`${what} on <${inner.get(this).name}> (use setAttribute)`);
    return Number(this.getAttribute(what) ?? (what === 'width' ? 300 : 150));
  }
  /** A canvas's 2d context: { drawImage }, or null when the stage says the browser gives none. */
  getContext(type) {
    const me = inner.get(this);
    if (me.name !== 'canvas') fail(`getContext on <${me.name}>`);
    if (type !== '2d' || me.stage.canvas === 'no-context') return null;
    const canvas = this;
    return Object.freeze({
      drawImage(...args) { me.stage.drawn.push({ canvas, args }); },
    });
  }
  /** The canvas as a PNG data: value; it throws when the stage says the canvas is tainted. */
  toDataURL(type) {
    const me = inner.get(this);
    if (me.name !== 'canvas') fail(`toDataURL on <${me.name}>`);
    if (me.stage.canvas === 'tainted') throw new Error('SecurityError: the canvas has been tainted');
    return `data:${type === 'image/png' ? 'image/png' : 'image/png'};base64,UE5H`;
  }
  focus() { inner.get(this).stage.focus(this); }
  /** A press made by code. On an <a download>, the browser saves the file: the stage keeps it in `saved`. */
  click() {
    const me = inner.get(this);
    if (me.name === 'a' && this.hasAttribute('download')) {
      me.stage.saved.push({ href: this.getAttribute('href'), download: this.getAttribute('download') });
    }
    me.stage.click(this);
  }
  get textContent() {
    const words = (n) => (n instanceof FakeElement ? inner.get(n).kids.map(words).join('') : n.text);
    return words(this);
  }
  set textContent(text) {
    const me = inner.get(this);
    for (const k of me.kids) if (k instanceof FakeElement) inner.get(k).parent = null;
    me.kids = String(text) === '' ? [] : [{ text: String(text) }];
  }
  get children() { return inner.get(this).kids.filter((k) => k instanceof FakeElement); }

  #find(name) { return inner.get(this).attrs.find(([k]) => k.toLowerCase() === String(name).toLowerCase()); }
  getAttribute(name) { return this.#find(name)?.[1] ?? null; }
  hasAttribute(name) { return Boolean(this.#find(name)); }
  setAttribute(name, value) {
    const found = this.#find(name);
    if (found) found[1] = String(value);
    else inner.get(this).attrs.push([String(name), String(value)]);
  }
  removeAttribute(name) {
    const me = inner.get(this);
    me.attrs = me.attrs.filter(([k]) => k.toLowerCase() !== String(name).toLowerCase());
  }

  appendChild(child) {
    if (!(child instanceof FakeElement)) fail('appendChild of anything but an element');
    child.remove();
    inner.get(child).parent = this;
    inner.get(this).kids.push(child);
    return child;
  }
  remove() {
    const me = inner.get(this);
    if (me.parent) {
      const p = inner.get(me.parent);
      p.kids = p.kids.filter((k) => k !== this);
    }
    me.parent = null;
  }
  contains(node) {
    for (let e = node; e instanceof FakeElement; e = parentOf(e)) if (e === this) return true;
    return false;
  }
  closest(selector) {
    const match = parseSelector(selector);
    for (let e = this; e; e = parentOf(e)) if (match(e)) return e;
    return null;
  }
  querySelector(selector) {
    const match = parseSelector(selector);
    const walk = (e) => {
      for (const k of e.children) {
        if (match(k)) return k;
        const found = walk(k);
        if (found) return found;
      }
      return null;
    };
    return walk(this);
  }
  /** A hidden element (or one inside a hidden one) measures 0; a shown one, the box the stage gave it (stage.box). */
  getBoundingClientRect() {
    const me = inner.get(this);
    let rect = { left: 0, top: 0, width: 0, height: 0 };
    let shown = true;
    for (let e = this; e; e = parentOf(e)) if (e.hasAttribute('hidden')) shown = false;
    if (shown && me.rect) rect = me.rect;
    return { ...rect, x: rect.left, y: rect.top, right: rect.left + rect.width, bottom: rect.top + rect.height };
  }

  set innerHTML(markup) {
    const me = inner.get(this);
    for (const k of me.kids) if (k instanceof FakeElement) inner.get(k).parent = null;
    me.kids = parse(me.stage, String(markup), this);
    me.stage.writes.push(String(markup));
  }
}

/** Markup as panelMarkup writes it: tags with name="value" attributes, text, void and self-closed elements. */
function parse(stage, markup, into) {
  const top = [];
  const open = [{ element: into, kids: top }];
  const re = /<\/([a-z][\w-]*)>|<([a-z][\w-]*)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/giy;
  let at = 0;
  while (at < markup.length) {
    re.lastIndex = at;
    const m = re.exec(markup);
    if (!m) fail(`markup it can read at ${JSON.stringify(markup.slice(at, at + 30))}`);
    at = re.lastIndex;
    const here = open[open.length - 1];
    if (m[5] !== undefined) here.kids.push({ text: m[5] });
    else if (m[1]) {
      const stray = open.length < 2 || inner.get(here.element).name !== m[1].toLowerCase();
      if (stray) fail(`markup with a stray </${m[1]}>`);
      open.pop();
    } else {
      const e = new FakeElement(stage, m[2]);
      for (const a of m[3].matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) e.setAttribute(a[1], a[2] ?? '');
      inner.get(e).parent = here.element;
      here.kids.push(e);
      if (!m[4] && !VOID.has(m[2].toLowerCase())) open.push({ element: e, kids: inner.get(e).kids });
    }
  }
  if (open.length > 1) fail('markup with an element left open');
  return top;
}

/** A picture made with `new window.Image()`: it loads when the stage says so (stage.finishPictures). */
class FakePicture extends Hearing {
  #src = '';
  constructor(stage) {
    super(stage);
    stage.pictures.push(this);
    Object.preventExtensions(this);
  }
  get src() { return this.#src; }
  set src(value) { this.#src = String(value); }
}

/**
 * A fresh page: { document, window, stage }. The stage's helpers fire what a browser fires; `stage.clipboard` is
 * 'ok', 'refuse' or 'missing'; `stage.canvas` is 'ok', 'no-context' or 'tainted'.
 */
export function makeStage({ view = { width: 1280, height: 800 } } = {}) {
  const stage = {
    now: 0, timers: new Map(), nextTimer: 1, targets: [], writes: [], reduced: false, view,
    pointer: null, pointerType: 'mouse', active: null,
    clipboard: 'ok', copied: [], canvas: 'ok', drawn: [], saved: [], pictures: [],
  };
  const document = new (class FakeDocument extends Listening {
    createElement(name) { return new FakeElement(stage, name); }
    get activeElement() { return stage.active ?? body; }
  })(stage);
  const body = new FakeElement(stage, 'body');
  Object.defineProperty(document, 'body', { value: body });
  Object.preventExtensions(document);
  const clipboard = Object.freeze({
    writeText(text) {
      stage.copied.push(String(text));
      return stage.clipboard === 'ok' ? Promise.resolve() : Promise.reject(new Error('NotAllowedError'));
    },
  });
  const navigator = new Proxy(Object.freeze({}), {
    get: (t, key) => (key === 'clipboard' ? (stage.clipboard === 'missing' ? undefined : clipboard)
      : typeof key === 'symbol' ? undefined : fail(`navigator.${String(key)}`)),
  });
  const window = new (class FakeWindow {
    get navigator() { return navigator; }
    get Image() { return function Image() { return new FakePicture(stage); }; }
    matchMedia(query) { return Object.freeze({ matches: stage.reduced && query === REDUCED }); }
    setTimeout(callback, ms) {
      const id = stage.nextTimer;
      stage.nextTimer += 1;
      stage.timers.set(id, { at: stage.now + Math.max(0, Number(ms) || 0), callback, id });
      return id;
    }
    clearTimeout(id) { stage.timers.delete(id); }
  })();
  Object.preventExtensions(window);
  /** The event's path: the target, its parents, then the document when the target is on the page. */
  const pathOf = (target) => {
    if (target === document) return [document];
    const path = [];
    for (let e = target; e; e = parentOf(e)) path.push(e);
    return path[path.length - 1] === body ? [...path, document] : path;
  };
  /**
   * Fires an event. A listener gets only what P17 lists: `type`, `target`, the `init` fields and `preventDefault()`.
   * The stage's helpers give back { defaultPrevented }.
   */
  const dispatch = (target, type, init = {}, bubbles = true) => {
    let prevented = false;
    const event = Object.freeze({ type, target, ...init, preventDefault() { prevented = true; } });
    const call = (node, capture) => {
      for (const l of [...heard.get(node)]) {
        if (l.type !== type || l.capture !== capture || !heard.get(node).includes(l)) continue;
        l.listener.call(node, event);
      }
    };
    const path = pathOf(target);
    for (let i = path.length - 1; i > 0; i -= 1) call(path[i], true);
    call(path[0], true);
    call(path[0], false);
    for (let i = 1; bubbles && i < path.length; i += 1) call(path[i], false);
    return Object.freeze({ defaultPrevented: prevented });
  };
  const chain = (e) => {
    const out = [];
    for (let at = e; at; at = parentOf(at)) out.push(at);
    return out;
  };

  Object.assign(stage, {
    document, window, body,
    /** The value of a style property set on an element with style.setProperty ('' when none is set). */
    prop(element, name) { return props.get(element)?.get(String(name)) ?? ''; },
    /** Sets the box getBoundingClientRect gives for an element. */
    box(element, { left, top, width, height }) { inner.get(element).rect = { left, top, width, height }; },
    /** Each picture made with new Image() and given a src loads (or fails, with ok false), once. */
    finishPictures(ok = true) {
      for (const p of stage.pictures.splice(0)) if (p.src) dispatch(p, ok ? 'load' : 'error', {}, false);
    },
    /** The <img> loads its src, as a browser fires it: no bubbling, but listeners in the capture phase hear it. */
    imgLoad(img) { return dispatch(img, 'load', {}, false); },
    /** Moves the pointer onto `to` (null: off every element), firing what a browser fires. */
    pointTo(to, { pointerType = 'mouse' } = {}) {
      const from = stage.pointer;
      stage.pointerType = pointerType;
      if (from === to) return;
      const init = (related) => ({ relatedTarget: related, pointerType, clientX: 0, clientY: 0 });
      if (from) {
        dispatch(from, 'pointerout', init(to));
        for (const e of chain(from)) if (!to || !e.contains(to)) dispatch(e, 'pointerleave', init(to), false);
      }
      stage.pointer = to;
      if (to) {
        dispatch(to, 'pointerover', init(from));
        for (const e of chain(to).reverse()) {
          if (!from || !e.contains(from)) dispatch(e, 'pointerenter', init(from), false);
        }
      }
    },
    /** A pointer move over the element under the pointer, at (x, y) in the window. */
    moveTo(x, y) {
      const init = { pointerType: stage.pointerType, clientX: x, clientY: y };
      if (stage.pointer) dispatch(stage.pointer, 'pointermove', init);
    },
    /** Moves the keyboard focus to `to` (null: to nothing). */
    focus(to) {
      const from = stage.active;
      if (from === to) return;
      if (from) {
        dispatch(from, 'focusout', { relatedTarget: to });
        dispatch(from, 'blur', { relatedTarget: to }, false);
      }
      stage.active = to;
      if (to) {
        dispatch(to, 'focusin', { relatedTarget: from });
        dispatch(to, 'focus', { relatedTarget: from }, false);
      }
    },
    click(target, { pointerType = 'mouse' } = {}) { return dispatch(target, 'click', { pointerType }); },
    /**
     * A touch on the element, as a browser reports it: the finger arrives and goes down, the button under it (or an
     * element with a tabindex) takes the focus, the click, and the finger goes.
     */
    tap(target) {
      stage.pointTo(target, { pointerType: 'touch' });
      dispatch(target, 'pointerdown', { pointerType: 'touch', clientX: 0, clientY: 0 });
      const focusable = target.closest('button') ?? target.closest('[tabindex]');
      if (focusable) stage.focus(focusable);
      const event = stage.click(target, { pointerType: 'touch' });
      stage.pointTo(null, { pointerType: 'touch' });
      return event;
    },
    /** A key pressed where the focus is (on the body when nothing has it). */
    key(key, { shiftKey = false } = {}) { return dispatch(stage.active ?? body, 'keydown', { key, shiftKey }); },
    /** Moves the clock on by `ms`, running each timer when its time comes. */
    advance(ms) {
      const end = stage.now + ms;
      for (;;) {
        const due = [...stage.timers.values()].filter((t) => t.at <= end).sort((a, b) => a.at - b.at || a.id - b.id)[0];
        if (!due) break;
        stage.timers.delete(due.id);
        stage.now = Math.max(stage.now, due.at);
        due.callback();
      }
      stage.now = end;
    },
    listenerCount() { return stage.targets.reduce((n, t) => n + heard.get(t).length, 0); },
    timerCount() { return stage.timers.size; },
    /** Every element under `root` that matches the selector, in page order. */
    all(root, selector) {
      const match = parseSelector(selector);
      const out = [];
      const walk = (e) => {
        for (const k of e.children) {
          if (match(k)) out.push(k);
          walk(k);
        }
      };
      walk(root);
      return out;
    },
  });
  return { document, window, stage };
}
