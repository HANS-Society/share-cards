// SC-V1: the flows walked on the page (SPEC.md section 9, T1 and T4), driven through the stand-in page (P17).
import assert from 'node:assert/strict';
import test from 'node:test';
import { makeStage } from '../../public/fake-dom.mjs';
import { shareOf } from '../../public/cards.mjs';
import { members } from '../../../site/data/members.js';
import { mountShare } from '../../../site/share/panel.js';
import { cardOf, fileName, kindsOf, postLink } from '../../../site/share/words.js';
import { safeSvg } from '../../../site/share/safe.js';
import { drawWide } from '../../../site/share/wide.js';
import { drawSquare } from '../../../site/share/square.js';

const SRC = 'data:image/svg+xml;charset=utf-8,';
const flush = () => new Promise((resolve) => { setImmediate(resolve); });
const linkOf = (name) => `https://app.joinhans.io/@${name}`;

function page() {
  const { document, window, stage } = makeStage();
  const opener = document.createElement('button');
  document.body.appendChild(opener);
  stage.focus(opener);
  const panel = mountShare({ document, window });
  const root = () => stage.all(document.body, 'div').find((e) => e.classList.contains('scp')) ?? null;
  const q = (selector) => root().querySelector(selector);
  return { document, stage, opener, panel, root, q };
}

test('T1, T4: every member, every kind, both sizes: the picture shown is the safe drawing, with its words', () => {
  const { stage, panel, root, q } = page();
  assert.equal(members.length, 6);
  for (const { name } of members) {
    const share = shareOf(name);
    panel.open({ share, link: linkOf(name) });
    for (const kind of kindsOf(share)) {
      stage.click(q(`.scp-kind[data-kind="${kind}"]`));
      for (const size of ['wide', 'square']) {
        stage.click(q(`.scp-size[data-size="${size}"]`));
        const card = cardOf(share, { kind });
        const svg = size === 'wide' ? drawWide(card) : drawSquare(card);
        const at = `${name} ${kind} ${size}`;
        assert.equal(safeSvg(svg), true, at);
        assert.equal(q('.scp-img').getAttribute('src'), SRC + encodeURIComponent(svg), at);
        assert.equal(q('.scp-img').getAttribute('alt'), card.alt, at);
        assert.equal(q('.scp-img').getAttribute('width'), size === 'wide' ? '1200' : '1080', at);
        assert.equal(q('.scp-post').getAttribute('href'), postLink(card, linkOf(name)), at);
        assert.equal(q('.scp-down').hasAttribute('disabled'), false, at);
        assert.equal(root().getAttribute('data-kind'), kind, at);
        assert.equal(root().getAttribute('data-size'), size, at);
      }
    }
    stage.key('Escape');
    stage.advance(200);
  }
});

test('P7, P12: a second open keeps the size and the first opener, and empties the message', async () => {
  const { stage, opener, panel, q, document } = page();
  panel.open({ share: shareOf('ada'), link: linkOf('ada'), kind: 'rank' });
  stage.click(q('.scp-size[data-size="square"]'));
  stage.click(q('.scp-copy'));
  await flush();
  assert.equal(q('.scp-said').textContent, 'Link copied');
  const other = document.createElement('button');
  document.body.appendChild(other);
  stage.focus(other);
  panel.open({ share: shareOf('zed'), link: linkOf('zed'), kind: 'badge' });
  assert.equal(q('.scp-size[data-size="square"]').getAttribute('aria-pressed'), 'true');
  assert.equal(q('.scp-img').getAttribute('width'), '1080');
  assert.equal(q('.scp-said').textContent, '');
  assert.equal(stage.timerCount(), 0);
  assert.equal(q('.scp-img').getAttribute('alt'), cardOf(shareOf('zed'), { kind: 'badge' }).alt);
  assert.equal(document.activeElement, q('.scp-x'));
  stage.key('Escape');
  assert.equal(document.activeElement, opener);
});

test('P11: the file is the card and size shown at the press, even after a kind and a size change', () => {
  const { stage, panel, q } = page();
  const share = shareOf('a_very_long_name_020');
  panel.open({ share, link: linkOf(share.name), kind: 'payout' });
  stage.click(q('.scp-down'));
  stage.click(q('.scp-kind[data-kind="rank"]'));
  stage.click(q('.scp-size[data-size="square"]'));
  assert.equal(q('.scp-down').getAttribute('aria-busy'), 'true');
  stage.click(q('.scp-down'));
  assert.equal(stage.pictures.length, 1);
  stage.finishPictures();
  assert.equal(stage.saved.length, 1);
  assert.equal(stage.saved[0].download, fileName(cardOf(share, { kind: 'payout' }), 'wide'));
  assert.equal(stage.saved[0].download, 'hans-a_very_long_name_020-payout-wide.png');
  assert.deepEqual(stage.drawn[0].args.slice(1), [0, 0, 1200, 630]);
  assert.equal(q('.scp-down').hasAttribute('aria-busy'), false);
  assert.equal(q('.scp-said').textContent, 'Downloaded');
});

test('P8, P13: the one-kind member: a single pressed pill, and Tab still keeps the focus inside', () => {
  const { stage, panel, q, document } = page();
  panel.open({ share: shareOf('otto99'), link: linkOf('otto99') });
  const kinds = q('.scp-kinds');
  assert.equal(kinds.children.length, 1);
  assert.equal(stage.prop(kinds, '--scp-n'), '1');
  assert.equal(stage.prop(kinds, '--scp-k'), '0');
  stage.click(q('.scp-kind[data-kind="passport"]'));
  assert.equal(q('.scp-kind').getAttribute('aria-pressed'), 'true');
  stage.focus(q('.scp-down'));
  assert.equal(stage.key('Tab').defaultPrevented, true);
  assert.equal(document.activeElement, q('.scp-x'));
  assert.equal(stage.key('Tab', { shiftKey: true }).defaultPrevented, true);
  assert.equal(document.activeElement, q('.scp-down'));
});
