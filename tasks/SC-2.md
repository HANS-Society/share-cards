# SC-2: The wide pictures

| | |
|---|---|
| Kind | build |
| Worth | 30,000 UBAI |
| Time limit | 4 hours |
| Depends on | none |
| Allowed paths | `site/share/wide.js`, `tests/unit/wide.test.mjs` |
| Packages | none |
| Tests to pass | `tests/public/wide.test.mjs` |

Build `drawWide` in `site/share/wide.js`, as sections 5 and 6 of `SPEC.md` describe for the wide size, 1200 by 630.
Keep the one export. Add your own tests in `tests/unit/wide.test.mjs`.

Your drawing is compared with HANS's, part by part: every part of section 6 with exactly its attributes, in the
order of the tables, numbers as `String(n)` writes them, nothing between two tags. Start from the seven wide drawings
in `reference/`; open one on its own, for example `/reference/ada-passport-wide.svg` (the task file's step 5 says how
to open it). The drawing checks the card itself (G1) and imports only `art.js` and `fit.js`. Then look at it as E1
says: at full size and at about 500 pixels wide, with the 20 character name, the cut title and the quiet badge row.
