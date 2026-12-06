# SC-4: The panel's look and motion

| | |
|---|---|
| Kind | build |
| Worth | 45,000 UBAI |
| Time limit | 5 hours |
| Depends on | none |
| Allowed paths | `site/share/panel.css`, `tests/unit/css.test.mjs` |
| Packages | none |
| Tests to pass | `tests/public/css.test.mjs` |

Style the panel in `site/share/panel.css`, as section 8 of `SPEC.md` describes. Add your own tests in
`tests/unit/css.test.mjs` (read the file as text, as the public test does).

Start from `/site/share/sample.html`: HANS's panels written out by hand in four states, with HANS's pictures, so the
look can be built before `panel.js` exists. Look at the page (the task file's step 5 says how to open it). The K rules
are tested; the D and M rules are graded by eye, so look at it at both sizes, in a window 320 pixels wide and in one
1,600 wide, under 720 pixels for the phone layout, and with reduced motion on. The turn and the sweep play on each new
picture: the sample switches `data-turn` once when a picture loads, so a reload plays them again.
