# Share cards

Members of HANS earn things they want to show: their passport, a badge, a payout from the Factory, a place on a
leaderboard. HANS is giving every page a Share button. A press opens a small panel with a picture of that thing,
drawn for X and Telegram, and three actions: Share on X, Copy my link and Download PNG. The picture is drawn in the
browser from data the page hands in, as one self-contained SVG. The panel must feel alive: the picture turns in when
the kind changes, leans towards the pointer, and a light sweeps across it once.

Five pieces, one task each:

- SC-1, `site/share/words.js` and `site/share/safe.js`: the words of a picture, the post for X, the file name, and the
  check that a picture is safe to show (sections 2 to 4);
- SC-2, `site/share/wide.js`: the four wide pictures, 1200 by 630 (sections 5 and 6);
- SC-3, `site/share/square.js`: the four square pictures, 1080 by 1080 (sections 5 and 6);
- SC-4, `site/share/panel.css`: the panel's look and motion (section 8);
- SC-5, `site/share/panel.js`: the panel on a page, from the four others (section 7).

SC-1 to SC-4 are built at the same time. SC-5 opens when all four are merged.

You work in `site/`, a small page that lists six members, each with the page's own Share button. To see it, look at
the page (the task file's step 5 says how to open it): `/site/`. Until `panel.js` is built the page says so;
`/site/share/sample.html` shows the panel written out by hand, in four states, so the look can be built first.
`reference/` holds HANS's own drawings of the pictures; open one on its own, for example
`/reference/ada-passport-wide.svg`. After each merge, a live copy of `main` is at
https://hans-society.github.io/share-cards/site/, for people to look at and for the address in a finding.

## 1. The page and the common rules

B1. The files, and who changes them:

| File | What it is | Changed by |
|---|---|---|
| `site/index.html`, `site/demo.js`, `site/kit/page.css` | the page (B4) | nobody |
| `site/kit/tokens.css` | the kit's tokens (K3) | nobody |
| `site/data/members.js`, `site/data/pictures.js` | six invented members, and the page's own loading (B3, B5) | nobody |
| `site/share/art.js`, `site/share/fit.js` | the star field and the mark (A1 to A3), the width table (L1 to L3) | nobody |
| `site/share/sample.html`, `site/share/sample.js` | the panel written out by hand (P3) | nobody |
| `site/art/` | badge-art's pictures, the level and residency icons, the mark, a silhouette (B2) | nobody |
| `reference/` | HANS's drawings of thirteen pictures (section 6) | nobody |
| `tests/public/` | the public tests, `svg.mjs`, `cards.mjs` and the stand-in page `fake-dom.mjs` (P17) | nobody |
| `site/share/words.js`, `site/share/safe.js` | the words, the post, the file name, the safety check | SC-1 |
| `site/share/wide.js` | the wide pictures | SC-2 |
| `site/share/square.js` | the square pictures | SC-3 |
| `site/share/panel.css` | the panel's look and motion | SC-4 |
| `site/share/panel.js` | the panel on a page | SC-5 |

Each build task also adds its own tests in `tests/unit/` (its brief names the file). The files in `site/share/` that a
task builds start as stubs: keep their exports as they are.

B2. The art in `site/art/` is HANS's own. The twelve `art/badges/<id>.svg` are the graded badge pictures (each a calm
loop of motion in a 48 by 48 box). `art/levels/level-0.svg` to `level-3.svg` and the five
`art/residency/<icon>.svg` (`visitor`, `temp`, `permanent`, `citizen`, `founder`) are the level and residency icons.
`art/hans-mark.svg` is the HANS mark. `art/silhouette.svg` is a stand-in, labelled as one: the page uses it only when
the site's anonymous Hansian picture cannot load (B5).

B3. `site/data/members.js` exports `members`: six invented members, one for each state a picture must show. Each is a
passport card's member (`name`, `hansian`, `image`, `level`, `residency`, `status`, `badges`, `testNetwork`) with two
more fields: `payout` (`{ title, role, grade, ubai }` or `null`) and `rank` (`{ board, place }` or `null`).

B4. `site/demo.js` builds the list. When `panel.js` is built it calls `mountShare()` once. Each member's row has the
page's own Share button, which calls `open({ share, link })`, and up to four badge buttons, each of which calls
`open({ share, link, kind: 'badge', badge: id })`. `link` is a stand-in for the member's profile link,
`https://app.joinhans.io/@<name>`, until HANS makes profile links; the page says so. Until `panel.js` is built, the
status line says so and links to `share/sample.html`.

B5. Pictures and fonts. The share modules never load anything: the page hands every picture and font in as a `data:`
value (R5). `site/data/pictures.js` is the page's own helper that does this: it loads the member's Hansian picture
from https://app.joinhans.io (the site's anonymous Hansian picture for a member without one), the badge and icon
pictures from `site/art/`, and the kit's two fonts, Unbounded for display and Space Grotesk for text, from
https://app.joinhans.io. A font that cannot load is handed in as `null`, and the picture then uses the computer's own
font. `kit/page.css` loads the same two fonts for the page and the sample.

B6. A line of code is at most 120 characters long (the gate checks every line of every file a task changes).

B7. The common rules of `words.js`, `safe.js`, `wide.js`, `square.js` and of `panelMarkup` in `panel.js`:

- a. Each function checks its rules in the order this spec lists them, and when more than one is broken, the first
  decides what is thrown. A rule about the entries of a list is checked for every entry before the next rule is
  checked for any.
- b. A wrong type throws a `TypeError`; a refused value throws a `RangeError`. The message is not part of this spec.
- c. Pure: the same arguments give the same answer, the arguments are left as they were, and the answer is new (it
  shares no object with the arguments). No clock, no randomness, no `document` and no `window`.
- d. A record is an object that is not `null` and not an array. A number is a `number` that is finite: `NaN` and the
  infinities are a wrong type. An integer is a number with no fraction.
- e. The data is what `JSON.parse` gives. Other kinds of values (a function, a class instance, a getter, a `Map`) are
  not specified, and what happens with them is not a finding.
- f. Keys the spec does not name are ignored. A named key that is missing is a wrong type, unless the spec says it is
  optional.

B8. Nothing leaves and nothing stays. No module in `site/share/` makes a network call, uses storage or cookies,
changes the page's address or history, writes to the console, or runs text as code (`eval`, `Function`, a string
timer). The page hands data in; what goes out is only what a member presses: X's post page in a new tab, the link on
the clipboard, the PNG file.

B9. Everything a module writes as markup or as a picture comes from values it has checked and from the closed sets of
this spec. The only free words that reach a picture are a payout's title, and that title is HANS's own: the title of
the Factory competition the member built or checked, never words a member writes. It is still checked by R3 and
escaped by G10.

## 2. The share record

The record a page hands in for one member: `{ name, hansian, level, residency, status, testNetwork, picture,
levelIcon, residencyIcon, badges, payout, rank, fonts }`.

R1. `share` is a record, or `TypeError`.

R2. Types, in this order, each a `TypeError`:

1. `name` is a string;
2. `hansian` is `null` or a string;
3. `level` is a number;
4. `residency` is a string;
5. `status` is a string;
6. `testNetwork` is a boolean;
7. `picture` is a string;
8. `levelIcon` is a string;
9. `residencyIcon` is a string;
10. `badges` is an array; every entry is a record; every entry's `id` is a string; every entry's `tier` is a number;
    every entry's `picture` is a string;
11. `payout` is `null` or a record; when a record, its `title` is a string, its `role` a string, its `grade` a number
    and its `ubai` a number;
12. `rank` is `null` or a record; when a record, its `board` is a string and its `place` a number;
13. `fonts` is a record; its `display` is `null` or a string; its `body` is `null` or a string.

R3. Values, in this order, each a `RangeError`:

1. `name` matches `/^[a-z0-9_]{3,20}$/`;
2. `hansian` is `null` or four digits (`/^[0-9]{4}$/`);
3. `level` is an integer from 0 to 3;
4. `residency` is `visitor`, `temp` or `permanent`;
5. `status` is `visitor`, `resident`, `citizen` or `founder`;
6. `picture` is a picture value (R5) of at most 240,000 characters;
7. `levelIcon` is an art value (R5) of at most 8,000 characters;
8. `residencyIcon` is an art value of at most 8,000 characters;
9. `badges` has at most 12 entries; every `id` is one of R4's; every `tier` is 0 for a badge without tiers and 1, 2
   or 3 for one with tiers; no `id` comes twice; every `picture` is an art value of at most 12,000 characters;
10. when `payout` is a record: its `title` is 1 to 80 characters, each a letter `A` to `Z` or `a` to `z`, a digit, a
    space or one of `. , : ; ' & ( ) ! ? + -`, with no space at either end and no two spaces in a row, and a `.`
    is followed by a space or ends the title (so no bare address in a post can become a link); its `role` is
    `built` or `checked`; its `grade` is an integer from 90 to 100; its `ubai` is an integer from 1 to 1,000,000;
11. when `rank` is a record: its `board` is `factory` or `society`; its `place` is an integer from 1 to 100;
12. `fonts.display` is `null` or a font value (R5) of at most 100,000 characters; so is `fonts.body`.

The badges are already in the order to show.

R4. The twelve badges (the passport card's):

| `id` | name | tiers |
|---|---|---|
| `first-task` | First task | no |
| `first-bug` | First bug | no |
| `top-marks` | Top marks | yes |
| `builder` | Builder | yes |
| `bug-hunter` | Bug hunter | yes |
| `all-rounder` | All-rounder | no |
| `guardian` | Guardian | yes |
| `on-a-roll` | On a roll | yes |
| `pioneer` | Pioneer | no |
| `factory-top-3` | Factory top 3 | yes |
| `society-top-3` | Society top 3 | yes |
| `hub-voice` | Hub voice | yes |

R5. The three forms of a `data:` value. The body is base64: only `A` to `Z`, `a` to `z`, `0` to `9`, `+` and `/`, then
at most two `=` at its very end; at least 4 characters, and a multiple of 4.

- a picture value: `data:image/png;base64,`, `data:image/jpeg;base64,`, `data:image/webp;base64,` or
  `data:image/svg+xml;base64,`, then the body;
- an art value: `data:image/svg+xml;base64,`, then the body;
- a font value: `data:font/woff2;base64,`, then the body.

## 3. The words: `site/share/words.js` (SC-1)

W1. `KINDS` is the frozen array `['passport', 'badge', 'payout', 'rank']`, the four kinds of picture in their order.

W2. `kindsOf(share)` checks section 2, then gives a new array of the kinds this member has, in `KINDS` order:
`passport` always; `badge` when `badges` is not empty; `payout` when `payout` is not `null`; `rank` when `rank` is
not `null`.

W3. `cardOf(share, choice)` gives the card: the record a drawing reads. It checks, in this order:

1. section 2, all of it;
2. `choice` is a record, `TypeError`;
3. `choice.kind` is a string, `TypeError`;
4. `choice.badge` is missing, `undefined`, `null` or a string, `TypeError`;
5. `choice.kind` is one of `KINDS`, `RangeError`;
6. `choice.kind` is one of `kindsOf(share)`, `RangeError`;
7. when `choice.kind` is `badge` and `choice.badge` is a string, it is the `id` of one of the member's badges,
   `RangeError`. For another kind, `choice.badge` is checked only by step 4; its value is never compared with the
   badges.

W4. Every card has these fields, then those of its kind (W5 to W8):

| Field | Value |
|---|---|
| `kind` | `choice.kind` |
| `name` | `share.name` |
| `handle` | `@` then the name: `@ada` |
| `picture` | `share.picture` |
| `alt` | the picture's words for a screen reader (W5 to W8) |
| `post` | the words of the post on X (W5 to W8) |
| `testNetwork` | `'TEST NETWORK'` when `share.testNetwork`, else `null` |
| `fonts` | a new record `{ display, body }` with `share.fonts`' two values |

W5. A `passport` card. The residency word comes from `status` when it is `founder` or `citizen`, else from
`residency`: `founder` gives `Founder`, `citizen` `Citizen`, `visitor` `Visitor`, `temp` `Temp Resident` and
`permanent` `Permanent Resident`. The facts are `Hansian #0003` (left out when `hansian` is `null`), `Level 3` and the
residency word, joined with `, `.

| Field | Value |
|---|---|
| `hansian` | `Hansian #0003`, or `Your story starts here` when `hansian` is `null` |
| `level` | `Level 3` |
| `levelIcon` | `share.levelIcon` |
| `residency` | the residency word |
| `residencyIcon` | `share.residencyIcon` |
| `badges` | the first three badges, each a new record `{ id, tier, label, picture }` |
| `more` | how many badges are left out: the count less 3, and never below 0 |
| `alt` | `Passport of @ada: Hansian #0003, Level 3, Founder` (the facts) |
| `post` | `My passport in @hanssociety: Hansian #0003, Level 3, Founder.` (the facts, then a full stop) |

A badge's `label` is its name, then for a tier of 1, 2 or 3 a space and `I`, `II` or `III`: `Top marks III`,
`First bug`.

W6. A `badge` card shows one badge: the one `choice.badge` names, or the member's first badge when it is missing,
`undefined` or `null`.

| Field | Value |
|---|---|
| `kicker` | `BADGE EARNED` |
| `badge` | a new record `{ id, tier, label, picture }` |
| `alt` | `@ada earned the Factory top 3 I badge` |
| `post` | `I earned the Factory top 3 I badge in @hanssociety.` |

W7. A `payout` card. The UBAI is written with a comma between each group of three digits.

| Field | Value |
|---|---|
| `kicker` | `BUILT IN THE FACTORY` for `role` `built`, `CHECKED IN THE FACTORY` for `checked` |
| `title` | the title, cut (below) |
| `grade` | the grade, a number |
| `ubai` | `24,500 UBAI` |
| `alt` | `@ada built Passport card: graded 98, 24,500 UBAI` (the whole title; `checked` for that role) |
| `post` | `I built Passport card in the @hanssociety Factory: graded 98, 24,500 UBAI earned.` (the whole title) |

The cut rule: a title of at most 32 characters stays as it is. A longer one keeps its first 31 characters, loses the
spaces at their end, and gets the ellipsis `…` (U+2026): `Exact amounts: every payout to the last UBAI` becomes
`Exact amounts: every payout to…`.

W8. A `rank` card. The board's words are `Factory` for `factory` and `HANS Society` for `society`.

| Field | Value |
|---|---|
| `kicker` | `TOP 3` for a place of 1 to 3, `TOP 10` for 4 to 10, `TOP 100` for 11 to 100 |
| `place` | the place, a number |
| `board` | the board's words |
| `alt` | `@ada is #1 on the Factory leaderboard`, `@kenji_m is #3 on the HANS Society leaderboard` |
| `post` | `I'm #1 on the @hanssociety Factory leaderboard.`, `I'm #3 on the @hanssociety leaderboard.` |

The post names the board only for `factory`: `society` gives `I'm #3 on the @hanssociety leaderboard.`

A post never names the member's own `@name`: X would read it as a mention. It names `@hanssociety`, HANS's account.

W9. `postLink(card, link)` gives the address of X's post page with the card's post and the member's link. It checks:

1. `card` is a record, `TypeError`;
2. `card.post` is a string, `TypeError`;
3. `link` is a string, `TypeError`;
4. `card.post` is 1 to 240 characters, `RangeError`;
5. `link` matches `/^https:\/\/app\.joinhans\.io\/[a-z0-9_@/-]{0,100}$/` and has no `//` after `https://`,
   `RangeError`.

It gives what this gives:

```js
const u = new URL('https://x.com/intent/post');
u.searchParams.set('text', card.post);
u.searchParams.set('url', link);
return u.href;
```

For ada's passport it starts `https://x.com/intent/post?text=My+passport+in+%40hanssociety%3A+Hansian+%230003`,
then the rest of the post and `&url=`, then the link with its `:`, `/` and `@` written `%3A`, `%2F` and `%40`.

W10. `fileName(card, size)` gives the name of the downloaded file. It checks:

1. `card` is a record, `TypeError`;
2. `card.kind` is a string, `TypeError`;
3. `card.name` is a string, `TypeError`;
4. `size` is a string, `TypeError`;
5. `card.kind` is one of `KINDS`, `RangeError`;
6. `card.name` matches `/^[a-z0-9_]{3,20}$/`, `RangeError`;
7. `size` is `wide` or `square`, `RangeError`.

It gives `hans-<name>-<kind>-<size>.png`: `hans-ada-passport-wide.png`.

W11. `KINDS`, `kindsOf`, `cardOf`, `postLink` and `fileName` are the five exports of `words.js`; it may have no others.

## 4. The safety check: `site/share/safe.js` (SC-1)

`safeSvg(text)` says whether a text is a picture the panel may show and a member may post. It never throws: for any
value it gives `true` or `false`. It gives `true` only when every rule below holds. The rules are strict on purpose:
the drawings of section 6 meet them, and a picture that does not is never shown.

S1. `text` is a string of at most 800,000 characters.

S2. It starts with `<svg xmlns="http://www.w3.org/2000/svg" ` (with that one space at the end) and ends with
`</svg>`. Nothing comes before or after, not even a space or a line break.

S3. It is made only of tags and the text between them. A tag is `<name>`, `<name/>` or `</name>`, where `name` is a
letter then letters and digits, and an opening tag may hold attributes, each written as one space, a name (a letter,
then letters, digits and `-`), `="`, a value with no `"` and no `<`, and `"`. Nothing else is a tag: no comment, no
`<!`, no `<?`, no space before `>` or `/>`, no attribute without a value.

S4. Elements: only `svg`, `defs`, `style`, `g`, `rect`, `circle`, `ellipse`, `line`, `path`, `text`, `tspan`,
`image`, `linearGradient`, `radialGradient`, `stop`, `clipPath`, `filter` and `feGaussianBlur`.

S5. Attributes: only `xmlns`, `width`, `height`, `viewBox`, `id`, `x`, `y`, `x1`, `y1`, `x2`, `y2`, `cx`, `cy`, `r`,
`rx`, `ry`, `fx`, `fy`, `d`, `transform`, `fill`, `fill-opacity`, `fill-rule`, `stroke`, `stroke-opacity`,
`stroke-width`, `stroke-linecap`, `stroke-linejoin`, `stroke-dasharray`, `stroke-dashoffset`, `opacity`, `offset`,
`stop-color`, `stop-opacity`, `gradientUnits`, `gradientTransform`, `clip-path`, `clipPathUnits`, `filter`,
`stdDeviation`, `font-family`, `font-size`, `font-weight`, `letter-spacing`, `text-anchor`, `href`,
`preserveAspectRatio` and `pathLength`. None comes twice on one element.

S6. One root: the first tag opens `svg`, it carries `xmlns`, and its closing tag is the last. No other element is an
`svg`, and no other carries `xmlns`. Every element that opens closes, in order.

S7. Text between tags stands only inside `text`, `tspan` and `style`; elsewhere only spaces, tabs and line breaks may
stand between tags. No text and no attribute value holds `>`. Outside `style`, `&` appears only as the start of
`&amp;`, `&lt;`, `&gt;`, `&quot;` or `&#39;`.

S8. At most one `style` element, a direct child of `defs`, not written `<style/>`. Its text is one or two rules,
nothing between or around them, each exactly
`@font-face{font-family:"Unbounded";font-weight:200 900;src:url(<font value>)}` or
`@font-face{font-family:"Space Grotesk";font-weight:300 700;src:url(<font value>)}`, with a font value of R5; the
Unbounded one first when there are two, and never the same family twice.

S9. `href` is only on `image`, and every `image` has one, whose value is a picture value of R5. `safeSvg` never
looks inside a picture value, even a `data:image/svg+xml` one: shown in the panel or drawn on a canvas, such a
picture runs nothing and loads nothing, and the picture HANS later makes on its server checks it itself.

S10. Every `id` matches `/^sc-[a-z0-9-]{1,40}$/`, and no `id` comes twice.

S11. No attribute value but `href` and `xmlns` holds `data:`, `javascript:` (in any case) or `//`. In an attribute
value, every `url(`, in any case, is written `url(#<id>)` in lower case, naming an `id` the text has. No attribute
value holds `\`.

S12. `safeSvg` is the one export of `safe.js`, and it is pure (B7c). It never throws.

## 5. The drawings: what both sizes share (SC-2, SC-3)

`drawWide(card)` (`site/share/wide.js`) and `drawSquare(card)` (`site/share/square.js`) each give one picture as one
SVG string. Each is the one export of its file. They read a card as `cardOf` gives it (W4 to W8), but they are built
at the same time as `words.js`, so they check what they read themselves (G1) and never import `words.js`. They import
HANS's `art.js` and `fit.js`.

A1. `STARS_WIDE` (in `site/share/art.js`) is the star field of a wide picture: one `g` element with the id `sc-stars`
holding the stars, as a string.

A2. `STARS_SQUARE` is the same for a square picture.

A3. `MARK` is the HANS mark in a 48 by 48 box: one `g` element with the id `sc-mark`, as a string.

L1. `WIDTHS` (in `site/share/fit.js`) holds Unbounded's width at weight 600, in thousandths of an em, for every
character a name or a title may hold. `WIDEST` is the widest of them.

L2. `units(text)` is the sum of the widths of `text`'s characters (`WIDEST` for one the table does not hold).

L3. `fitSize(text, box, max)` is the largest whole font size, at most `max`, at which `text` fits a line `box` units
long. A text that is set with `fitSize` never leaves its box, whatever the name or title, and nothing measures a DOM.

G1. What a drawing checks, in this order, before it writes anything:

1. `card` is a record, `TypeError`;
2. `card.kind` is a string, `TypeError`;
3. `card.kind` is one of `passport`, `badge`, `payout` and `rank`, `RangeError`;
4. types, each a `TypeError`: `handle` and `picture` are strings; `testNetwork` is `null` or a string; `fonts` is a
   record whose `display` and `body` are each `null` or a string; then for a `passport`, `hansian`, `level`,
   `residency`, `levelIcon` and `residencyIcon` are strings, `badges` is an array, every entry is a record, every
   entry's `label` is a string, `tier` a number and `picture` a string, and `more` is a number; for a `badge`,
   `kicker` is a string and `badge` a record whose `label` is a string, `tier` a number and `picture` a string; for a
   `payout`, `kicker`, `title` and `ubai` are strings and `grade` a number; for a `rank`, `kicker` and `board` are
   strings and `place` a number;
5. values, each a `RangeError`: `handle` matches `/^@[a-z0-9_]{3,20}$/`; `picture` is a picture value of at most
   240,000 characters; `testNetwork` is `null` or `TEST NETWORK`; `fonts.display` and `fonts.body` are each `null`
   or a font value of at most 100,000 characters; then for a `passport`: `hansian` is `Hansian #` and four digits or
   `Your story starts here`; `level` is `Level 0` to `Level 3`; `residency` is one of W5's five words; `levelIcon`
   and `residencyIcon` are art values of at most 8,000 characters; `badges` has at most 3 entries; every badge's
   `tier` and `label` are as W5 makes them (`tier` 0 with the bare name of a badge without tiers, or 1 to 3 with its
   numeral for one with tiers); every badge's `picture` is an art value of at most 12,000 characters; `more` is an
   integer from 0 to 9, and 0 unless `badges` has 3 entries; for a `badge`: `kicker` is `BADGE EARNED`, and `badge`'s `tier`, `label` and `picture` are as
   for a passport's badge; for a `payout`: `kicker` is one of W7's two, `title` is 1 to 32 characters of R3's set
   or 1 to 31 of them and `…`, `ubai` matches `/^[1-9][0-9]{0,2}(?:,[0-9]{3}){0,2} UBAI$/`, and `grade` is an
   integer from 90 to 100; for a `rank`: `kicker` is one of W8's three, `board` is `Factory` or `HANS Society`, and
   `place` is an integer from 1 to 100.

Other fields (`name`, `alt`, `post`, a badge's `id`) are not read.

G2. The picture is `<svg xmlns="http://www.w3.org/2000/svg" width="W" height="H" viewBox="0 0 W H">`, then `defs`
(G3), then the parts of section 6 in their order, then `</svg>`. Wide is 1200 by 630, square 1080 by 1080. Nothing
stands between two tags, not even a space or a line break.

G3. `defs` holds, in this order: the `style` of G5 when the card brings a font; the seven paints of G4; one clip path,
`sc-portrait-clip` for a passport and `sc-who-clip` for the other kinds (section 6).

G4. The seven paints, the same in every picture except the glows' place and size:

| `id` | Element and attributes | Its stops (`offset`, `stop-color`, `stop-opacity`) |
|---|---|---|
| `sc-glow-a` | `radialGradient`, `gradientUnits="userSpaceOnUse"`, `cx`, `cy`, `r`: wide 1020, -40, 720; square 900, -40, 820 | 0 `#1F4FB8` 0.55; 1 `#1F4FB8` 0 |
| `sc-glow-b` | the same; wide -60, 380, 600; square -60, 560, 700 | 0 `#1F4FB8` 0.32; 1 `#1F4FB8` 0 |
| `sc-glass` | `linearGradient`, `x1="0" y1="0" x2="0.35" y2="1"` | 0 `#0C1A3D` 0.92; 1 `#071027` 0.92 |
| `sc-sheen` | `radialGradient`, `cx="0.5" cy="0" r="0.9"` | 0 `#EAF3FF` 0.1; 0.62 `#EAF3FF` 0 |
| `sc-halo` | `radialGradient`, `cx="0.5" cy="0.5" r="0.5"` | 0 `#62A0FF` 0.5; 1 `#62A0FF` 0 |
| `sc-ice` | `linearGradient`, `x1="0" y1="0" x2="0.6" y2="1"` | 0 `#EAF3FF`; 0.5 `#94C3FF`; 1 `#3D7BFF` (no `stop-opacity`) |
| `sc-chip` | `linearGradient`, `x1="0" y1="0" x2="0" y2="1"` | 0 `#3D7BFF` 0.18; 1 `#1F4FB8` 0.16 |

Each stop is a `stop` element with exactly those attributes.

G5. The fonts. When `card.fonts.display` is not `null`, the `style` holds
`@font-face{font-family:"Unbounded";font-weight:200 900;src:url(<display>)}`; when `card.fonts.body` is not `null`,
it then holds `@font-face{font-family:"Space Grotesk";font-weight:300 700;src:url(<body>)}`. When both are `null`
there is no `style`. Display text is set in `Unbounded, sans-serif` and body text in `Space Grotesk, sans-serif`.

G6. The colours are the kit's, written as these hex values, upper case:

| Token | Hex | Token | Hex |
|---|---|---|---|
| `--hv-bg` | `#02050D` | `--hv-ice` | `#CFE3FF` |
| `--hv-navy` | `#071027` | `--hv-ice2` | `#EAF3FF` |
| `--hv-navy2` | `#0C1A3D` | `--hv-paper` | `#EEF4FF` |
| `--hv-royal` | `#1F4FB8` | `--hv-dim` | `#7D90B6` |
| `--hv-azure` | `#3D7BFF` | `--hv-faint` | `#5A6C92` |
| `--hv-blue` | `#62A0FF` | `--hv-amount` | `#DCEBFF` |
| `--hv-sky` | `#94C3FF` | stars only | `#FFFFFF` |

Every `fill`, `stroke` and `stop-color` is one of them, `none`, or `url(#…)` naming a paint of G4.

G7. A part. Section 6 gives each part's element, `id` and attributes. A part has exactly those attributes and no
others; their order inside the tag is free. A `text` part's attributes are `id`, `x`, `y`, `font-family`,
`font-size`, `font-weight`, `fill`, then `letter-spacing` and `text-anchor` only where the table gives them (no
`text-anchor` means the text starts at `x`). An `image` part's are `id`, `x`, `y`, `width`, `height`,
`preserveAspectRatio="xMidYMid slice"`, `clip-path` only where the table gives it, and `href`.

G8. Numbers are written as JavaScript's `String(n)` writes them: `104.75`, `0.5`, `-40`, never `.5` or `40.0`.

G9. Order. The parts stand in the order of section 6's tables, as children of the root, except where a table puts
them inside a group. A part has children only where its row says so. Nothing else is drawn.

G10. The words of a `text` part are the card's, escaped: `&` as `&amp;`, `<` as `&lt;`, `>` as `&gt;`, `"` as
`&quot;` and `'` as `&#39;`. A title `R&D: Tom's tools` is written `R&amp;D: Tom&#39;s tools`.

G11. The fit. Where a table says "fit in B, at most M", the font size is `fitSize(words, B, M)` (L3). `fitSize`
measures the card's words before G10's escaping.

G12. The picture passes `safeSvg` (section 4), and it is the same string every time for the same card. A drawing is
pure (B7c).

## 6. The eight layouts (SC-2 wide, SC-3 square)

HANS's drawings in `reference/` are the target, picture by picture. Each is what `drawWide` or `drawSquare` gives for
that card, except that the pictures and fonts are written as addresses (so the file opens on its own) where the
drawing has the `data:` values the page hands in:

| `reference/` | The card |
|---|---|
| `ada-passport-wide.svg`, `ada-passport-square.svg` | ada's passport: three badges |
| `ada-badge-wide.svg`, `ada-badge-square.svg` | ada's first badge, Factory top 3 I |
| `ada-payout-wide.svg`, `ada-payout-square.svg` | ada built Passport card, graded 98 |
| `ada-rank-wide.svg`, `ada-rank-square.svg` | ada is #1 on the Factory board |
| `otto99-passport-wide.svg` | no Hansian, no badges (the quiet row), test network |
| `a_very_long_name_020-passport-square.svg` | the 20 character name, twelve badges (`+9`) |
| `a_very_long_name_020-payout-wide.svg` | the cut title, graded 100, 1,000,000 UBAI |
| `zed-rank-wide.svg` | place 57, a two digit place, outside the top 3 |
| `kenji_m-rank-square.svg` | place 3 on the HANS Society board |

In the tables, a "small caps line" is a `text` in `Space Grotesk, sans-serif`, `font-weight="700"`,
`fill="#94C3FF"`, at `font-size="18" letter-spacing="3.2"` in a wide picture and `font-size="20"
letter-spacing="3.6"` in a square one. Display text is `Unbounded, sans-serif` at `font-weight="600"`. A box
(`x`, `y`, `width`, `height`, `rx`) inset by 0.75 is `x + 0.75`, `y + 0.75`, `width - 1.5`, `height - 1.5`,
`rx - 0.75`.

### 6.1 The frame (every picture)

| `id` | Element and attributes | Wide | Square |
|---|---|---|---|
| `sc-bg` | `rect`, `width`, `height`, `fill="#02050D"` | 1200, 630 | 1080, 1080 |
| `sc-glow-1` | `rect`, `width`, `height`, `fill="url(#sc-glow-a)"` | 1200, 630 | 1080, 1080 |
| `sc-glow-2` | `rect`, `width`, `height`, `fill="url(#sc-glow-b)"` | 1200, 630 | 1080, 1080 |
| `sc-stars` | the string of A1 or A2, as it is | `STARS_WIDE` | `STARS_SQUARE` |
| `sc-panel` | `rect`, `x`, `y`, `width`, `height`, `rx`, `fill="url(#sc-glass)"` | 40, 104, 1120, 470, 40 | 48, 124, 984, 868, 48 |
| `sc-panel-sheen` | `rect`, the panel's box, `fill="url(#sc-sheen)"` | as `sc-panel` | as `sc-panel` |
| `sc-panel-rim` | `rect`, the panel's box inset by 0.75, `fill="none" stroke="#CFE3FF" stroke-opacity="0.26" stroke-width="1.5"` | | |
| `sc-panel-light` | `path`, `d`, `stroke="#EAF3FF" stroke-opacity="0.5" stroke-width="1.5"` | `M80 104.75H1120` | `M96 124.75H984` |
| `sc-mark-at` | `g`, `transform`; its one child is the string of A3, as it is | `translate(48 32)` | `translate(56 44)` |
| `sc-society` | small caps line, `x`, `y`: `HANS SOCIETY` | 112, 63 | 120, 77 |
| `sc-site` | `text`, Space Grotesk, `font-weight="500"`, `text-anchor="end"`, `fill="#7D90B6"`: `joinhans.io` | x 1152, y 610, size 18 | x 1024, y 1044, size 20 |
| `sc-test` | only when `testNetwork` is not `null`: `text`, Space Grotesk, `font-weight="700"`, `text-anchor="end"`, `fill="#94C3FF"`: `TEST NETWORK` | x 1152, y 63, size 16, spacing 2.4 | x 1024, y 77, size 18, spacing 2.8 |

Then the parts of the card's kind.

### 6.2 A passport

The portrait's box is `x`, `y`, `s` by `s`, corners `rx`: wide 80, 144, 390, 28; square 340, 172, 400, 32. `X` is
where the words start: wide 514, with no `text-anchor`; square 540, with `text-anchor="middle"`.

| `id` | Element and attributes | Wide | Square |
|---|---|---|---|
| `sc-portrait-halo` | `circle`, `cx` and `cy` the portrait's centre, `r` = `s` times 0.72, `fill="url(#sc-halo)"` | 275, 339, 280.8 | 540, 372, 288 |
| `sc-portrait-back` | `rect`, the portrait's box with `rx`, `fill="#0C1A3D"` | | |
| `sc-portrait` | `image`, the portrait's box (no `rx`), `clip-path="url(#sc-portrait-clip)"`, `href` the card's `picture` | | |
| `sc-portrait-rim` | `rect`, the portrait's box inset by 0.75, `fill="none" stroke="#CFE3FF" stroke-opacity="0.3" stroke-width="1.5"` | | |
| `sc-name` | display `text`, `fill="#EEF4FF"`, at `X`: the `handle`, fit in B, at most M | y 228, B 606, M 72 | y 664, B 888, M 80 |
| `sc-hansian` | `text`, Space Grotesk, `font-weight="500"`, `fill="#94C3FF"`, at `X`: the card's `hansian` | y 276, size 26 | y 716, size 30 |
| `sc-level-chip`, `sc-level-icon`, `sc-level-words` | the level chip (below): `levelIcon`, `level` | | |
| `sc-residency-chip`, `sc-residency-icon`, `sc-residency-words` | the residency chip: `residencyIcon`, `residency` | | |
| `sc-badges` | `g` with only its `id`, holding the badge row (below) | | |

`sc-portrait-clip` is `<clipPath id="sc-portrait-clip">` holding one `rect` with the portrait's box and `rx`.

The two chips sit in a row at `y`, `h` high, with `rx` = `h / 2`, 16 apart. A chip's width comes from its words:

| Words | Wide | Square |
|---|---|---|
| `Level 0` to `Level 3` | 156 | 180 |
| `Visitor` | 150 | 174 |
| `Temp Resident` | 238 | 278 |
| `Permanent Resident` | 298 | 348 |
| `Citizen` | 156 | 180 |
| `Founder` | 170 | 196 |

The level chip starts at `x` = 514 (wide), or at 540 less half of (level chip's width + 16 + residency chip's width)
(square); the residency chip starts 16 after the level chip ends.

| Part | Element and attributes | Wide | Square |
|---|---|---|---|
| `…-chip` | `rect`, `x`, `y`, `width`, `height` = `h`, `rx`, `fill="url(#sc-chip)" stroke="#CFE3FF" stroke-opacity="0.28" stroke-width="1.5"` | y 312, h 56 | y 752, h 60 |
| `…-icon` | `image`, `x` = chip's `x` + P, `y` = chip's `y` + (`h` - I) / 2, I by I, `href` the icon | P 16, I 32 | P 18, I 36 |
| `…-words` | `text`, Space Grotesk, `font-weight="600"`, `fill="#EAF3FF"`, `x` = chip's `x` + P + I + 10 (wide) or + 12 (square) | y 348, size 22 | y 791, size 26 |

The badge row. Its numbers: `y`, badge size `s`, gap `g`, pips at `y` + `dy` with radius `pr` and step `ps`, and the
`+N` chip `mw` by `mh`. Wide: 400, 100, 28, 118, 5, 15, 76 by 50. Square: 848, 96, 32, 114, 5, 16, 80 by 52.
`k` is the number of badges, or 3 when there are none; the row's width is `k` times `s`, plus (`k` - 1) times `g`,
plus `g` + `mw` when `more` is above 0. The row starts at 514 (wide), or at 540 less half its width (square). Slot `i`
(from 1) starts at the row's start + (`i` - 1) times (`s` + `g`). In order, inside `sc-badges`:

1. for each badge, in the card's order: `sc-badge-<i>`, an `image` at its slot, `y`, `s` by `s`, no `clip-path`,
   `href` the badge's `picture`; then, when its `tier` is above 0, `sc-pips-<i>`, a `g` with `fill="#94C3FF"` and
   one `circle` for each tier, each with only `cx`, `cy` and `r`: `cx` = the slot's start + `s` / 2 + (`j` - (`tier`
   - 1) / 2) times `ps`, for `j` from 0, `cy` = `y` + `dy`, `r` = `pr`;
2. when `more` is above 0: `sc-more-chip`, a `rect` at `x` = the row's start + (the number of badges) times (`s` +
   `g`), `y` = `y` + (`s` - `mh`) / 2, `width` `mw`, `height` `mh`, `rx` = `mh` / 2, `fill="url(#sc-chip)"
   stroke="#CFE3FF" stroke-opacity="0.28" stroke-width="1.5"`; then `sc-more`, a `text` in Space Grotesk,
   `font-weight="600"`, `text-anchor="middle"`, `fill="#EAF3FF"`, `x` = the chip's `x` + `mw` / 2, `y` 458 (wide)
   or 905 (square), size 22 (wide) or 26 (square): `+9`;
3. when there are no badges, the quiet row: `sc-socket-1` to `sc-socket-3`, each a `circle` at slot `i` with `cx` =
   its start + `s` / 2, `cy` = `y` + `s` / 2, `r` = `s` / 2 - 6, `fill="none" stroke="#5A6C92" stroke-width="2"
   stroke-dasharray="4 8" stroke-linecap="round"`.

### 6.3 A badge

| `id` | Element and attributes | Wide | Square |
|---|---|---|---|
| `sc-badge-halo` | `circle`, `cx`, `cy`, `r`, `fill="url(#sc-halo)"` | 300, 330, 250 | 540, 430, 320 |
| `sc-badge` | `image`, `x`, `y`, `s` by `s`, no `clip-path`, `href` the badge's `picture` | 110, 140, 380 | 300, 184, 480 |
| `sc-pips` | only when `tier` is above 0: `g`, `fill="#94C3FF"`, one `circle` for each tier (`cx`, `cy`, `r`): `cx` = C + (`j` - (`tier` - 1) / 2) times step | C 300, cy 548, r 6, step 22 | C 540, cy 700, r 7, step 26 |
| `sc-kicker` | small caps line: `BADGE EARNED` | x 560, y 226 | x 540, y 772, middle |
| `sc-label` | display `text`, `fill="#EEF4FF"`: the badge's `label`, fit in B, at most M | x 560, y 300, B 560, M 64 | x 540, y 852, middle, B 888, M 72 |
| who row | 6.6 | x 560, y 380 | centred on 540, y 892 |

"middle" is `text-anchor="middle"`.

### 6.4 A payout

The ring: centre `cx`, `cy`, radius `r`, width `w`. Wide: 300, 339, 150, 20. Square: 540, 400, 190, 24.

| `id` | Element and attributes | Wide | Square |
|---|---|---|---|
| `sc-ring-halo` | `circle`, `cx`, `cy`, `r` + 70, `fill="url(#sc-halo)"` | r 220 | r 260 |
| `sc-ring` | `circle`, `cx`, `cy`, `r`, `fill="#071027" fill-opacity="0.6" stroke="#1F4FB8" stroke-opacity="0.45"`, `stroke-width` = `w` | | |
| `sc-arc` | `circle`, `cx`, `cy`, `r`, `fill="none" stroke="url(#sc-ice)"`, `stroke-width` = `w`, `stroke-linecap="round" pathLength="100"`, `stroke-dasharray` = the grade, a space, `100` (`98 100`), `transform="rotate(-90 cx cy)"` (`rotate(-90 300 339)`) | | |
| `sc-grade` | display `text`, `text-anchor="middle"`, `fill="#EEF4FF"`, `x` = `cx`: the grade | 2 digits: y 378, size 112; 3 digits: y 371, size 88 | 2 digits: y 450, size 140; 3 digits: y 440, size 112 |
| `sc-caption` | small caps line, `text-anchor="middle"`, `x` = `cx`: `GRADE` | y 430 | y 512 |
| `sc-kicker` | small caps line: the card's `kicker` | x 540, y 218 | x 540, y 680, middle |
| `sc-title` | display `text`, `fill="#EEF4FF"`: the `title`, fit in B, at most M | x 540, y 292, B 580, M 60 | x 540, y 758, middle, B 888, M 64 |
| `sc-ubai` | display `text`, `fill="#DCEBFF"`: the `ubai` | x 540, y 370, size 48 | x 540, y 836, middle, size 52 |
| who row | 6.6 | x 540, y 418 | centred on 540, y 876 |

### 6.5 A rank

The ring as in 6.4.

| `id` | Element and attributes | Wide | Square |
|---|---|---|---|
| `sc-ring-halo` | as in 6.4, and `opacity="0.7"` when the place is above 3 (no `opacity` for 1 to 3) | | |
| `sc-ring` | as in 6.4 | | |
| `sc-arc` | as in 6.4, with `stroke-dasharray="100 100"`: the whole ring | | |
| `sc-place` | display `text`, `text-anchor="middle"`, `fill="#EEF4FF"`, `x` = `cx`: the place | 1 digit: y 379, size 160; 2: y 367, size 128; 3: y 357, size 100 | 1 digit: y 450, size 200; 2: y 436, size 160; 3: y 423, size 124 |
| `sc-caption` | small caps line, `text-anchor="middle"`, `x` = `cx`: `PLACE` | y 430 | y 512 |
| `sc-kicker` | small caps line: the card's `kicker` | x 540, y 218 | x 540, y 680, middle |
| `sc-board` | display `text`, `fill="#EEF4FF"`: the `board` | x 540, y 292, size 60 | x 540, y 758, middle, size 64 |
| `sc-board-2` | the same as `sc-board`, one line down: `leaderboard` | y 364 | y 836 |
| who row | 6.6 | x 540, y 418 | centred on 540, y 876 |

### 6.6 The who row (a badge, a payout, a rank)

The member's picture in a ring, and the `handle` beside it. The handle's size `t` is fit in 500, at most 30 (wide),
or fit in 600, at most 32 (square). The row's left `L` is the table's `x` (wide), or, centred on 540 (square),
`Math.round(540 - (64 + 16 + t * units(handle) / 1000) / 2)`. `Y` is the table's `y`.

| `id` | Element and attributes |
|---|---|
| `sc-who-ring` | `circle`, `cx` = `L` + 32, `cy` = `Y` + 32, `r="35" fill="none" stroke="#CFE3FF" stroke-opacity="0.35" stroke-width="1.5"` |
| `sc-who-picture` | `image`, `x` = `L`, `y` = `Y`, 64 by 64, `clip-path="url(#sc-who-clip)"`, `href` the card's `picture` |
| `sc-who` | display `text`, `fill="#EEF4FF"`, `x` = `L` + 80, `y` = `Math.round(Y + 32 + t * 0.36)`, size `t`: the `handle` |

`sc-who-clip` is `<clipPath id="sc-who-clip">` holding one `circle` with `cx` = `L` + 32, `cy` = `Y` + 32, `r="32"`.

E1. By eye, HANS checks each picture against its drawing in `reference/`, shown through `<img>` at full size and at
the size X shows a link preview (about 500 pixels wide): the fonts load from the `style` alone, every picture shows,
nothing is cut or overlaps, and the badge pictures show their first frame on a canvas.

## 7. The panel on a page: `site/share/panel.js` (SC-5)

P1. `panelMarkup(view)` gives the panel's markup for `view = { id, kinds, kind, size }`. It checks, in this order:
`view` is a record; `id` is a string; `kinds` is an array of strings; `kind` is a string; `size` is a string (each a
`TypeError`); then `id` matches `/^scp-[0-9]{1,6}$/`; `kinds` starts with `passport`, holds only names of `KINDS`,
each once, in `KINDS` order; `kind` is one of `kinds`; `size` is `wide` or `square` (each a `RangeError`).

P2. The markup, for `{ id: 'scp-1', kinds: ['passport', 'badge', 'payout', 'rank'], kind: 'passport', size: 'wide' }`,
is this one string (cut into lines here only to be read; it has no line break and no space between tags):

```html
<div class="scp-backdrop" data-act="close"></div>
<div class="scp-sheet" role="dialog" aria-modal="true" aria-label="Share" id="scp-1">
<button class="scp-x" type="button" aria-label="Close" data-act="close">{close}</button>
<div class="scp-stage"><div class="scp-pic" data-turn="a"><img class="scp-img" alt="" width="1200" height="630"></div></div>
<div class="scp-kinds" role="group" aria-label="Picture">
<button class="scp-kind" type="button" aria-pressed="true" data-kind="passport">Passport</button>
<button class="scp-kind" type="button" aria-pressed="false" data-kind="badge">Badge</button>
<button class="scp-kind" type="button" aria-pressed="false" data-kind="payout">Payout</button>
<button class="scp-kind" type="button" aria-pressed="false" data-kind="rank">Rank</button></div>
<div class="scp-sizes" role="group" aria-label="Size">
<button class="scp-size" type="button" aria-pressed="true" data-size="wide">Wide</button>
<button class="scp-size" type="button" aria-pressed="false" data-size="square">Square</button></div>
<div class="scp-acts">
<a class="scp-act scp-post" target="_blank" rel="noopener noreferrer">{x}<span>Share on X</span></a>
<button class="scp-act scp-copy" type="button">{link}<span>Copy my link</span></button>
<button class="scp-act scp-down" type="button">{download}<span>Download PNG</span></button></div>
<p class="scp-said" role="status"></p></div>
```

There is one `scp-kind` button for each of `kinds`, in their order, with the words `Passport`, `Badge`, `Payout` and
`Rank`; `aria-pressed` is `true` on the one of `kind` and on the size of `size`, `false` on the others. A square
panel's `img` has `width="1080" height="1080"`. The four icons are the site's own, each
`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"
stroke-linecap="round" stroke-linejoin="round">`, then its paths, then `</svg>`:

| Icon | Its paths |
|---|---|
| `{close}` | `<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>` |
| `{x}` | `<path d="M4.5 4h4.3l10.7 16h-4.3z" fill="currentColor" stroke="none"/><path d="M19 4l-6.1 6.9M5 20l6.2-7"/>` |
| `{link}` | `<path d="m10 14 4-4m-4-2 3-3a4.25 4.25 0 0 1 6 6l-3 3m-2 2-3 3a4.25 4.25 0 0 1-6-6l3-3"/>` |
| `{download}` | `<path d="M12 4.5v10.5M7.5 10.8L12 15.3l4.5-4.5"/><path d="M5 19.5h14"/>` |

P3. `site/share/sample.html` holds HANS's hand-written panels in four states: ada's passport, wide, with her four
kinds; ada's badge, square, after Copy my link; otto99's passport, the one kind he has, with the quiet badge row and
the test network line; kenji_m's rank, square, while its PNG is being made. Each panel's markup in the file is
exactly `panelMarkup` of its view (`data-view` on its `.scp` gives the view); `sample.js` then does by hand what P8
and P16 do (the picture, its words, the link, the lens places, the turn), with HANS's drawings from `reference/`.
Your `panelMarkup` must match the four (the public test reads them).

P4. `mountShare(env)` puts the panel on a page and gives `{ open, close, destroy }`. `env` is optional:
`{ document, window }`, by default the page's own. It touches nothing until the first `open`: no element, no listener,
no timer. Each call of `mountShare` takes the next id, `scp-1`, `scp-2` and so on.

P5. `open(request)`, with `request = { share, link, kind, badge }` (`kind` and `badge` optional): first, with nothing
changed yet, it checks that `request` is a record (`TypeError`), takes `kindsOf(share)`, takes `cardOf(share, { kind,
badge })` with `kind` `passport` when it is missing, and takes `postLink(card, link)`. Any of these that throws makes
`open` throw the same error and leaves the page as it was.

P6. The first `open` makes one element, `<div class="scp" hidden>`, at the end of `document.body`, and adds its
listeners: `click`, `pointermove`, `pointerout` and `load` (in the capture phase) on that element, and `keydown` on
`document`. Later opens use the same element.

P7. Each `open` writes the element's markup with `innerHTML` = `panelMarkup({ id, kinds, kind, size })`. `size` is
the panel's size when it is already open (a second open keeps it), else `wide`. When the panel was closed, `open`
remembers `document.activeElement` as the opener. Then it paints (P8), removes `hidden`, sets `data-state="open"` on
the element, and moves the focus to `.scp-x`.

P8. Painting (after an open, a kind or a size). Every attribute below is set with `setAttribute` and taken away with
`removeAttribute`; the style properties are set with `style.setProperty`.

- the picture: `drawWide(card)` or `drawSquare(card)`. When `safeSvg` says it is safe, `.scp-img`'s `src` attribute
  is `data:image/svg+xml;charset=utf-8,` followed by the picture through `encodeURIComponent`, and `.scp-down` has no
  `disabled`. When it is not, `.scp-img` has no `src` attribute and `.scp-down` has `disabled=""`. A picture that is
  not safe is never shown;
- `.scp-img`'s `width` and `height` are the size's (1200 and 630, or 1080 and 1080), and its `alt` is the card's
  `alt`;
- `.scp-post`'s `href` is `postLink(card, link)`;
- the element's `data-kind` and `data-size` are the card's kind and the size;
- `.scp-kinds` has the style properties `--scp-n` (the number of kinds) and `--scp-k` (the index of the kind, from
  0); `.scp-sizes` has `--scp-k`, `0` for wide and `1` for square;
- each `.scp-kind` and `.scp-size` has `aria-pressed` `true` or `false` as in P2.

P9. A press (a `click` inside the element):

- on an element with `data-act="close"` or inside one (the backdrop, the X): it closes (P14);
- on a `.scp-kind` other than the shown kind: the card of that kind (`cardOf`, with the request's `badge` for
  `badge`), painted again. The markup is not written again;
- on a `.scp-size` other than the shown size: the same card, painted at that size;
- on `.scp-copy`: P10; on `.scp-down`: P11. A press on the shown kind or size does nothing.

P10. Copy my link: `window.navigator.clipboard.writeText(link)`. When its promise resolves, `.scp-said` says
`Link copied`. When there is no clipboard, when the call throws, or when its promise rejects, it says `Copy failed`.

P11. Download PNG. When `.scp-down` is pressed while a download runs, or while the picture is not safe, nothing
happens. Otherwise `.scp-down` gets `aria-busy="true"` and, in this order: a `new window.Image()`; its `load` and
`error` listeners; its `src` property set to `.scp-img`'s `src` attribute (P8). On `load`:
`document.createElement('canvas')`, its `width` and `height` properties the size's; `getContext('2d')`;
`drawImage(image, 0, 0, width, height)`; `toDataURL('image/png')`; then `document.createElement('a')`, its attributes
`href` (that value) and `download` (`fileName(card, size)`) set with `setAttribute`, and its `click()`.
Then `aria-busy` goes and `.scp-said` says `Downloaded`. A failure at any step (the image's `error`, no context, a
step that throws) ends it the same way, but saying `Download failed`. The file is the card and size that were shown
when the press came.

P12. `.scp-said` holds one message at a time. A new one takes the place of the last; each goes 2,400 milliseconds
after it came (a timer). Painting a new kind or size empties it at once.

P13. The keyboard, from `keydown` on `document` while the panel is open:

- `Escape` closes it (P14), with `preventDefault()`;
- `Tab` keeps the focus inside, in this order: `.scp-x`, the `.scp-kind` buttons, the `.scp-size` buttons,
  `.scp-post`, `.scp-copy`, `.scp-down`. `Tab` on the last moves it to the first; `Shift` + `Tab` on the first moves
  it to the last; `Tab` or `Shift` + `Tab` when the focus is on none of them moves it to the first; each of those with
  `preventDefault()`. Any other `Tab` is left to the browser.

P14. Closing: the panel forgets its card, empties no markup, and clears the message's timer. With reduced motion
(`matchMedia('(prefers-reduced-motion: reduce)').matches`) it sets `hidden` at once and removes `data-state`.
Otherwise it sets `data-state="closing"` and, 200 milliseconds later, `hidden`, and removes `data-state`. An `open`
in those 200 milliseconds stops the timer. The focus goes back to the opener when it is still in `document.body`.
`close()` when the panel is not open does nothing.

P15. The lean. A `pointermove` inside `.scp-stage`, when its `pointerType` is not `touch` and motion is not reduced,
sets the style properties `--scp-tx` and `--scp-ty` on `.scp-pic`: where the pointer is across the stage's box
(`getBoundingClientRect()`), from -1 at its left or top edge to 1 at its right or bottom, held to -1 to 1 and
rounded to two decimals (`0`, never `-0`), and written as `String(n)` writes the rounded number (`0.5`, `-1`, `0`). A
`pointerout` from inside the stage to outside it sets both to `0`.

P16. The turn. Each `load` of `.scp-img` switches `.scp-pic`'s `data-turn` between `a` and `b` (it starts at `a`).
Each new picture so plays the turn and the sweep of M3 and M4 once.

P17. The page. `tests/public/fake-dom.mjs` is a stand-in page with exactly the DOM `panel.js` may use; its objects
take no other property. `panel.js` uses only these: `document.createElement`, `document.body` (`appendChild`,
`contains`), `document.activeElement`, `document.addEventListener` and `removeEventListener`; `window.setTimeout`,
`clearTimeout`, `matchMedia` (and its `matches`), `Image` (and on the image it makes, `addEventListener` and `src`)
and `navigator.clipboard.writeText`; on an element: `setAttribute`, `getAttribute`, `hasAttribute`,
`removeAttribute`, `classList.contains`, `closest`, `querySelector`, `children`, `contains`, `appendChild`, `remove`,
`innerHTML` (to write), `textContent`, `focus()`, `click()`, `getBoundingClientRect()`, `style.setProperty`,
`addEventListener` and `removeEventListener`; on a canvas: `width`, `height`, `getContext` and `toDataURL`; on a
canvas's context: `drawImage`; on an event: `type`, `target`, `relatedTarget`, `pointerType`, `clientX`, `clientY`,
`key`, `shiftKey` and `preventDefault()`.

P18. `destroy()` removes every listener, clears every timer and removes the element. After it, `open`, `close` and
`destroy` do nothing. `panelMarkup` and `mountShare` are the two exports of `panel.js`.

## 8. The look and the motion: `site/share/panel.css` (SC-4)

The file styles the markup of P2 and the element `.scp` around it, for both sizes and on a phone.
`share/sample.html` shows it in four states, and on a window under 720 pixels wide, the phone layout. The K rules are
read from the file as text; the D and M rules are judged by eye, one by one. The tests take out every comment and
empty every string first: what a comment or a string says counts for nothing. A rule is a list of selectors and a
block of declarations; a declaration is a name, a colon and a value.

K1. Scope. Every name of the panel starts with `scp`. Every selector, inside `@media` and `@supports` too, starts with
a class that is `scp` or begins with `scp-`: `.scp`, `.scp-sheet`, `.scp[data-size="square"] .scp-pic`,
`.scp-act:hover`. After a sibling combinator (`+` or `~`, outside brackets) the next part starts with such a class
too. So the file cannot touch the page it is added to: no `:root`, `html`, `body`, `*` or element at the start of a
selector.

K2. At-rules: only `@keyframes`, `@media` and `@supports`, and a `@keyframes` name starts with `scp-`. The panel loads
nothing of its own: no `url(`, `src(`, `image(`, `image-set(`, `cross-fade(`, `element(` or `paint(`. No `!important`,
no `\` outside a string, no rule inside a rule, and nothing that is neither a rule nor an at-rule.

K3. Colours.

- a. A `var()` names a token defined in `site/kit/tokens.css` (`--hv-…`) or a custom property of the file's own. The
  file's own custom properties have names that start with `--scp-`.
- b. No `#` in a value: no hex colour.
- c. No colour function but `rgb()` and `rgba()`: no `hsl()`, `hsla()`, `hwb()`, `lab()`, `lch()`, `oklab()`,
  `oklch()`, `color()`, `color-mix()`, `light-dark()`, `device-cmyk()` or `contrast-color()`.
- d. An `rgb()` or `rgba()` is written with commas, red, green and blue as whole numbers, and an optional alpha (a
  number or a percentage): `rgba(98, 160, 255, .5)`. Its red, green and blue are one of the listed triples below.
- e. No colour name in a value, as a word on its own: no `white`, `navy`, `red`, no system colour such as `Canvas`.
  `transparent`, `currentColor` and `inherit` are fine. Custom property names and `scp-` names are not read as
  words.
- f. No `hue-rotate(` and no `invert(` in a value. Other filters, such as `drop-shadow()`, `saturate()`, `blur()`
  and `brightness()`, are fine.

The listed triples: the kit's colours, and those today's glass, pills and primary button add.

| red, green, blue | where it comes from |
|---|---|
| 2, 5, 13 | `--hv-bg` |
| 7, 16, 39 | `--hv-navy` |
| 12, 26, 61 | `--hv-navy2` |
| 31, 79, 184 | `--hv-royal` |
| 61, 123, 255 | `--hv-azure` |
| 98, 160, 255 | `--hv-blue` |
| 148, 195, 255 | `--hv-sky` |
| 207, 227, 255 | `--hv-ice` |
| 234, 243, 255 | `--hv-ice2` |
| 238, 244, 255 | `--hv-paper` |
| 179, 196, 226 | `--hv-muted` |
| 125, 144, 182 | `--hv-dim` |
| 90, 108, 146 | `--hv-faint` |
| 220, 235, 255 | `--hv-amount` |
| 143, 192, 255 | `--hv-live` |
| 160, 200, 255 | `--hv-line`, `--hv-line-2` |
| 10, 22, 52 | `--hv-glass` |
| 255, 255, 255 | `--hv-glass-hi`, light |
| 0, 0, 0 | shadows |
| 235, 244, 255 | the glass: the hairline of light |
| 10, 24, 58 | the glass |
| 120, 170, 255 | the glass: the inner glow |
| 140, 190, 255 | the pills' lens: its lower edge |
| 220, 236, 255 | the pills' lens: its light |
| 246, 250, 255 | the primary button: its top |
| 156, 196, 255 | the primary button: its foot |
| 6, 18, 46 | the primary button: its ink |
| 40, 90, 200 | the primary button: its inner shade |
| 200, 225, 255 | the primary button: its ring |

K4. Lengths. Every number with a unit in a value is in `em`, `%`, `deg`, `turn`, `s`, `ms` or `fr`, or is `1px` or
`-1px` (a hairline) standing on its own, never inside `calc()`, `min()`, `max()` or `clamp()`. No other `px`, no
`rem`, `vw`, `vh`, `pt` or any other unit. A zero length is written `0`, never `0em`. The one other `px` is
`font-size: 16px` in the rule whose only selector is `.scp`, outside any at-rule, written once. K4 reads
declarations; the query of an `@media` is not a declaration.

K5. Motion.

- a. A keyframe sets only `opacity`, `transform`, `filter` and `animation-timing-function`.
- b. A transition is written with the `transition` shorthand. Each of its items names exactly one property, written
  out: `opacity`, `transform` or `filter`, and has a duration from 100 to 600 milliseconds. `transition: none` is
  fine.
- c. An animation is written with the `animation` shorthand: `animation-name`, `animation-duration`,
  `animation-iteration-count`, `animation-timeline`, `animation-range` and `animation-composition` are not written on
  their own (`animation-delay` may be). Each item names one `@keyframes` of the file, has a duration from 120 to 900
  milliseconds, and runs once: no count, or `1`. `animation: none` is fine. Nothing in the panel loops.

K6. Reduced motion. The file has a block `@media (prefers-reduced-motion: reduce)`. In it, `.scp` and `.scp *` each
get `animation: none` and `transition: none`. Every selector that has an `animation` or a `transition` other than
`none` outside the block is also in the block, written the same, with that property `none`, in a rule that comes after
it in the file. The block itself sets no `animation` or `transition` other than `none`.

K7. Things to press.

- a. Rules outside any at-rule make `.scp-x` at least `2.75em` wide and high (`width` or `min-width`, and `height` or
  `min-height`, in `em`), and `.scp-kind`, `.scp-size` and `.scp-act` at least `2.75em` high (`height` or
  `min-height`): 44 pixels at 16 to the em.
- b. A rule outside any at-rule sets an `outline` that can be seen (none of its words is `0`, `none` or `hidden`) for
  each of `.scp-x:focus-visible`, `.scp-kind:focus-visible`, `.scp-size:focus-visible` and `.scp-act:focus-visible`.
- c. A `position` value is a plain word, and `position: fixed` appears only in rules whose every selector is `.scp`.
- d. A rule `.scp[hidden]`, outside any at-rule, sets `display: none`, so the panel still hides.

K8. A rule `.scp-sheet`, outside any at-rule, sets `max-width: 40em`. The file has a block `@media (max-width:
44.9375em)` (under 720 pixels) with a rule for `.scp-sheet`. The file is at most 14,000 bytes.

The look, by eye. The design reference is https://docs.joinhans.io/brandkit/components; "like before" means the
site's own glass, pills and buttons, which these rules give in numbers. At 16 pixels to the em:

D1. The backdrop covers the page in `rgba(2, 5, 13, .62)` and blurs it (`backdrop-filter: blur(.75em)
saturate(1.2)`). A press on it closes the panel.

D2. The sheet is centred, at most 40em wide, with 1em of room around it. Dark glass: `var(--hv-glass-hi)` over a
gradient from `--hv-navy2` to `--hv-navy` at 155 degrees. Its edges and shadows, in this order: a hairline
(`inset 0 0 0 1px var(--hv-line-2)`), a line of light along its top (`inset 0 1px 0 rgba(235, 244, 255, .45)`), a deep
shadow (`0 2em 4em -1em rgba(0, 0, 0, .7)`) and a soft blue glow under it
(`0 .5em 2.5em -.75em rgba(98, 160, 255, .3)`). Corners of 1.75em. Padding 1em at the top, 1.25em at the sides and
foot.

D3. Its layout is a grid of four rows: the kind pills and the X; the picture, across the whole width; the size pills
and the message line; the three actions, across the whole width. 1em between rows, .75em between columns.

D4. The X is 2.75em square, with a disc of `--hv-navy2` 2em across in its middle, ringed by `var(--hv-line-2)`, and
the close icon at 1.125em in `--hv-ice2`. It sits in the top right corner, .5em further right than the grid's edge.

D5. The picture sits in a frame of `--hv-bg` with corners of .875em, a hairline (`0 0 0 1px var(--hv-line-2)`) and a
shadow under it (`0 1.5em 3em -1em rgba(0, 0, 0, .7)`). A wide picture fills the width. A square one is centred, at
most 24em wide (20em on a phone). The picture's own proportion is kept: never stretched, never cut.

D6. The pills, like the site's: a capsule of `rgba(10, 22, 52, .6)` with a hairline (`inset 0 0 0 1px var(--hv-line)`)
and .25em of room inside, holding the buttons side by side, equal widths (each as wide as the widest). From 400 pixels
wide up, on a phone too, the capsule hugs its buttons: it starts at the left of its cell and is no wider than they
need; it never stretches to fill the cell. Under 400 pixels the size pills still hug theirs, and the kind pills'
capsule fills its row (D11). Each button is at least 2.75em high, with 1em of room at its sides (.75em on a phone),
its words at .8125em, weight 600, in `--hv-muted`; the pressed one's words in `--hv-paper`. Where the pointer can
hover (`@media (hover: hover)`), a button under the pointer shows its words in `--hv-paper` and lifts .0625em (M5):
the site's quiet hover. Under the pressed one sits the lens (M5): a capsule of light like the site's,
`radial-gradient(120% 140% at 50% 0%, rgba(220, 236, 255, .34), rgba(98, 160, 255, .14) 55%,`
`rgba(98, 160, 255, .04))`, with `inset 0 1px 0 rgba(255, 255, 255, .55)` along its top edge,
`inset 0 -1px 0 rgba(140, 190, 255, .25)` along its foot and a blue glow
(`0 .375em 1.375em -.375em rgba(98, 160, 255, .6)`). It is one button wide, `calc((100% - .5em) / var(--scp-n))`,
from .25em inside the capsule.

D7. The message line sits to the right of the size pills, in `--hv-sky`, at .8125em, weight 600, aligned right. Empty,
it still keeps its height (1.25em), so nothing jumps when a message comes.

D8. The three actions share one row in equal thirds, .625em apart, each at least 3em high, a capsule with its icon
(1.125em) and its words (.875em, weight 600) side by side, centred, .5em apart, on one line. Copy my link and
Download PNG are the site's glass buttons: `var(--hv-glass-hi)` over `rgba(10, 24, 58, .78)`, words in
`--hv-paper`, and in this order a line of light along the top (`inset 0 1px 0 rgba(235, 244, 255, .24)`), a faint
inner glow (`inset 0 0 1.5em rgba(120, 170, 255, .07)`) and a hairline (`inset 0 0 0 1px var(--hv-line)`). Share on X
is the site's primary button:
`linear-gradient(180deg, rgba(246, 250, 255, 1), rgba(207, 227, 255, 1) 48%, rgba(156, 196, 255, 1))`, its words and
icon in `rgba(6, 18, 46, 1)`, and in this order a line along its top (`inset 0 1px 0 rgba(255, 255, 255, 1)`), an
inner shade at its foot (`inset 0 -.125em .5em rgba(40, 90, 200, .35)`), a blue glow under it
(`0 .75em 2.125em -.75em rgba(98, 160, 255, .85)`) and a ring (`0 0 0 1px rgba(200, 225, 255, .55)`). Here Share on X
is the primary and Copy my link a quiet one, on purpose (on Earn it is the other way round): posting is the point of
this panel.

D9. Download PNG while it works (`aria-busy="true"`) shows at .75 opacity with a progress cursor; when disabled, at
.5 with a not-allowed cursor. Nothing else changes: no spinner, no new words.

D10. Each thing to press shows the focus as a ring of `--hv-sky`, .125em wide, .125em outside it.

D11. The phone, under 720 pixels: the sheet is a sheet from the bottom, the whole width, corners of 1.5em at the top
only, and room at its foot for the phone's own bar (`env(safe-area-inset-bottom)`, at least 1.5em). The actions sit
in two rows: Share on X alone across the whole width, then Copy my link and Download PNG side by side. On a narrow
phone, under 400 pixels (`@media (max-width: 24.9375em)`), four kind pills and the X do not fit one row: the X takes a
row of its own above the pills, at its right, .5em into the rows around it (`margin: -.5em -.5em -.5em 0`), and the
kind pills' capsule fills its row, each button with .25em of room at its sides.

D12. Nothing in the panel is cut, wraps badly or overlaps, in a window from 320 pixels wide to 1,600, at both sizes,
for each of the six members.

The motion, by eye. Every timing below is the longest it may last, and no shorter than half of it.

M1. Opening: the backdrop fades in within 240 milliseconds; the sheet rises 1.5em and grows from .96 to 1 while it
fades in, within 420 milliseconds, with `--hv-spring`. On a phone, the sheet slides up from below the window within
380 milliseconds, with `--hv-ease`.

M2. Closing, while `data-state="closing"`: the backdrop fades out and the sheet sinks 1em, shrinks to .97 and fades
out, all within 200 milliseconds, with `--hv-ease` (on a phone, it slides down out of the window). It is over before
P14 hides the panel.

M3. The turn: each new picture (`data-turn` switches, P16) turns in from `rotateY(-24deg)`, 3% to the left and .94 of
its size, from .6 opacity to 1, within 560 milliseconds, with `--hv-spring`. The frame stays still; only the picture
inside it turns. The frame gives the turn its depth (`perspective: 60em` on `.scp-pic`, or `perspective(60em)` first
in the turn's `transform`); the stage's `perspective: 60em` gives the lean (M6) its depth.

M4. The sweep: with each turn, one band of light over the whole frame,
`linear-gradient(105deg, transparent 35%, rgba(234, 243, 255, .3) 50%, transparent 65%)`, crosses the picture once
from left to right (moved by `transform` from `translateX(-130%)` to `translateX(130%)`), from 180 milliseconds after
the turn begins, within 900 milliseconds, with `--hv-ease`. It stays inside the picture's frame and is gone at the
end. At open the turn and the sweep may start over once when the first picture loads; that is not a finding.

M5. The pills: the lens slides to the pressed button within 380 milliseconds, with `--hv-spring`, moved by
`transform` from `--scp-k` (P8) over a width of one button (`--scp-n` buttons share the capsule). A button pressed
down shrinks to .96 and springs back. A button under the pointer lifts .0625em (D6) within 160 milliseconds, with
`--hv-spring`; its words change colour at once (K5 lets only `opacity`, `transform` and `filter` move).

M6. The lean: under the pointer the picture's frame turns,
`rotateX(calc(var(--scp-ty) * -6deg)) rotateY(calc(var(--scp-tx) * 8deg))` on `.scp-pic`, so the side under the
pointer moves away, within 260 milliseconds, with `--hv-ease` (`--scp-tx`, `--scp-ty` from P15). A soft glare follows
the pointer: a layer 160% of the frame's size, centred on it (`inset: -30%`), of
`radial-gradient(circle, rgba(234, 243, 255, .16), transparent 45%)`, moved by
`translate(calc(var(--scp-tx) * 18%), calc(var(--scp-ty) * 18%))` within 260 milliseconds, with `--hv-ease`. It fades
in within 240 milliseconds while the pointer is over the stage, and only where the pointer can hover
(`@media (hover: hover)`); the frame clips it. The frame settles flat when the two are 0.

M7. The actions: under the pointer (where it can hover, `@media (hover: hover)`) a button lifts .0625em and brightens
(`brightness(1.12)`); pressed, it shrinks to .97; within 160 milliseconds, with `--hv-spring`. The X turns a quarter
under the pointer, within 160 milliseconds.

M8. Calm: nothing moves on its own when no one acts, nothing loops, and nothing blinks: no part that can be seen fades
under 0.35 opacity and back within half a second. No layout moves: only `opacity`, `transform` and `filter` change
(K5).

M9. Reduced motion (`prefers-reduced-motion: reduce`): nothing moves at all. The panel and the backdrop appear and go
at once, the picture changes in place with no turn and no sweep, the lens jumps, nothing leans, lifts, shrinks or
turns (not even at once, under the pointer or pressed), and P14 hides the panel at once.

M10. How close the panel comes to the house look is graded by HANS at the end, by eye.

A hint, not a rule: put the lean on `.scp-pic` and the turn on `.scp-img`, so the two transforms do not fight, and the
sweep on `.scp-pic::before` keyed on `data-turn`, so it plays again when the attribute switches. The frame's
`overflow: hidden` flattens what is inside it, so the stage's `perspective` alone leaves the turn flat: hence M3's
`perspective` on the frame itself.

## 9. Together (SC-V1)

T1. The page works end to end with the five merged pieces: each of the six members' Share buttons and badge
buttons; every kind and both sizes for each; Share on X: its link is X's post page with the post and the link (check
the address; there is no need to open X, and nothing is ever posted); Copy my link; Download PNG gives a file named as
W10 whose picture is the one shown, fonts and pictures in it; the keyboard (Tab, Shift + Tab, Escape, Enter on Share
on X; Enter and Space on each other button); a window 320 pixels wide; reduced motion.

T2. The files B1 marks "nobody" are as they were.

T3. K1 to K8 still hold after every fix, and every public test passes.

T4. Each drawing still matches its picture in `reference/`, and every drawing of the six members passes `safeSvg`.
