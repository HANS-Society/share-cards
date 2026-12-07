// SC-1 builds this (tasks/SC-1.md). Keep the five exports as they are.

/** The four kinds of picture, in their order (SPEC.md W1). */
export const KINDS = Object.freeze(['passport', 'badge', 'payout', 'rank']);

const NAME = /^[a-z0-9_]{3,20}$/;
const HANSIAN = /^[0-9]{4}$/;
const RESIDENCIES = ['visitor', 'temp', 'permanent'];
const STATUSES = ['visitor', 'resident', 'citizen', 'founder'];
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;
const PICTURES = ['data:image/png;base64,', 'data:image/jpeg;base64,', 'data:image/webp;base64,',
  'data:image/svg+xml;base64,'];
const ART = 'data:image/svg+xml;base64,';
const FONT = 'data:font/woff2;base64,';
const TITLE = /^[A-Za-z0-9 .,:;'&()!?+-]{1,80}$/;
const LINK = /^https:\/\/app\.joinhans\.io\/[a-z0-9_@/-]{0,100}$/;
const ROMAN = ['', ' I', ' II', ' III'];

/** R4: each badge's name, and whether it has tiers. */
const BADGES = new Map([
  ['first-task', ['First task', false]], ['first-bug', ['First bug', false]], ['top-marks', ['Top marks', true]],
  ['builder', ['Builder', true]], ['bug-hunter', ['Bug hunter', true]], ['all-rounder', ['All-rounder', false]],
  ['guardian', ['Guardian', true]], ['on-a-roll', ['On a roll', true]], ['pioneer', ['Pioneer', false]],
  ['factory-top-3', ['Factory top 3', true]], ['society-top-3', ['Society top 3', true]],
  ['hub-voice', ['Hub voice', true]],
]);

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const isInt = (value, low, high) => Number.isInteger(value) && value >= low && value <= high;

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

/** R3 10: a title of the closed set, with no loose space and no dot that could start an address. */
function isTitle(title) {
  return TITLE.test(title) && !title.startsWith(' ') && !title.endsWith(' ') && !title.includes('  ')
    && !/\.(?! |$)/.test(title);
}

/** Section 2: R1, R2 (types), then R3 (values), every entry of a list before the next rule. */
function checkShare(share) {
  needType(isRecord(share), 'share');
  const { name, hansian, level, residency, status, testNetwork, picture, levelIcon, residencyIcon, badges, payout,
    rank, fonts } = share;
  needType(typeof name === 'string', 'name');
  needType(hansian === null || typeof hansian === 'string', 'hansian');
  needType(isNumber(level), 'level');
  needType(typeof residency === 'string', 'residency');
  needType(typeof status === 'string', 'status');
  needType(typeof testNetwork === 'boolean', 'testNetwork');
  needType(typeof picture === 'string', 'picture');
  needType(typeof levelIcon === 'string', 'levelIcon');
  needType(typeof residencyIcon === 'string', 'residencyIcon');
  needType(Array.isArray(badges), 'badges');
  needType(badges.every(isRecord), 'a badge');
  needType(badges.every((b) => typeof b.id === 'string'), 'a badge id');
  needType(badges.every((b) => isNumber(b.tier)), 'a badge tier');
  needType(badges.every((b) => typeof b.picture === 'string'), 'a badge picture');
  needType(payout === null || isRecord(payout), 'payout');
  if (payout !== null) {
    needType(typeof payout.title === 'string', 'payout title');
    needType(typeof payout.role === 'string', 'payout role');
    needType(isNumber(payout.grade), 'payout grade');
    needType(isNumber(payout.ubai), 'payout ubai');
  }
  needType(rank === null || isRecord(rank), 'rank');
  if (rank !== null) {
    needType(typeof rank.board === 'string', 'rank board');
    needType(isNumber(rank.place), 'rank place');
  }
  needType(isRecord(fonts), 'fonts');
  needType(fonts.display === null || typeof fonts.display === 'string', 'fonts.display');
  needType(fonts.body === null || typeof fonts.body === 'string', 'fonts.body');

  needValue(NAME.test(name), 'name');
  needValue(hansian === null || HANSIAN.test(hansian), 'hansian');
  needValue(isInt(level, 0, 3), 'level');
  needValue(RESIDENCIES.includes(residency), 'residency');
  needValue(STATUSES.includes(status), 'status');
  needValue(isData(picture, PICTURES, 240000), 'picture');
  needValue(isData(levelIcon, [ART], 8000), 'levelIcon');
  needValue(isData(residencyIcon, [ART], 8000), 'residencyIcon');
  needValue(badges.length <= 12, 'badge count');
  needValue(badges.every((b) => BADGES.has(b.id)), 'a badge id');
  needValue(badges.every((b) => (BADGES.get(b.id)[1] ? [1, 2, 3] : [0]).includes(b.tier)), 'a badge tier');
  needValue(new Set(badges.map((b) => b.id)).size === badges.length, 'a badge twice');
  needValue(badges.every((b) => isData(b.picture, [ART], 12000)), 'a badge picture');
  if (payout !== null) {
    needValue(isTitle(payout.title), 'payout title');
    needValue(payout.role === 'built' || payout.role === 'checked', 'payout role');
    needValue(isInt(payout.grade, 90, 100), 'payout grade');
    needValue(isInt(payout.ubai, 1, 1000000), 'payout ubai');
  }
  if (rank !== null) {
    needValue(rank.board === 'factory' || rank.board === 'society', 'rank board');
    needValue(isInt(rank.place, 1, 100), 'rank place');
  }
  needValue(fonts.display === null || isData(fonts.display, [FONT], 100000), 'fonts.display');
  needValue(fonts.body === null || isData(fonts.body, [FONT], 100000), 'fonts.body');
}

/** W2 after the check. */
function kindsAfterCheck(share) {
  return KINDS.filter((kind) => kind === 'passport' || (kind === 'badge' && share.badges.length > 0)
    || (kind === 'payout' && share.payout !== null) || (kind === 'rank' && share.rank !== null));
}

/** The kinds this member has, in KINDS order (SPEC.md W2). */
export function kindsOf(share) {
  checkShare(share);
  return kindsAfterCheck(share);
}

/** W5: a badge as a card shows it. */
function badgeOf({ id, tier, picture }) {
  return { id, tier, label: BADGES.get(id)[0] + ROMAN[tier], picture };
}

/** W7: the UBAI with a comma between each group of three digits. */
function grouped(n) {
  return String(n).replace(/\B(?=(\d{3})+$)/g, ',');
}

/** W7: the cut rule. */
function cut(title) {
  return title.length <= 32 ? title : `${title.slice(0, 31).replace(/ +$/, '')}\u2026`;
}

const WORD = { founder: 'Founder', citizen: 'Citizen', visitor: 'Visitor', temp: 'Temp Resident',
  permanent: 'Permanent Resident' };

/** The card record a drawing reads (SPEC.md W3 to W8). */
export function cardOf(share, choice) {
  checkShare(share);
  needType(isRecord(choice), 'choice');
  needType(typeof choice.kind === 'string', 'choice.kind');
  needType(choice.badge === undefined || choice.badge === null || typeof choice.badge === 'string', 'choice.badge');
  const { kind } = choice;
  needValue(KINDS.includes(kind), 'choice.kind');
  needValue(kindsAfterCheck(share).includes(kind), 'choice.kind');
  const named = kind === 'badge' && typeof choice.badge === 'string';
  needValue(!named || share.badges.some((b) => b.id === choice.badge), 'choice.badge');

  const handle = `@${share.name}`;
  const card = {
    kind, name: share.name, handle, picture: share.picture, alt: '', post: '',
    testNetwork: share.testNetwork ? 'TEST NETWORK' : null,
    fonts: { display: share.fonts.display, body: share.fonts.body },
  };
  if (kind === 'passport') {
    const word = WORD[share.status === 'founder' || share.status === 'citizen' ? share.status : share.residency];
    const level = `Level ${share.level}`;
    const facts = [share.hansian === null ? null : `Hansian #${share.hansian}`, level, word]
      .filter((f) => f !== null).join(', ');
    Object.assign(card, {
      alt: `Passport of ${handle}: ${facts}`,
      post: `My passport in @hanssociety: ${facts}.`,
      hansian: share.hansian === null ? 'Your story starts here' : `Hansian #${share.hansian}`,
      level, levelIcon: share.levelIcon, residency: word, residencyIcon: share.residencyIcon,
      badges: share.badges.slice(0, 3).map(badgeOf),
      more: Math.max(0, share.badges.length - 3),
    });
  } else if (kind === 'badge') {
    const badge = badgeOf(named ? share.badges.find((b) => b.id === choice.badge) : share.badges[0]);
    Object.assign(card, {
      alt: `${handle} earned the ${badge.label} badge`,
      post: `I earned the ${badge.label} badge in @hanssociety.`,
      kicker: 'BADGE EARNED', badge,
    });
  } else if (kind === 'payout') {
    const { title, role, grade, ubai } = share.payout;
    const amount = `${grouped(ubai)} UBAI`;
    Object.assign(card, {
      alt: `${handle} ${role} ${title}: graded ${grade}, ${amount}`,
      post: `I ${role} ${title} in the @hanssociety Factory: graded ${grade}, ${amount} earned.`,
      kicker: role === 'built' ? 'BUILT IN THE FACTORY' : 'CHECKED IN THE FACTORY',
      title: cut(title), grade, ubai: amount,
    });
  } else {
    const { board, place } = share.rank;
    const words = board === 'factory' ? 'Factory' : 'HANS Society';
    Object.assign(card, {
      alt: `${handle} is #${place} on the ${words} leaderboard`,
      post: board === 'factory' ? `I'm #${place} on the @hanssociety Factory leaderboard.`
        : `I'm #${place} on the @hanssociety leaderboard.`,
      kicker: place <= 3 ? 'TOP 3' : place <= 10 ? 'TOP 10' : 'TOP 100',
      place, board: words,
    });
  }
  return card;
}

/** The address of X's post page with the card's words and the member's link (SPEC.md W9). */
export function postLink(card, link) {
  needType(isRecord(card), 'card');
  needType(typeof card.post === 'string', 'card.post');
  needType(typeof link === 'string', 'link');
  const size = [...card.post].length;
  needValue(size >= 1 && size <= 240, 'card.post');
  needValue(LINK.test(link) && !link.slice(8).includes('//'), 'link');
  const u = new URL('https://x.com/intent/post');
  u.searchParams.set('text', card.post);
  u.searchParams.set('url', link);
  return u.href;
}

/** The name of the downloaded file (SPEC.md W10). */
export function fileName(card, size) {
  needType(isRecord(card), 'card');
  needType(typeof card.kind === 'string', 'card.kind');
  needType(typeof card.name === 'string', 'card.name');
  needType(typeof size === 'string', 'size');
  needValue(KINDS.includes(card.kind), 'card.kind');
  needValue(NAME.test(card.name), 'card.name');
  needValue(size === 'wide' || size === 'square', 'size');
  return `hans-${card.name}-${card.kind}-${size}.png`;
}
