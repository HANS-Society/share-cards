import test from 'node:test';
import assert from 'node:assert/strict';
import * as panelModule from '../../site/share/panel.js';
import { makeStage } from '../public/fake-dom.mjs';
import { shareOf } from '../public/cards.mjs';
import { cardOf, fileName } from '../../site/share/words.js';

// SC-5's own tests of SPEC.md section 7: the edges of every open, close, press, copy and download.
const { mountShare, panelMarkup } = panelModule;
const ALL = ['passport', 'badge', 'payout', 'rank'];
const LINK = 'https://app.joinhans.io/@ada';
const flush = () => new Promise((resolve) => { setImmediate(resolve); });

function page(options) {
  const { document, window, stage } = makeStage(options);
  const share = document.createElement('button');
  const other = document.createElement('button');
  document.body.appendChild(share);
  document.body.appendChild(other);
  stage.focus(share);
  const panel = mountShare({ document, window });
  const root = () => stage.all(document.body, 'div').find((e) => e.classList.contains('scp')) ?? null;
  const q = (selector) => root().querySelector(selector);
  const said = () => q('.scp-said').textContent;
  return { document, window, stage, share, other, panel, root, q, said };
}
const ada = (more = {}) => ({ share: shareOf('ada'), link: LINK, ...more });

test('P18: the two exports', () => {
  assert.deepEqual(Object.keys(panelModule).sort(), ['mountShare', 'panelMarkup']);
});

test('P1: types before values, each with its kind', () => {
  const view = { id: 'scp-1', kinds: ALL, kind: 'passport', size: 'wide' };
  for (const bad of [[], { ...view, id: 5, size: 'tall' }, { ...view, kinds: ['passport', 5], id: 'x' },
    { ...view, kind: null }, { ...view, size: undefined }, { id: 'scp-1', kinds: ALL, kind: 'passport' }]) {
    assert.throws(() => panelMarkup(bad), TypeError, JSON.stringify(bad));
  }
  for (const bad of [{ ...view, id: 'scp-1234567' }, { ...view, id: 'scp-' }, { ...view, id: 'SCP-1' },
    { ...view, kinds: [] }, { ...view, kinds: ['passport', 'poster'] }, { ...view, kinds: ['passport', 'rank',
      'badge'] },
    { ...view, kind: 'Passport' }, { ...view, size: 'Wide' }]) {
    assert.throws(() => panelMarkup(bad), RangeError, JSON.stringify(bad));
  }
  assert.doesNotThrow(() => panelMarkup({ ...view, id: 'scp-999999', kinds: ['passport', 'payout'], kind: 'payout' }));
});

test('P2: one kind, square, exactly', () => {
  const svg = (paths) => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" '
    + `stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  assert.equal(panelMarkup({ id: 'scp-7', kinds: ['passport'], kind: 'passport', size: 'square' }),
    '<div class="scp-backdrop" data-act="close"></div><div class="scp-sheet" role="dialog" aria-modal="true" '
    + 'aria-label="Share" id="scp-7"><button class="scp-x" type="button" aria-label="Close" data-act="close">'
    + `${svg('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>')}</button><div class="scp-stage"><div class="scp-pic" `
    + 'data-turn="a"><img class="scp-img" alt="" width="1080" height="1080"></div></div><div class="scp-kinds" '
    + 'role="group" aria-label="Picture"><button class="scp-kind" type="button" aria-pressed="true" '
    + 'data-kind="passport">Passport</button></div><div class="scp-sizes" role="group" aria-label="Size">'
    + '<button class="scp-size" type="button" aria-pressed="false" data-size="wide">Wide</button><button '
    + 'class="scp-size" type="button" aria-pressed="true" data-size="square">Square</button></div>'
    + '<div class="scp-acts"><a class="scp-act scp-post" target="_blank" rel="noopener noreferrer">'
    + `${svg('<path d="M4.5 4h4.3l10.7 16h-4.3z" fill="currentColor" stroke="none"/><path d="M19 4l-6.1 6.9M5 '
      + '20l6.2-7"/>')}<span>Share on X</span></a><button class="scp-act scp-copy" type="button">`
    + `${svg('<path d="m10 14 4-4m-4-2 3-3a4.25 4.25 0 0 1 6 6l-3 3m-2 2-3 3a4.25 4.25 0 0 1-6-6l3-3"/>')}`
    + '<span>Copy my link</span></button><button class="scp-act scp-down" type="button">'
    + `${svg('<path d="M12 4.5v10.5M7.5 10.8L12 15.3l4.5-4.5"/><path d="M5 19.5h14"/>')}<span>Download PNG</span>`
    + '</button></div><p class="scp-said" role="status"></p></div>');
});

test('P4: each mount takes the next id and touches nothing', () => {
  const a = page();
  const b = page();
  assert.equal(a.stage.listenerCount(), 0);
  a.panel.open(ada());
  b.panel.open(ada());
  const [ida, idb] = [a, b].map((p) => Number(/id="scp-([0-9]+)"/.exec(p.stage.writes[0])[1]));
  assert.equal(idb, ida + 1);
});

test('P5: a refused open on an open panel changes nothing', () => {
  const p = page();
  p.panel.open(ada({ kind: 'payout' }));
  const before = [p.stage.writes.length, p.root().getAttribute('data-kind'), p.stage.active];
  for (const request of [ada({ link: 'https://app.joinhans.io//x' }), ada({ kind: 'poster' }), ada({ badge: 5 }),
    { share: null, link: LINK }, []]) {
    assert.throws(() => p.panel.open(request));
  }
  assert.deepEqual([p.stage.writes.length, p.root().getAttribute('data-kind'), p.stage.active], before);
});

test('P7: the size kept only while open; the opener remembered only when closed', () => {
  const p = page();
  p.panel.open(ada());
  p.stage.click(p.q('[data-size="square"]'));
  p.stage.focus(p.other);
  p.panel.open(ada({ kind: 'rank' }));
  assert.equal(p.root().getAttribute('data-size'), 'square');
  p.panel.close();
  assert.equal(p.stage.active, p.share, 'the first opener');
  p.panel.open(ada());
  assert.equal(p.root().getAttribute('data-size'), 'wide', 'closing is not open');
  assert.equal(p.stage.timerCount(), 0);
  assert.equal(p.root().getAttribute('data-state'), 'open');
  assert.equal(p.root().hasAttribute('hidden'), false);
  p.stage.advance(500);
  assert.equal(p.root().hasAttribute('hidden'), false, 'the stopped timer never hides it');
});

test('P9: presses while closing, and on the shown kind or size, do nothing', async () => {
  const p = page();
  p.panel.open(ada());
  p.stage.click(p.q('.scp-copy'));
  await flush();
  p.stage.click(p.q('[data-kind="passport"]'));
  p.stage.click(p.q('[data-size="wide"]'));
  assert.equal(p.said(), 'Link copied', 'no paint, so the message stays');
  p.panel.close();
  p.stage.click(p.q('[data-kind="rank"]'));
  p.stage.click(p.q('.scp-down'));
  assert.equal(p.root().getAttribute('data-kind'), 'passport');
  assert.equal(p.stage.pictures.length, 0);
});

test('P10: an answer after a close, or after a reopen, says nothing', async () => {
  const p = page();
  p.panel.open(ada());
  p.stage.click(p.q('.scp-copy'));
  p.stage.key('Escape');
  await flush();
  assert.equal(p.said(), '');
  p.stage.click(p.q('.scp-copy'));
  p.panel.open(ada());
  p.stage.clipboard = 'refuse';
  await flush();
  assert.equal(p.said(), '');
});

test('P11: the file is what was shown at the press; a close or a new kind during it', () => {
  const p = page();
  const share = shareOf('ada');
  p.panel.open({ share, link: LINK, kind: 'rank' });
  p.stage.click(p.q('.scp-down'));
  p.stage.click(p.q('[data-kind="payout"]'));
  p.stage.click(p.q('[data-size="square"]'));
  p.stage.finishPictures();
  assert.deepEqual(p.stage.saved.map((s) => s.download), [fileName(cardOf(share, { kind: 'rank' }), 'wide')]);
  assert.deepEqual(p.stage.drawn[0].args.slice(1), [0, 0, 1200, 630]);
  assert.equal(p.q('.scp-down').hasAttribute('aria-busy'), false);
  p.stage.click(p.q('.scp-down'));
  assert.equal(p.stage.pictures.length, 1, 'another download once the first ended');
  p.panel.close();
  p.stage.finishPictures(false);
  assert.equal(p.q('.scp-down').hasAttribute('aria-busy'), false);
  assert.equal(p.said(), 'Downloaded', 'closed: the failure says nothing, and a close empties no markup');
});

test('P12: one message at a time, its two seconds from the latest; a paint empties it', async () => {
  const p = page();
  p.panel.open(ada());
  p.stage.click(p.q('.scp-copy'));
  await flush();
  p.stage.advance(2000);
  p.stage.click(p.q('.scp-down'));
  p.stage.finishPictures();
  assert.equal(p.said(), 'Downloaded');
  assert.equal(p.stage.timerCount(), 1);
  p.stage.advance(2399);
  assert.equal(p.said(), 'Downloaded');
  p.stage.advance(1);
  assert.equal(p.said(), '');
  p.stage.click(p.q('.scp-copy'));
  await flush();
  p.stage.click(p.q('[data-kind="badge"]'));
  assert.equal(p.said(), '');
  assert.equal(p.stage.timerCount(), 0);
});

test('P13: Tab from outside, Shift + Tab on the first, keys while closing', () => {
  const p = page();
  p.panel.open(ada());
  p.stage.focus(p.other);
  assert.equal(p.stage.key('Tab').defaultPrevented, true);
  assert.equal(p.stage.active, p.q('.scp-x'));
  p.stage.focus(p.other);
  p.stage.key('Tab', { shiftKey: true });
  assert.equal(p.stage.active, p.q('.scp-x'), 'Shift + Tab from outside goes to the first too');
  assert.equal(p.stage.key('Tab', { shiftKey: true }).defaultPrevented, true);
  assert.equal(p.stage.active, p.q('.scp-down'));
  p.stage.focus(p.q('[data-kind="payout"]'));
  assert.equal(p.stage.key('Tab', { shiftKey: true }).defaultPrevented, false);
  assert.equal(p.stage.key('Enter').defaultPrevented, false);
  p.panel.close();
  assert.equal(p.stage.key('Escape').defaultPrevented, false, 'closing: Escape is the page\'s');
  assert.equal(p.stage.key('Tab').defaultPrevented, false);
});

test('P14: close when not open; an opener gone from the page keeps its focus', () => {
  const p = page();
  p.panel.close();
  assert.equal(p.root(), null);
  p.panel.open(ada());
  p.panel.close();
  const timers = p.stage.timerCount();
  p.panel.close();
  assert.equal(p.stage.timerCount(), timers, 'a close while closing does nothing');
  p.stage.advance(200);
  p.panel.open(ada());
  p.share.remove();
  p.stage.key('Escape');
  assert.equal(p.stage.active, p.q('.scp-x'), 'nowhere to give it back');
});

test('P15: the lean in hundredths, never -0, and only for a mouse with motion on', () => {
  const p = page();
  p.panel.open(ada());
  const pic = () => [p.stage.prop(p.q('.scp-pic'), '--scp-tx'), p.stage.prop(p.q('.scp-pic'), '--scp-ty')];
  p.stage.box(p.q('.scp-stage'), { left: 0, top: 0, width: 300, height: 300 });
  p.stage.pointTo(p.q('.scp-img'));
  p.stage.moveTo(150, 150);
  assert.deepEqual(pic(), ['0', '0']);
  p.stage.moveTo(200, 0);
  assert.deepEqual(pic(), ['0.33', '-1']);
  p.stage.moveTo(-50, 400);
  assert.deepEqual(pic(), ['-1', '1']);
  p.stage.pointTo(p.q('.scp-pic'));
  assert.deepEqual(pic(), ['-1', '1'], 'a move inside the stage is not a leave');
  p.stage.reduced = true;
  p.stage.moveTo(300, 0);
  assert.deepEqual(pic(), ['-1', '1'], 'no lean with reduced motion');
});

test('P16: only the picture\'s own load turns it', () => {
  const p = page();
  p.panel.open(ada());
  p.stage.imgLoad(p.q('.scp-x'));
  assert.equal(p.q('.scp-pic').getAttribute('data-turn'), 'a');
  p.stage.imgLoad(p.q('.scp-img'));
  assert.equal(p.q('.scp-pic').getAttribute('data-turn'), 'b');
});

test('P18: destroy mid close and twice; nothing after it', async () => {
  const p = page();
  p.panel.open(ada());
  p.stage.click(p.q('.scp-copy'));
  p.panel.close();
  p.panel.destroy();
  assert.equal(p.stage.timerCount(), 0);
  assert.equal(p.stage.listenerCount(), 0);
  p.panel.destroy();
  p.panel.close();
  await flush();
  assert.equal(p.root(), null);
});

test('P1: a type rule after a value rule still comes first', () => {
  assert.throws(() => panelMarkup({ id: 'bad', kinds: ALL, kind: 'passport', size: 5 }), TypeError);
  assert.throws(() => panelMarkup({ id: 'bad', kinds: ['rank'], kind: 3, size: 'wide' }), TypeError);
});

test('P9: the request\'s badge comes back with the Badge pill; a press while a download runs does nothing', () => {
  const p = page();
  p.panel.open(ada({ kind: 'payout', badge: 'builder' }));
  p.stage.click(p.q('[data-kind="badge"]'));
  assert.equal(p.q('.scp-img').getAttribute('alt'), '@ada earned the Builder II badge');
  p.stage.click(p.q('.scp-down'));
  p.stage.click(p.q('.scp-down').querySelector('span'));
  assert.equal(p.stage.pictures.length, 1);
});

test('P11, P18: a download that cannot start ends; nothing is drawn or saved after destroy', () => {
  const p = page();
  p.panel.open(ada());
  p.stage.click(p.q('.scp-down'));
  p.panel.destroy();
  p.stage.finishPictures();
  assert.deepEqual([p.stage.drawn, p.stage.saved], [[], []]);
  const { document, window, stage } = makeStage();
  const broken = new Proxy(window, {
    get: (t, key) => (key === 'Image' ? function Image() { throw new Error('no pictures here'); } : t[key]),
  });
  const panel = mountShare({ document, window: broken });
  panel.open(ada());
  const q = (selector) => stage.all(document.body, 'div')[0].querySelector(selector);
  stage.click(q('.scp-down'));
  assert.equal(q('.scp-said').textContent, 'Download failed');
  assert.equal(q('.scp-down').hasAttribute('aria-busy'), false);
});

test('P7, P11, D9: an open during a download rebuilds a Download PNG that stays busy until it ends', () => {
  const p = page();
  const busy = () => p.q('.scp-down').getAttribute('aria-busy');
  const zed = { share: shareOf('zed'), link: 'https://app.joinhans.io/@zed' };
  p.panel.open(ada());
  p.stage.click(p.q('.scp-down'));
  p.panel.open(zed);
  assert.equal(busy(), 'true', 'the new button shows the download that still runs');
  p.stage.click(p.q('[data-size="square"]'));
  p.stage.click(p.q('[data-kind="rank"]'));
  assert.equal(busy(), 'true', 'a new size or kind keeps it');
  p.stage.click(p.q('.scp-down'));
  assert.equal(p.stage.pictures.length, 1, 'still one download');
  p.stage.finishPictures();
  assert.equal(busy(), null);
  assert.equal(p.said(), '', 'the answer of an earlier open says nothing');
  const first = fileName(cardOf(shareOf('ada'), { kind: 'passport' }), 'wide');
  assert.deepEqual(p.stage.saved.map((s) => s.download), [first], 'the file of the press');

  p.stage.click(p.q('.scp-down'));
  p.panel.close();
  p.panel.open(ada());
  assert.equal(busy(), 'true', 'closed and opened again while it runs');
  p.stage.finishPictures(false);
  assert.equal(busy(), null, 'a failure ends it on the button shown too');
  p.stage.click(p.q('.scp-down'));
  assert.equal(busy(), 'true', 'a new download can start');
});

test('P7, P14: an open during closing keeps the opener the panel was opened from', () => {
  const p = page();
  p.panel.open(ada());
  p.panel.close();
  assert.equal(p.stage.active, p.share);
  p.stage.focus(p.other);
  p.panel.open(ada());
  p.panel.close();
  assert.equal(p.stage.active, p.share);
});

test('P4, P13: two panels open on one page: each keeps its own Tab, and a stray focus goes to the one on top', () => {
  const { document, window, stage } = makeStage();
  const lower = mountShare({ document, window });
  const upper = mountShare({ document, window });
  const roots = () => stage.all(document.body, 'div').filter((d) => d.classList.contains('scp'));
  lower.open(ada());
  upper.open({ share: shareOf('otto99'), link: 'https://app.joinhans.io/@otto99' });
  const [low, up] = roots();
  const inUp = (selector) => up.querySelector(selector);
  assert.equal(document.activeElement, inUp('.scp-x'));
  // Tab from Close is left to the browser; neither panel pulls the focus away
  const step = stage.key('Tab');
  assert.equal(step.defaultPrevented, false);
  assert.equal(document.activeElement, inUp('.scp-x'));
  // the last of the top panel wraps to its own first, and Shift + Tab on its first to its own last
  inUp('.scp-down').focus();
  assert.equal(stage.key('Tab').defaultPrevented, true);
  assert.equal(document.activeElement, inUp('.scp-x'));
  assert.equal(stage.key('Tab', { shiftKey: true }).defaultPrevented, true);
  assert.equal(document.activeElement, inUp('.scp-down'));
  // a focus in neither panel goes to the first of the one on top, the later one, whichever opened first
  const outside = document.createElement('button');
  document.body.appendChild(outside);
  outside.focus();
  assert.equal(stage.key('Tab').defaultPrevented, true);
  assert.equal(document.activeElement, inUp('.scp-x'));
  // once the top one closes, the other keeps the focus inside itself again
  upper.close();
  outside.focus();
  assert.equal(stage.key('Tab').defaultPrevented, true);
  assert.equal(document.activeElement, low.querySelector('.scp-x'));
  lower.close();
  outside.focus();
  assert.equal(stage.key('Tab').defaultPrevented, false, 'with no panel open, Tab is the browser\'s');
  upper.destroy();
  lower.destroy();
});
