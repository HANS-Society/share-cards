# SC-5: The panel on a page

| | |
|---|---|
| Kind | build |
| Worth | 45,000 UBAI |
| Time limit | 6 hours |
| Depends on | SC-1, SC-2, SC-3, SC-4 |
| Allowed paths | `site/share/panel.js`, `tests/unit/panel.test.mjs` |
| Packages | none |
| Tests to pass | `tests/public/panel.test.mjs` |

Build `panelMarkup` and `mountShare` in `site/share/panel.js`, as section 7 of `SPEC.md` describes, from the four
merged pieces: `words.js` and `safe.js` (SC-1), `wide.js` (SC-2), `square.js` (SC-3) and the look of `panel.css`
(SC-4). Keep the two exports. Add your own tests in `tests/unit/panel.test.mjs`, driven through the stand-in page
`tests/public/fake-dom.mjs` (`makeStage`), which has exactly the DOM of P17, a clock you move, a clipboard and a canvas
that can each fail.

`panelMarkup` must match the four panels in `/site/share/sample.html` (P3). Then see it on the page: look at the page
(the task file's step 5 says how to open it), `/site/`. Every member's Share button and badge buttons, every kind and
both sizes, the three actions, the keyboard, reduced motion, and a window 320 pixels wide. Share on X is checked by
its address only: there is no need to open X, and nothing is ever posted.
