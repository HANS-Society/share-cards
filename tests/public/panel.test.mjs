import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeStage } from './fake-dom.mjs';
import { shareOf } from './cards.mjs';
import { mountShare, panelMarkup } from '../../site/share/panel.js';
import { cardOf, fileName, postLink } from '../../site/share/words.js';
import { drawWide } from '../../site/share/wide.js';
import { drawSquare } from '../../site/share/square.js';

// SPEC.md section 7: the panel's markup, and the panel on the stand-in page (tests/public/fake-dom.mjs).
const ALL = ['passport', 'badge', 'payout', 'rank'];
const LINK = 'https://app.joinhans.io/@ada';
const SRC = 'data:image/svg+xml;charset=utf-8,';
const flush = () => new Promise((resolve) => { setImmediate(resolve); });

/** A page with the page's own Share button, focused, and a mounted panel. */
function page(options) {
  const { document, window, stage } = makeStage(options);
  const share = document.createElement('button');
  document.body.appendChild(share);
  stage.focus(share);
  const panel = mountShare({ document, window });
  const root = () => stage.all(document.body, 'div').find((e) => e.classList.contains('scp')) ?? null;
  const q = (selector) => root().querySelector(selector);
  return { document, window, stage, share, panel, root, q };
}

test('P1, P2: the panel\'s markup, from closed sets only', () => {
  const view = { id: 'scp-1', kinds: ALL, kind: 'passport', size: 'wide' };
  const markup = panelMarkup(view);
  assert.ok(markup.startsWith('<div class="scp-backdrop" data-act="close"></div><div class="scp-sheet" role="dialog" '
    + 'aria-modal="true" aria-label="Share" id="scp-1"><button class="scp-x" type="button" aria-label="Close" '
    + 'data-act="close"><svg viewBox="0 0 24 24" aria-hidden="true"'), markup.slice(0, 200));
  assert.ok(markup.includes('<img class="scp-img" alt="" width="1200" height="630">'));
  assert.ok(markup.includes('<button class="scp-kind" type="button" aria-pressed="true" data-kind="passport">'
    + 'Passport</button><button class="scp-kind" type="button" aria-pressed="false" data-kind="badge">Badge</button>'));
  assert.ok(markup.endsWith('<span>Download PNG</span></button></div><p class="scp-said" role="status"></p></div>'));
  const square = panelMarkup({ id: 'scp-22', kinds: ['passport'], kind: 'passport', size: 'square' });
  assert.ok(square.includes('width="1080" height="1080"'));
  assert.equal(square.split('class="scp-kind"').length, 2, 'one kind, one button');
  assert.throws(() => panelMarkup(null), TypeError);
  assert.throws(() => panelMarkup({ ...view, kinds: 'passport' }), TypeError);
  assert.throws(() => panelMarkup({ ...view, id: 'x"><script>' }), RangeError);
  assert.throws(() => panelMarkup({ ...view, kinds: ['badge', 'passport'] }), RangeError);
  assert.throws(() => panelMarkup({ ...view, kinds: ['passport', 'rank', 'rank'] }), RangeError);
  assert.throws(() => panelMarkup({ ...view, kind: 'rank', kinds: ['passport'] }), RangeError);
  assert.throws(() => panelMarkup({ ...view, size: 'tall' }), RangeError);
});

test('P3: panelMarkup matches HANS\'s four hand-written panels in share/sample.html', () => {
  const html = readFileSync(new URL('../../site/share/sample.html', import.meta.url), 'utf8');
  const panels = [...html.matchAll(/<div class="scp"[^>]*data-view="([^"]*)"[^>]*>(.*?)<\/div><!-- \/scp -->/gs)];
  assert.equal(panels.length, 4, 'four panels');
  for (const [, view, markup] of panels) {
    const [id, kinds, kind, size] = view.split(' ');
    assert.equal(panelMarkup({ id, kinds: kinds.split(','), kind, size }), markup, view);
  }
});

test('P4: mounting touches nothing; P5: a refused open changes nothing', () => {
  const { stage, panel, root, document } = page();
  assert.equal(root(), null);
  assert.equal(stage.listenerCount(), 0);
  assert.equal(stage.timerCount(), 0);
  assert.throws(() => panel.open(null), TypeError);
  assert.throws(() => panel.open({ share: { ...shareOf('ada'), level: 9 }, link: LINK }), RangeError);
  assert.throws(() => panel.open({ share: shareOf('otto99'), link: LINK, kind: 'rank' }), RangeError);
  assert.throws(() => panel.open({ share: shareOf('ada'), link: 'https://evil.example/@ada' }), RangeError);
  assert.equal(root(), null);
  assert.equal(stage.listenerCount(), 0);
  assert.equal(document.body.children.length, 1, 'only the page\'s own button');
});

test('P6 to P8: the first open writes the panel, paints ada\'s passport, and moves the focus in', () => {
  const { stage, panel, root, q, share } = page();
  const request = { share: shareOf('ada'), link: LINK };
  panel.open(request);
  assert.equal(stage.writes.length, 1);
  const id = /id="(scp-[0-9]+)"/.exec(stage.writes[0])[1];
  assert.equal(stage.writes[0], panelMarkup({ id, kinds: ALL, kind: 'passport', size: 'wide' }));
  assert.equal(root().getAttribute('class'), 'scp');
  assert.equal(root().hasAttribute('hidden'), false);
  assert.equal(root().getAttribute('data-state'), 'open');
  assert.equal(root().getAttribute('data-kind'), 'passport');
  assert.equal(root().getAttribute('data-size'), 'wide');
  const card = cardOf(request.share, { kind: 'passport' });
  assert.equal(q('.scp-img').getAttribute('src'), SRC + encodeURIComponent(drawWide(card)));
  assert.equal(q('.scp-img').getAttribute('alt'), card.alt);
  assert.equal(q('.scp-post').getAttribute('href'), postLink(card, LINK));
  assert.equal(stage.prop(q('.scp-kinds'), '--scp-n'), '4');
  assert.equal(stage.prop(q('.scp-kinds'), '--scp-k'), '0');
  assert.equal(stage.prop(q('.scp-sizes'), '--scp-k'), '0');
  assert.equal(q('.scp-down').hasAttribute('disabled'), false);
  assert.equal(stage.active, q('.scp-x'));
  assert.notEqual(stage.active, share);
});

test('P9: a kind and a size paint again, without writing the markup again', () => {
  const { stage, panel, root, q } = page();
  const share = shareOf('ada');
  panel.open({ share, link: LINK, kind: 'badge', badge: 'builder' });
  assert.equal(q('.scp-img').getAttribute('alt'), '@ada earned the Builder II badge');
  stage.click(q('[data-kind="payout"]'));
  const payout = cardOf(share, { kind: 'payout' });
  assert.equal(root().getAttribute('data-kind'), 'payout');
  assert.equal(q('[data-kind="payout"]').getAttribute('aria-pressed'), 'true');
  assert.equal(q('[data-kind="badge"]').getAttribute('aria-pressed'), 'false');
  assert.equal(stage.prop(q('.scp-kinds'), '--scp-k'), '2');
  stage.click(q('[data-size="square"]'));
  assert.equal(q('.scp-img').getAttribute('src'), SRC + encodeURIComponent(drawSquare(payout)));
  assert.equal(q('.scp-img').getAttribute('width'), '1080');
  assert.equal(root().getAttribute('data-size'), 'square');
  assert.equal(stage.prop(q('.scp-sizes'), '--scp-k'), '1');
  stage.click(q('[data-kind="badge"]'));
  assert.equal(q('.scp-img').getAttribute('alt'), '@ada earned the Builder II badge', 'the request\'s badge');
  assert.equal(stage.writes.length, 1);
});

test('P16: each load of the picture switches the turn', () => {
  const { stage, panel, q } = page();
  panel.open({ share: shareOf('mira'), link: 'https://app.joinhans.io/@mira' });
  assert.equal(q('.scp-pic').getAttribute('data-turn'), 'a');
  stage.imgLoad(q('.scp-img'));
  assert.equal(q('.scp-pic').getAttribute('data-turn'), 'b');
  stage.imgLoad(q('.scp-img'));
  assert.equal(q('.scp-pic').getAttribute('data-turn'), 'a');
});

test('P13, P14: Escape closes after 200 ms and gives the focus back; the backdrop and the X close', () => {
  const { stage, panel, root, q, share } = page();
  panel.open({ share: shareOf('ada'), link: LINK });
  const escape = stage.key('Escape');
  assert.ok(escape.defaultPrevented);
  assert.equal(root().getAttribute('data-state'), 'closing');
  assert.equal(root().hasAttribute('hidden'), false);
  assert.equal(stage.active, share);
  stage.advance(199);
  assert.equal(root().hasAttribute('hidden'), false);
  stage.advance(1);
  assert.equal(root().hasAttribute('hidden'), true);
  assert.equal(root().hasAttribute('data-state'), false);
  panel.open({ share: shareOf('ada'), link: LINK });
  stage.click(q('.scp-backdrop'));
  assert.equal(root().getAttribute('data-state'), 'closing');
  panel.open({ share: shareOf('ada'), link: LINK });
  assert.equal(stage.timerCount(), 0, 'an open in the 200 ms stops the timer');
  stage.click(q('.scp-x').querySelector('path'));
  assert.equal(root().getAttribute('data-state'), 'closing');
});

test('P13: Tab and Shift + Tab keep the focus inside', () => {
  const { stage, panel, q } = page();
  panel.open({ share: shareOf('kenji_m'), link: 'https://app.joinhans.io/@kenji_m' });
  stage.focus(q('.scp-down'));
  const tab = stage.key('Tab');
  assert.ok(tab.defaultPrevented);
  assert.equal(stage.active, q('.scp-x'));
  const back = stage.key('Tab', { shiftKey: true });
  assert.ok(back.defaultPrevented);
  assert.equal(stage.active, q('.scp-down'));
  stage.focus(q('.scp-copy'));
  assert.equal(stage.key('Tab').defaultPrevented, false, 'a Tab inside is the browser\'s');
});

test('P14, M9: with reduced motion the panel goes at once', () => {
  const { stage, panel, root } = page();
  stage.reduced = true;
  panel.open({ share: shareOf('ada'), link: LINK });
  panel.close();
  assert.equal(root().hasAttribute('hidden'), true);
  assert.equal(stage.timerCount(), 0);
});

test('P10, P12: Copy my link says so, and the message goes after 2,400 ms', async () => {
  const { stage, panel, q } = page();
  panel.open({ share: shareOf('ada'), link: LINK });
  stage.click(q('.scp-copy').querySelector('span'));
  await flush();
  assert.deepEqual(stage.copied, [LINK]);
  assert.equal(q('.scp-said').textContent, 'Link copied');
  stage.advance(2399);
  assert.equal(q('.scp-said').textContent, 'Link copied');
  stage.advance(1);
  assert.equal(q('.scp-said').textContent, '');
  stage.clipboard = 'refuse';
  stage.click(q('.scp-copy'));
  await flush();
  assert.equal(q('.scp-said').textContent, 'Copy failed');
  stage.clipboard = 'missing';
  stage.click(q('.scp-x'));
  panel.open({ share: shareOf('ada'), link: LINK });
  stage.click(q('.scp-copy'));
  await flush();
  assert.equal(q('.scp-said').textContent, 'Copy failed');
});

test('P11: Download PNG draws the picture on a canvas and saves it, named by W10', () => {
  const { stage, panel, q } = page();
  const share = shareOf('ada');
  panel.open({ share, link: LINK, kind: 'rank' });
  stage.click(q('[data-size="square"]'));
  stage.click(q('.scp-down'));
  assert.equal(q('.scp-down').getAttribute('aria-busy'), 'true');
  assert.equal(stage.pictures.length, 1);
  assert.equal(stage.pictures[0].src, q('.scp-img').getAttribute('src'));
  stage.click(q('.scp-down'));
  assert.equal(stage.pictures.length, 1, 'a press while it works does nothing');
  stage.finishPictures();
  assert.equal(stage.drawn.length, 1);
  const { canvas, args } = stage.drawn[0];
  assert.equal(canvas.width, 1080);
  assert.equal(canvas.height, 1080);
  assert.deepEqual(args.slice(1), [0, 0, 1080, 1080]);
  assert.deepEqual(stage.saved, [{ href: 'data:image/png;base64,UE5H',
    download: fileName(cardOf(share, { kind: 'rank' }), 'square') }]);
  assert.equal(q('.scp-down').hasAttribute('aria-busy'), false);
  assert.equal(q('.scp-said').textContent, 'Downloaded');
});

test('P11: a failure at any step says Download failed', () => {
  for (const how of ['error', 'no-context', 'tainted']) {
    const { stage, panel, q } = page();
    panel.open({ share: shareOf('zed'), link: 'https://app.joinhans.io/@zed' });
    if (how !== 'error') stage.canvas = how;
    stage.click(q('.scp-down'));
    stage.finishPictures(how !== 'error');
    assert.equal(q('.scp-said').textContent, 'Download failed', how);
    assert.equal(q('.scp-down').hasAttribute('aria-busy'), false, how);
    assert.deepEqual(stage.saved, [], how);
  }
});

test('P15: the picture leans towards the pointer, not for touch, and settles when it leaves', () => {
  const { stage, panel, q, share } = page();
  panel.open({ share: shareOf('ada'), link: LINK });
  stage.box(q('.scp-stage'), { left: 100, top: 50, width: 400, height: 200 });
  stage.pointTo(q('.scp-img'));
  stage.moveTo(400, 100);
  assert.equal(stage.prop(q('.scp-pic'), '--scp-tx'), '0.5');
  assert.equal(stage.prop(q('.scp-pic'), '--scp-ty'), '-0.5');
  stage.moveTo(900, 0);
  assert.equal(stage.prop(q('.scp-pic'), '--scp-tx'), '1');
  assert.equal(stage.prop(q('.scp-pic'), '--scp-ty'), '-1');
  stage.pointTo(share);
  assert.equal(stage.prop(q('.scp-pic'), '--scp-tx'), '0');
  assert.equal(stage.prop(q('.scp-pic'), '--scp-ty'), '0');
  stage.pointTo(q('.scp-img'), { pointerType: 'touch' });
  stage.moveTo(400, 100);
  assert.equal(stage.prop(q('.scp-pic'), '--scp-tx'), '0', 'no lean for touch');
});

test('P7: a second open keeps the size and the opener; one panel for each mount', () => {
  const { stage, panel, q, root, share, document } = page();
  panel.open({ share: shareOf('ada'), link: LINK });
  stage.click(q('[data-size="square"]'));
  panel.open({ share: shareOf('otto99'), link: 'https://app.joinhans.io/@otto99' });
  assert.equal(root().getAttribute('data-size'), 'square');
  assert.equal(q('.scp-kinds').children.length, 1);
  stage.key('Escape');
  assert.equal(stage.active, share);
  assert.equal(stage.all(document.body, 'div').filter((e) => e.classList.contains('scp')).length, 1);
  const ids = stage.writes.map((w) => /id="(scp-[0-9]+)"/.exec(w)[1]);
  assert.equal(new Set(ids).size, 1, 'one id for one mount');
  const second = page();
  second.panel.open({ share: shareOf('ada'), link: LINK });
  assert.notEqual(/id="(scp-[0-9]+)"/.exec(second.stage.writes[0])[1], ids[0], 'the next mount takes the next id');
});

test('P18: destroy takes every listener, timer and element away', () => {
  const { stage, panel, root } = page();
  panel.open({ share: shareOf('ada'), link: LINK });
  panel.close();
  panel.destroy();
  assert.equal(root(), null);
  assert.equal(stage.listenerCount(), 0);
  assert.equal(stage.timerCount(), 0);
  panel.open({ share: shareOf('ada'), link: LINK });
  assert.equal(root(), null, 'an open after destroy does nothing');
});
