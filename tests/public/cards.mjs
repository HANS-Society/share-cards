// HANS's test data for the public tests: short data: values that stand for the pictures and fonts, the share records
// of the six members (SPEC.md section 2), and thirteen cards written out by hand (SPEC.md W4 to W8), one for each
// drawing in reference/. No task changes this file.
import { readFileSync } from 'node:fs';
import { members } from '../../site/data/members.js';

const APP = 'https://app.joinhans.io';
const ADDRESS = new Map();
/** A short data: value of R5's form that stands for the file at `address` (its body is the address, in base64). */
function value(address, type) {
  if (!ADDRESS.has(address)) ADDRESS.set(address, `data:${type};base64,${Buffer.from(address).toString('base64')}`);
  return ADDRESS.get(address);
}
/** The Hansian picture of a member's `image`, or the site's anonymous Hansian. */
export const picture = (image) => (image ? value(APP + image, 'image/webp')
  : value(`${APP}/assets/explore/hansian-silhouette.png`, 'image/png'));
/** A picture of `site/art/`: art('badges/builder'). */
export const art = (path) => value(`../site/art/${path}.svg`, 'image/svg+xml');
export const FONTS = Object.freeze({
  display: value(`${APP}/assets/fonts/unbounded-latin.woff2`, 'font/woff2'),
  body: value(`${APP}/assets/fonts/space-grotesk-latin.woff2`, 'font/woff2'),
});

/** A member's share record (SPEC.md R1), as a page builds it. */
export function shareOf(name) {
  const m = members.find((x) => x.name === name);
  const icon = ['founder', 'citizen'].includes(m.status) ? m.status : m.residency;
  return {
    name: m.name, hansian: m.hansian, level: m.level, residency: m.residency, status: m.status,
    testNetwork: m.testNetwork, picture: picture(m.image), levelIcon: art(`levels/level-${m.level}`),
    residencyIcon: art(`residency/${icon}`),
    badges: m.badges.map((b) => ({ id: b.id, tier: b.tier, picture: art(`badges/${b.id}`) })),
    payout: m.payout === null ? null : { ...m.payout }, rank: m.rank === null ? null : { ...m.rank },
    fonts: { ...FONTS },
  };
}

const ADA = picture('/hansians/previews/0003-50bc662af2b3.webp');
const KENJI = picture('/hansians/previews/0001-483112d39e25.webp');
const NONE = picture(null);
const common = (name, kind, pic, alt, post, test = null) => ({
  kind, name, handle: `@${name}`, picture: pic, alt, post, testNetwork: test, fonts: { ...FONTS },
});
const badge = (id, tier, label) => ({ id, tier, label, picture: art(`badges/${id}`) });
const LONG = 'a_very_long_name_020';

/** The cards of the drawings in reference/, by the drawing's name less its size. */
export const CARDS = Object.freeze({
  'ada-passport': {
    ...common('ada', 'passport', ADA, 'Passport of @ada: Hansian #0003, Level 3, Founder',
      'My passport in @hanssociety: Hansian #0003, Level 3, Founder.'),
    hansian: 'Hansian #0003', level: 'Level 3', levelIcon: art('levels/level-3'), residency: 'Founder',
    residencyIcon: art('residency/founder'),
    badges: [badge('factory-top-3', 1, 'Factory top 3 I'), badge('top-marks', 3, 'Top marks III'),
      badge('builder', 2, 'Builder II')],
    more: 0,
  },
  'ada-badge': {
    ...common('ada', 'badge', ADA, '@ada earned the Factory top 3 I badge',
      'I earned the Factory top 3 I badge in @hanssociety.'),
    kicker: 'BADGE EARNED', badge: badge('factory-top-3', 1, 'Factory top 3 I'),
  },
  'ada-payout': {
    ...common('ada', 'payout', ADA, '@ada built Passport card: graded 98, 24,500 UBAI',
      'I built Passport card in the @hanssociety Factory: graded 98, 24,500 UBAI earned.'),
    kicker: 'BUILT IN THE FACTORY', title: 'Passport card', grade: 98, ubai: '24,500 UBAI',
  },
  'ada-rank': {
    ...common('ada', 'rank', ADA, '@ada is #1 on the Factory leaderboard',
      'I\'m #1 on the @hanssociety Factory leaderboard.'),
    kicker: 'TOP 3', place: 1, board: 'Factory',
  },
  'otto99-passport': {
    ...common('otto99', 'passport', NONE, 'Passport of @otto99: Level 0, Visitor',
      'My passport in @hanssociety: Level 0, Visitor.', 'TEST NETWORK'),
    hansian: 'Your story starts here', level: 'Level 0', levelIcon: art('levels/level-0'), residency: 'Visitor',
    residencyIcon: art('residency/visitor'), badges: [], more: 0,
  },
  [`${LONG}-passport`]: {
    ...common(LONG, 'passport', NONE, `Passport of @${LONG}: Hansian #0420, Level 2, Citizen`,
      'My passport in @hanssociety: Hansian #0420, Level 2, Citizen.'),
    hansian: 'Hansian #0420', level: 'Level 2', levelIcon: art('levels/level-2'), residency: 'Citizen',
    residencyIcon: art('residency/citizen'),
    badges: [badge('society-top-3', 1, 'Society top 3 I'), badge('top-marks', 3, 'Top marks III'),
      badge('builder', 2, 'Builder II')],
    more: 9,
  },
  [`${LONG}-payout`]: {
    ...common(LONG, 'payout', NONE,
      `@${LONG} built Exact amounts: every payout to the last UBAI: graded 100, 1,000,000 UBAI`,
      'I built Exact amounts: every payout to the last UBAI in the @hanssociety Factory: graded 100, '
      + '1,000,000 UBAI earned.'),
    kicker: 'BUILT IN THE FACTORY', title: 'Exact amounts: every payout to\u2026', grade: 100,
    ubai: '1,000,000 UBAI',
  },
  'zed-rank': {
    ...common('zed', 'rank', NONE, '@zed is #57 on the Factory leaderboard',
      'I\'m #57 on the @hanssociety Factory leaderboard.'),
    kicker: 'TOP 100', place: 57, board: 'Factory',
  },
  'kenji_m-rank': {
    ...common('kenji_m', 'rank', KENJI, '@kenji_m is #3 on the HANS Society leaderboard',
      'I\'m #3 on the @hanssociety leaderboard.'),
    kicker: 'TOP 3', place: 3, board: 'HANS Society',
  },
});

/** A card of CARDS, as a new object the test may change. */
export const card = (name) => structuredClone(CARDS[name]);

/** HANS's drawing `reference/<name>.svg`, with each address turned back into the data: value that stands for it. */
export function fromReference(name) {
  let text = readFileSync(new URL(`../../reference/${name}.svg`, import.meta.url), 'utf8');
  for (const [address, v] of ADDRESS) text = text.split(address).join(v);
  return text;
}
