# SC-1: The words, the post and the safety check

| | |
|---|---|
| Kind | build |
| Worth | 45,000 UBAI |
| Time limit | 5 hours |
| Depends on | none |
| Allowed paths | `site/share/words.js`, `site/share/safe.js`, `tests/unit/words.test.mjs`, `tests/unit/safe.test.mjs` |
| Packages | none |
| Tests to pass | `tests/public/words.test.mjs`, `tests/public/safe.test.mjs` |

Build `site/share/words.js` (sections 2 and 3 of `SPEC.md`: `KINDS`, `kindsOf`, `cardOf`, `postLink`, `fileName`)
and `site/share/safe.js` (section 4: `safeSvg`). Keep the exports as they are. Add your own tests in
`tests/unit/words.test.mjs` and `tests/unit/safe.test.mjs`.

Check the rules in the order section 2 lists them: every type rule before any value rule, every entry of the badges
before the next rule (B7a). The cards are compared whole, field by field, so write W4 to W8 exactly, the cut rule of
W7 too. `safeSvg` says yes to every drawing in `reference/` and no to anything else S1 to S11 refuse; it never throws,
whatever it is given. It is the last line between a member's data and a posted picture: read the text once, by its
own grammar (S3), and never by a browser.
