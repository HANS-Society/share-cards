// SC-2 builds this (tasks/SC-2.md). Keep the export as it is. art.js and fit.js are HANS's: import them.

import { MARK, STARS_WIDE } from './art.js';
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
const CHIP = new Map([['Level 0', 156], ['Level 1', 156], ['Level 2', 156], ['Level 3', 156], ['Visitor', 150],
  ['Temp Resident', 238], ['Permanent Resident', 298], ['Citizen', 156], ['Founder', 170]]);
const KICKERS = {
  badge: ['BADGE EARNED'], payout: ['BUILT IN THE FACTORY', 'CHECKED IN THE FACTORY'],
  rank: ['TOP 3', 'TOP 10', 'TOP 100'],
};

const DISPLAY = 'Unbounded, sans-serif';
const BODY = 'Space Grotesk, sans-serif';
/**
 * B5, E1: with no display font handed in, the computer's own sans-serif sets the display words, and these characters
 * can be wider there than in Unbounded. Each is the widest of Arial, Verdana, Segoe UI, Tahoma, Calibri, Trebuchet MS
 * and Inter, bold, in thousandths of an em, rounded up; those fonts set every other character of WIDTHS narrower.
 */
const FALLBACK = new Map([['1', 711], ['_', 711], ['i', 342], ['j', 403], ['l', 342], ['I', 546], [' ', 342],
  ['.', 368], [',', 368], [':', 403], [';', 403], ["'", 339], ['(', 544], [')', 544], ['!', 403], ['+', 868],
  ['-', 480], [ELLIPSIS, 1049]]);

/** G11, and with the computer's own font (B5) no larger than the words fit their box at FALLBACK's widths (E1). */
function fit(card, words, box, max) {
  const size = fitSize(words, box, max);
  if (card.fonts.display !== null) return size;
  let sum = 0;
  for (const c of words) sum += Math.max(units(c), FALLBACK.get(c) ?? 0);
  return Math.min(size, Math.floor((box * 1000) / Math.max(1, sum)));
}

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
const isBadgeType = (b) => typeof b.label === 'string' && isNumber(b.tier) && typeof b.picture === 'string';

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
const caps = (id, x, y, words, extra = {}) => text(id, x, y, BODY, 18, 700, '#94C3FF', words,
  { 'letter-spacing': 3.2, ...extra });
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
    + tag('radialGradient', { id: 'sc-glow-a', gradientUnits: 'userSpaceOnUse', cx: 1020, cy: -40, r: 720 },
      stop(0, '#1F4FB8', 0.55) + stop(1, '#1F4FB8', 0))
    + tag('radialGradient', { id: 'sc-glow-b', gradientUnits: 'userSpaceOnUse', cx: -60, cy: 380, r: 600 },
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
  const panel = { x: 40, y: 104, width: 1120, height: 470, rx: 40 };
  return tag('rect', { id: 'sc-bg', width: 1200, height: 630, fill: '#02050D' })
    + tag('rect', { id: 'sc-glow-1', width: 1200, height: 630, fill: 'url(#sc-glow-a)' })
    + tag('rect', { id: 'sc-glow-2', width: 1200, height: 630, fill: 'url(#sc-glow-b)' })
    + STARS_WIDE
    + tag('rect', { id: 'sc-panel', ...panel, fill: 'url(#sc-glass)' })
    + tag('rect', { id: 'sc-panel-sheen', ...panel, fill: 'url(#sc-sheen)' })
    + tag('rect', { id: 'sc-panel-rim', x: 40.75, y: 104.75, width: 1118.5, height: 468.5, rx: 39.25, fill: 'none',
      stroke: '#CFE3FF', 'stroke-opacity': 0.26, 'stroke-width': 1.5 })
    + tag('path', { id: 'sc-panel-light', d: 'M80 104.75H1120', stroke: '#EAF3FF', 'stroke-opacity': 0.5,
      'stroke-width': 1.5 })
    + tag('g', { id: 'sc-mark-at', transform: 'translate(48 32)' }, MARK)
    + caps('sc-society', 112, 63, 'HANS SOCIETY', {})
    + text('sc-site', 1152, 610, BODY, 18, 500, '#7D90B6', 'joinhans.io', { 'text-anchor': 'end' })
    + (card.testNetwork === null ? '' : text('sc-test', 1152, 63, BODY, 16, 700, '#94C3FF', card.testNetwork,
      { 'letter-spacing': 2.4, 'text-anchor': 'end' }));
}

const CHIP_LOOK = { fill: 'url(#sc-chip)', stroke: '#CFE3FF', 'stroke-opacity': 0.28, 'stroke-width': 1.5 };

/** 6.2: a chip of the passport, at `x`. */
function chip(name, x, icon, words) {
  return tag('rect', { id: `sc-${name}-chip`, x, y: 312, width: CHIP.get(words), height: 56, rx: 28, ...CHIP_LOOK })
    + image(`sc-${name}-icon`, x + 16, 324, 32, icon)
    + text(`sc-${name}-words`, x + 58, 348, BODY, 22, 600, '#EAF3FF', words);
}

/** 6.2: the badge row. */
function badgeRow(card) {
  const [y, s, g, dy, pr, ps, mw, mh, start] = [400, 100, 28, 118, 5, 15, 76, 50, 514];
  const n = card.badges.length;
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
      + text('sc-more', x + mw / 2, 458, BODY, 22, 600, '#EAF3FF', `+${card.more}`, MIDDLE);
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
  const box = { x: 80, y: 144, width: 390, height: 390 };
  const levelX = 514;
  const residencyX = levelX + CHIP.get(card.level) + 16;
  return {
    clip: tag('clipPath', { id: 'sc-portrait-clip' }, tag('rect', { ...box, rx: 28 })),
    parts: tag('circle', { id: 'sc-portrait-halo', cx: 275, cy: 339, r: 280.8, fill: 'url(#sc-halo)' })
      + tag('rect', { id: 'sc-portrait-back', ...box, rx: 28, fill: '#0C1A3D' })
      + image('sc-portrait', 80, 144, 390, card.picture, 'sc-portrait-clip')
      + tag('rect', { id: 'sc-portrait-rim', x: 80.75, y: 144.75, width: 388.5, height: 388.5, rx: 27.25,
        fill: 'none', stroke: '#CFE3FF', 'stroke-opacity': 0.3, 'stroke-width': 1.5 })
      + display('sc-name', 514, 228, fit(card, card.handle, 606, 72), card.handle)
      + text('sc-hansian', 514, 276, BODY, 26, 500, '#94C3FF', card.hansian)
      + chip('level', levelX, card.levelIcon, card.level)
      + chip('residency', residencyX, card.residencyIcon, card.residency)
      + badgeRow(card),
  };
}

/** 6.6: the who row at `L`, `Y`. */
function who(card, L, Y) {
  const t = fit(card, card.handle, 500, 30);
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
  const at = { cx: 300, cy: 339 };
  return tag('circle', { id: 'sc-ring-halo', ...at, r: 220, fill: 'url(#sc-halo)', ...halo })
    + tag('circle', { id: 'sc-ring', ...at, r: 150, fill: '#071027', 'fill-opacity': 0.6, stroke: '#1F4FB8',
      'stroke-opacity': 0.45, 'stroke-width': 20 })
    + tag('circle', { id: 'sc-arc', ...at, r: 150, fill: 'none', stroke: 'url(#sc-ice)', 'stroke-width': 20,
      'stroke-linecap': 'round', pathLength: 100, 'stroke-dasharray': `${dash} 100`,
      transform: 'rotate(-90 300 339)' });
}

/** 6.3: a badge. */
function badge(card) {
  const { tier, label, picture } = card.badge;
  let pips = '';
  for (let j = 0; j < tier; j += 1) pips += tag('circle', { cx: 300 + (j - (tier - 1) / 2) * 22, cy: 548, r: 6 });
  const row = who(card, 560, 380);
  return {
    clip: row.clip,
    parts: tag('circle', { id: 'sc-badge-halo', cx: 300, cy: 330, r: 250, fill: 'url(#sc-halo)' })
      + image('sc-badge', 110, 140, 380, picture)
      + (tier > 0 ? tag('g', { id: 'sc-pips', fill: '#94C3FF' }, pips) : '')
      + caps('sc-kicker', 560, 226, card.kicker)
      + display('sc-label', 560, 300, fit(card, label, 560, 64), label)
      + row.parts,
  };
}

/** 6.4: a payout. */
function payout(card) {
  const three = card.grade >= 100;
  const row = who(card, 540, 418);
  return {
    clip: row.clip,
    parts: ring(card.grade)
      + display('sc-grade', 300, three ? 371 : 378, three ? 88 : 112, String(card.grade), MIDDLE)
      + caps('sc-caption', 300, 430, 'GRADE', MIDDLE)
      + caps('sc-kicker', 540, 218, card.kicker)
      + display('sc-title', 540, 292, fit(card, card.title, 580, 60), card.title)
      + display('sc-ubai', 540, 370, 48, card.ubai, {}, '#DCEBFF')
      + row.parts,
  };
}

/** 6.5: a rank. */
function rank(card) {
  const digits = String(card.place).length;
  const [y, size] = [[379, 160], [367, 128], [357, 100]][digits - 1];
  const row = who(card, 540, 418);
  return {
    clip: row.clip,
    parts: ring(100, card.place > 3 ? { opacity: 0.7 } : {})
      + display('sc-place', 300, y, size, String(card.place), MIDDLE)
      + caps('sc-caption', 300, 430, 'PLACE', MIDDLE)
      + caps('sc-kicker', 540, 218, card.kicker)
      + display('sc-board', 540, 292, 60, card.board)
      + display('sc-board-2', 540, 364, 60, 'leaderboard')
      + row.parts,
  };
}

const LAYOUTS = { passport, badge, payout, rank };

/** The wide picture, 1200 by 630, as one SVG string (SPEC.md sections 5 and 6). */
export function drawWide(card) {
  checkCard(card);
  const { clip, parts } = LAYOUTS[card.kind](card);
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">'
    + defs(card, clip) + frame(card) + parts + '</svg>';
}
