// SC-3 builds this (tasks/SC-3.md). Keep the export as it is. art.js and fit.js are HANS's: import them.

import { MARK, STARS_SQUARE } from './art.js';
import { fitSize, units } from './fit.js';

const KINDS = ['passport', 'badge', 'payout', 'rank'];
const HANDLE = /^@[a-z0-9_]{3,20}$/;
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;
const PICTURES = ['data:image/png;base64,', 'data:image/jpeg;base64,', 'data:image/webp;base64,',
  'data:image/svg+xml;base64,'];
const ART = ['data:image/svg+xml;base64,'];
const FONT = ['data:font/woff2;base64,'];
const HANSIAN = /^(?:Hansian #[0-9]{4}|Your story starts here)$/;
const LEVEL = /^Level [0-3]$/;
const ELLIPSIS = String.fromCodePoint(0x2026);
const TITLE_SET = /^[A-Za-z0-9 .,:;'&()!?+-]*$/;
const UBAI = /^[1-9][0-9]{0,2}(?:,[0-9]{3}){0,2} UBAI$/;
const ROMAN = ['', ' I', ' II', ' III'];
/** R4's names: the badges without tiers, then those with tiers. */
const PLAIN = ['First task', 'First bug', 'All-rounder', 'Pioneer'];
const TIERED = ['Top marks', 'Builder', 'Bug hunter', 'Guardian', 'On a roll', 'Factory top 3', 'Society top 3',
  'Hub voice'];
/** 6.2: a chip's width from its words. */
const CHIP = new Map([['Level 0', 180], ['Level 1', 180], ['Level 2', 180], ['Level 3', 180], ['Visitor', 174],
  ['Temp Resident', 278], ['Permanent Resident', 348], ['Citizen', 180], ['Founder', 196]]);
const KICKERS = {
  badge: ['BADGE EARNED'], payout: ['BUILT IN THE FACTORY', 'CHECKED IN THE FACTORY'],
  rank: ['TOP 3', 'TOP 10', 'TOP 100'],
};

const DISPLAY = 'Unbounded, sans-serif';
const BODY = 'Space Grotesk, sans-serif';
/**
 * B5, E1, 6.6: with no display font handed in, the computer's own sans-serif sets the handle: on most computers
 * Helvetica, Arial or Liberation Sans, which share these bold widths (thousandths of an em, from Arial Bold). The who
 * row is then centred on them, as it is centred on Unbounded's widths when the font is handed in.
 */
const SANS = new Map(Object.entries({
  '@': 975, _: 556, 0: 556, 1: 556, 2: 556, 3: 556, 4: 556, 5: 556, 6: 556, 7: 556, 8: 556, 9: 556, a: 556, b: 611,
  c: 556, d: 611, e: 556, f: 333, g: 611, h: 611, i: 278, j: 278, k: 556, l: 278, m: 889, n: 611, o: 611, p: 611,
  q: 611, r: 389, s: 556, t: 333, u: 611, v: 556, w: 778, x: 556, y: 556, z: 500,
}));

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const isInt = (value, low, high) => Number.isInteger(value) && value >= low && value <= high;
const nullOr = (value, test) => value === null || test(value);

function needType(valid, what) {
  if (!valid) throw new TypeError('Invalid type for ' + what);
}

function needValue(valid, what) {
  if (!valid) throw new RangeError('Invalid value for ' + what);
}

/** R5: one of the `heads`, then a base64 body; the whole at most `max` characters. */
function isData(value, heads, max) {
  if (value.length > max) return false;
  const head = heads.find((h) => value.startsWith(h));
  if (head === undefined) return false;
  const body = value.slice(head.length);
  return body.length >= 4 && body.length % 4 === 0 && BASE64.test(body);
}

/** W5: a badge's tier and label as cardOf makes them. */
const isLabel = ({ tier, label }) => (tier === 0 ? PLAIN.includes(label)
  : isInt(tier, 1, 3) && TIERED.some((name) => label === name + ROMAN[tier]));

/** W7's cut title: 1 to 32 characters of R3's set, or 1 to 31 of them and the ellipsis. */
function isTitle(title) {
  const cut = title.endsWith(ELLIPSIS);
  const body = cut ? title.slice(0, -1) : title;
  return body.length >= 1 && body.length <= (cut ? 31 : 32) && TITLE_SET.test(body);
}

/** G1: the card, its types then its values. */
function checkCard(card) {
  needType(isRecord(card), 'card');
  needType(typeof card.kind === 'string', 'card.kind');
  const { kind } = card;
  needValue(KINDS.includes(kind), 'card.kind');
  needType(typeof card.handle === 'string', 'handle');
  needType(typeof card.picture === 'string', 'picture');
  needType(nullOr(card.testNetwork, (v) => typeof v === 'string'), 'testNetwork');
  needType(isRecord(card.fonts), 'fonts');
  needType(nullOr(card.fonts.display, (v) => typeof v === 'string'), 'fonts.display');
  needType(nullOr(card.fonts.body, (v) => typeof v === 'string'), 'fonts.body');
  if (kind === 'passport') {
    for (const key of ['hansian', 'level', 'residency', 'levelIcon', 'residencyIcon']) {
      needType(typeof card[key] === 'string', key);
    }
    needType(Array.isArray(card.badges), 'badges');
    needType(card.badges.every(isRecord), 'a badge');
    needType(card.badges.every((b) => typeof b.label === 'string'), 'a badge label');
    needType(card.badges.every((b) => isNumber(b.tier)), 'a badge tier');
    needType(card.badges.every((b) => typeof b.picture === 'string'), 'a badge picture');
    needType(isNumber(card.more), 'more');
  } else if (kind === 'badge') {
    needType(typeof card.kicker === 'string', 'kicker');
    needType(isRecord(card.badge), 'badge');
    needType(typeof card.badge.label === 'string', 'badge label');
    needType(isNumber(card.badge.tier), 'badge tier');
    needType(typeof card.badge.picture === 'string', 'badge picture');
  } else if (kind === 'payout') {
    for (const key of ['kicker', 'title', 'ubai']) needType(typeof card[key] === 'string', key);
    needType(isNumber(card.grade), 'grade');
  } else {
    for (const key of ['kicker', 'board']) needType(typeof card[key] === 'string', key);
    needType(isNumber(card.place), 'place');
  }

  needValue(HANDLE.test(card.handle), 'handle');
  needValue(isData(card.picture, PICTURES, 240000), 'picture');
  needValue(nullOr(card.testNetwork, (v) => v === 'TEST NETWORK'), 'testNetwork');
  needValue(nullOr(card.fonts.display, (v) => isData(v, FONT, 100000)), 'fonts.display');
  needValue(nullOr(card.fonts.body, (v) => isData(v, FONT, 100000)), 'fonts.body');
  if (kind === 'passport') {
    needValue(HANSIAN.test(card.hansian), 'hansian');
    needValue(LEVEL.test(card.level), 'level');
    needValue(['Founder', 'Citizen', 'Visitor', 'Temp Resident', 'Permanent Resident'].includes(card.residency),
      'residency');
    needValue(isData(card.levelIcon, ART, 8000), 'levelIcon');
    needValue(isData(card.residencyIcon, ART, 8000), 'residencyIcon');
    needValue(card.badges.length <= 3, 'badge count');
    needValue(card.badges.every(isLabel), 'a badge tier and label');
    needValue(card.badges.every((b) => isData(b.picture, ART, 12000)), 'a badge picture');
    needValue(isInt(card.more, 0, 9) && (card.more === 0 || card.badges.length === 3), 'more');
  } else if (kind === 'badge') {
    needValue(KICKERS.badge.includes(card.kicker), 'kicker');
    needValue(isLabel(card.badge), 'badge tier and label');
    needValue(isData(card.badge.picture, ART, 12000), 'badge picture');
  } else if (kind === 'payout') {
    needValue(KICKERS.payout.includes(card.kicker), 'kicker');
    needValue(isTitle(card.title), 'title');
    needValue(UBAI.test(card.ubai), 'ubai');
    needValue(isInt(card.grade, 90, 100), 'grade');
  } else {
    needValue(KICKERS.rank.includes(card.kicker), 'kicker');
    needValue(card.board === 'Factory' || card.board === 'HANS Society', 'board');
    needValue(isInt(card.place, 1, 100), 'place');
  }
}

/** G10: words as markup. */
const escape = (words) => words.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** One element: its attributes in order, numbers as String(n) writes them (G8), self-closed when it has no inside. */
function tag(name, attrs, inside) {
  const list = Object.entries(attrs).map(([k, v]) => ` ${k}="${String(v)}"`).join('');
  return inside === undefined ? `<${name}${list}/>` : `<${name}${list}>${inside}</${name}>`;
}

/** A text part: id, x, y, font-family, font-size, font-weight, fill, then letter-spacing and text-anchor (G7). */
function text(id, x, y, family, size, weight, fill, words, extra = {}) {
  return tag('text', { id, x, y, 'font-family': family, 'font-size': size, 'font-weight': weight, fill, ...extra },
    escape(words));
}

/** A small caps line (section 6). */
const caps = (id, x, y, words, extra = {}) => text(id, x, y, BODY, 20, 700, '#94C3FF', words,
  { 'letter-spacing': 3.6, ...extra });
const display = (id, x, y, size, words, extra = {}, fill = '#EEF4FF') => text(id, x, y, DISPLAY, size, 600, fill,
  words, extra);
const MIDDLE = { 'text-anchor': 'middle' };

/** An image part (G7). */
const image = (id, x, y, size, href, clip) => tag('image', { id, x, y, width: size, height: size,
  preserveAspectRatio: 'xMidYMid slice', ...(clip ? { 'clip-path': `url(#${clip})` } : {}), href });

const stop = (offset, colour, opacity) => tag('stop', { offset, 'stop-color': colour,
  ...(opacity === undefined ? {} : { 'stop-opacity': opacity }) });

/** G3 to G5: the fonts, the seven paints and the clip path. */
function defs(card, clip) {
  const { display: unbounded, body } = card.fonts;
  let css = '';
  if (unbounded !== null) css += `@font-face{font-family:"Unbounded";font-weight:200 900;src:url(${unbounded})}`;
  if (body !== null) css += `@font-face{font-family:"Space Grotesk";font-weight:300 700;src:url(${body})}`;
  return tag('defs', {}, (css ? tag('style', {}, css) : '')
    + tag('radialGradient', { id: 'sc-glow-a', gradientUnits: 'userSpaceOnUse', cx: 900, cy: -40, r: 820 },
      stop(0, '#1F4FB8', 0.55) + stop(1, '#1F4FB8', 0))
    + tag('radialGradient', { id: 'sc-glow-b', gradientUnits: 'userSpaceOnUse', cx: -60, cy: 560, r: 700 },
      stop(0, '#1F4FB8', 0.32) + stop(1, '#1F4FB8', 0))
    + tag('linearGradient', { id: 'sc-glass', x1: 0, y1: 0, x2: 0.35, y2: 1 },
      stop(0, '#0C1A3D', 0.92) + stop(1, '#071027', 0.92))
    + tag('radialGradient', { id: 'sc-sheen', cx: 0.5, cy: 0, r: 0.9 }, stop(0, '#EAF3FF', 0.1)
      + stop(0.62, '#EAF3FF', 0))
    + tag('radialGradient', { id: 'sc-halo', cx: 0.5, cy: 0.5, r: 0.5 }, stop(0, '#62A0FF', 0.5)
      + stop(1, '#62A0FF', 0))
    + tag('linearGradient', { id: 'sc-ice', x1: 0, y1: 0, x2: 0.6, y2: 1 }, stop(0, '#EAF3FF') + stop(0.5, '#94C3FF')
      + stop(1, '#3D7BFF'))
    + tag('linearGradient', { id: 'sc-chip', x1: 0, y1: 0, x2: 0, y2: 1 }, stop(0, '#3D7BFF', 0.18)
      + stop(1, '#1F4FB8', 0.16))
    + clip);
}

/** 6.1: the frame of every picture. */
function frame(card) {
  const panel = { x: 48, y: 124, width: 984, height: 868, rx: 48 };
  return tag('rect', { id: 'sc-bg', width: 1080, height: 1080, fill: '#02050D' })
    + tag('rect', { id: 'sc-glow-1', width: 1080, height: 1080, fill: 'url(#sc-glow-a)' })
    + tag('rect', { id: 'sc-glow-2', width: 1080, height: 1080, fill: 'url(#sc-glow-b)' })
    + STARS_SQUARE
    + tag('rect', { id: 'sc-panel', ...panel, fill: 'url(#sc-glass)' })
    + tag('rect', { id: 'sc-panel-sheen', ...panel, fill: 'url(#sc-sheen)' })
    + tag('rect', { id: 'sc-panel-rim', x: 48.75, y: 124.75, width: 982.5, height: 866.5, rx: 47.25, fill: 'none',
      stroke: '#CFE3FF', 'stroke-opacity': 0.26, 'stroke-width': 1.5 })
    + tag('path', { id: 'sc-panel-light', d: 'M96 124.75H984', stroke: '#EAF3FF', 'stroke-opacity': 0.5,
      'stroke-width': 1.5 })
    + tag('g', { id: 'sc-mark-at', transform: 'translate(56 44)' }, MARK)
    + caps('sc-society', 120, 77, 'HANS SOCIETY')
    + text('sc-site', 1024, 1044, BODY, 20, 500, '#7D90B6', 'joinhans.io', { 'text-anchor': 'end' })
    + (card.testNetwork === null ? '' : text('sc-test', 1024, 77, BODY, 18, 700, '#94C3FF', card.testNetwork,
      { 'letter-spacing': 2.8, 'text-anchor': 'end' }));
}

const CHIP_LOOK = { fill: 'url(#sc-chip)', stroke: '#CFE3FF', 'stroke-opacity': 0.28, 'stroke-width': 1.5 };

/** 6.2: a chip of the passport, at `x`. */
function chip(name, x, icon, words) {
  return tag('rect', { id: `sc-${name}-chip`, x, y: 752, width: CHIP.get(words), height: 60, rx: 30, ...CHIP_LOOK })
    + image(`sc-${name}-icon`, x + 18, 764, 36, icon)
    + text(`sc-${name}-words`, x + 66, 791, BODY, 26, 600, '#EAF3FF', words);
}

/** 6.2: the badge row, centred on 540. */
function badgeRow(card) {
  const [y, s, g, dy, pr, ps, mw, mh] = [848, 96, 32, 114, 5, 16, 80, 52];
  const n = card.badges.length;
  const k = n === 0 ? 3 : n;
  const start = 540 - (k * s + (k - 1) * g + (card.more > 0 ? g + mw : 0)) / 2;
  const slot = (i) => start + (i - 1) * (s + g);
  let row = '';
  card.badges.forEach((b, index) => {
    const i = index + 1;
    row += image(`sc-badge-${i}`, slot(i), y, s, b.picture);
    if (b.tier > 0) {
      let pips = '';
      for (let j = 0; j < b.tier; j += 1) pips += tag('circle', { cx: slot(i) + s / 2 + (j - (b.tier - 1) / 2) * ps,
        cy: y + dy, r: pr });
      row += tag('g', { id: `sc-pips-${i}`, fill: '#94C3FF' }, pips);
    }
  });
  if (card.more > 0) {
    const x = start + n * (s + g);
    row += tag('rect', { id: 'sc-more-chip', x, y: y + (s - mh) / 2, width: mw, height: mh, rx: mh / 2,
      ...CHIP_LOOK })
      + text('sc-more', x + mw / 2, 905, BODY, 26, 600, '#EAF3FF', `+${card.more}`, MIDDLE);
  }
  if (n === 0) {
    for (let i = 1; i <= 3; i += 1) {
      row += tag('circle', { id: `sc-socket-${i}`, cx: slot(i) + s / 2, cy: y + s / 2, r: s / 2 - 6, fill: 'none',
        stroke: '#5A6C92', 'stroke-width': 2, 'stroke-dasharray': '4 8', 'stroke-linecap': 'round' });
    }
  }
  return tag('g', { id: 'sc-badges' }, row);
}

/** 6.2: a passport. */
function passport(card) {
  const box = { x: 340, y: 172, width: 400, height: 400 };
  const level = CHIP.get(card.level);
  const levelX = 540 - (level + 16 + CHIP.get(card.residency)) / 2;
  const residencyX = levelX + level + 16;
  return {
    clip: tag('clipPath', { id: 'sc-portrait-clip' }, tag('rect', { ...box, rx: 32 })),
    parts: tag('circle', { id: 'sc-portrait-halo', cx: 540, cy: 372, r: 288, fill: 'url(#sc-halo)' })
      + tag('rect', { id: 'sc-portrait-back', ...box, rx: 32, fill: '#0C1A3D' })
      + image('sc-portrait', 340, 172, 400, card.picture, 'sc-portrait-clip')
      + tag('rect', { id: 'sc-portrait-rim', x: 340.75, y: 172.75, width: 398.5, height: 398.5, rx: 31.25,
        fill: 'none', stroke: '#CFE3FF', 'stroke-opacity': 0.3, 'stroke-width': 1.5 })
      + display('sc-name', 540, 664, fitSize(card.handle, 888, 80), card.handle, MIDDLE)
      + text('sc-hansian', 540, 716, BODY, 30, 500, '#94C3FF', card.hansian, MIDDLE)
      + chip('level', levelX, card.levelIcon, card.level)
      + chip('residency', residencyX, card.residencyIcon, card.residency)
      + badgeRow(card),
  };
}

/** 6.6: the who row, centred on 540, at `Y`. */
function who(card, Y) {
  const t = fitSize(card.handle, 600, 32);
  let width = units(card.handle);
  if (card.fonts.display === null) {
    width = 0;
    for (const c of card.handle) width += SANS.get(c);
  }
  const L = Math.round(540 - (64 + 16 + (t * width) / 1000) / 2);
  return {
    clip: tag('clipPath', { id: 'sc-who-clip' }, tag('circle', { cx: L + 32, cy: Y + 32, r: 32 })),
    parts: tag('circle', { id: 'sc-who-ring', cx: L + 32, cy: Y + 32, r: 35, fill: 'none', stroke: '#CFE3FF',
      'stroke-opacity': 0.35, 'stroke-width': 1.5 })
      + image('sc-who-picture', L, Y, 64, card.picture, 'sc-who-clip')
      + display('sc-who', L + 80, Math.round(Y + 32 + t * 0.36), t, card.handle),
  };
}

/** 6.4, 6.5: the ring, its halo and its arc. */
function ring(dash, halo = {}) {
  const at = { cx: 540, cy: 400 };
  return tag('circle', { id: 'sc-ring-halo', ...at, r: 260, fill: 'url(#sc-halo)', ...halo })
    + tag('circle', { id: 'sc-ring', ...at, r: 190, fill: '#071027', 'fill-opacity': 0.6, stroke: '#1F4FB8',
      'stroke-opacity': 0.45, 'stroke-width': 24 })
    + tag('circle', { id: 'sc-arc', ...at, r: 190, fill: 'none', stroke: 'url(#sc-ice)', 'stroke-width': 24,
      'stroke-linecap': 'round', pathLength: 100, 'stroke-dasharray': `${dash} 100`,
      transform: 'rotate(-90 540 400)' });
}

/** 6.3: a badge. */
function badge(card) {
  const { tier, label, picture } = card.badge;
  let pips = '';
  for (let j = 0; j < tier; j += 1) pips += tag('circle', { cx: 540 + (j - (tier - 1) / 2) * 26, cy: 700, r: 7 });
  const row = who(card, 892);
  return {
    clip: row.clip,
    parts: tag('circle', { id: 'sc-badge-halo', cx: 540, cy: 430, r: 320, fill: 'url(#sc-halo)' })
      + image('sc-badge', 300, 184, 480, picture)
      + (tier > 0 ? tag('g', { id: 'sc-pips', fill: '#94C3FF' }, pips) : '')
      + caps('sc-kicker', 540, 772, card.kicker, MIDDLE)
      + display('sc-label', 540, 852, fitSize(label, 888, 72), label, MIDDLE)
      + row.parts,
  };
}

/** 6.4: a payout. */
function payout(card) {
  const three = card.grade >= 100;
  const row = who(card, 876);
  return {
    clip: row.clip,
    parts: ring(card.grade)
      + display('sc-grade', 540, three ? 440 : 450, three ? 112 : 140, String(card.grade), MIDDLE)
      + caps('sc-caption', 540, 512, 'GRADE', MIDDLE)
      + caps('sc-kicker', 540, 680, card.kicker, MIDDLE)
      + display('sc-title', 540, 758, fitSize(card.title, 888, 64), card.title, MIDDLE)
      + display('sc-ubai', 540, 836, 52, card.ubai, MIDDLE, '#DCEBFF')
      + row.parts,
  };
}

/** 6.5: a rank. */
function rank(card) {
  const digits = String(card.place).length;
  const [y, size] = [[450, 200], [436, 160], [423, 124]][digits - 1];
  const row = who(card, 876);
  return {
    clip: row.clip,
    parts: ring(100, card.place > 3 ? { opacity: 0.7 } : {})
      + display('sc-place', 540, y, size, String(card.place), MIDDLE)
      + caps('sc-caption', 540, 512, 'PLACE', MIDDLE)
      + caps('sc-kicker', 540, 680, card.kicker, MIDDLE)
      + display('sc-board', 540, 758, 64, card.board, MIDDLE)
      + display('sc-board-2', 540, 836, 64, 'leaderboard', MIDDLE)
      + row.parts,
  };
}

const LAYOUTS = { passport, badge, payout, rank };

/** The square picture, 1080 by 1080, as one SVG string (SPEC.md sections 5 and 6). */
export function drawSquare(card) {
  checkCard(card);
  const { clip, parts } = LAYOUTS[card.kind](card);
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">'
    + defs(card, clip) + frame(card) + parts + '</svg>';
}
