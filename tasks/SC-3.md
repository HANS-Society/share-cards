# SC-3: The square pictures

| | |
|---|---|
| Kind | build |
| Worth | 30,000 UBAI |
| Time limit | 4 hours |
| Depends on | none |
| Allowed paths | `site/share/square.js`, `tests/unit/square.test.mjs` |
| Packages | none |
| Tests to pass | `tests/public/square.test.mjs` |

Build `drawSquare` in `site/share/square.js`, as sections 5 and 6 of `SPEC.md` describe for the square size, 1080 by
1080. Keep the one export. Add your own tests in `tests/unit/square.test.mjs`.

Your drawing is compared with HANS's, part by part: every part of section 6 with exactly its attributes, in the
order of the tables, numbers as `String(n)` writes them, nothing between two tags. Start from the six square drawings
in `reference/`; open one on its own, for example `/reference/ada-passport-square.svg` (the task file's step 5 says
how to open it). The square size centres its words, its chips, its badge row and its who row on 540: the sums are in
6.2 and 6.6. The drawing checks the card itself (G1) and imports only `art.js` and `fit.js`. Then look at it as E1
says: at full size and small, with the 20 character name and twelve badges.
