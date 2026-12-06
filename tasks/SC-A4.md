# SC-A4: Attack the look and the motion

| | |
|---|---|
| Kind | attack |
| Target | SC-4 |
| Worth | 10,385 UBAI |
| Time limit | 3 hours |
| Allowed paths | new files under `tests/attack/SC-4/`; reports `findings/SC-A4-<n>.md` |
| Tests to pass | at least 3 new edge-case tests that pass; each finding's test fails on `main` |

A finding report `findings/SC-A4-<n>.md` has these lines:

    Kind: bug | security | injection | leak | malicious | quality
    Severity: critical | high | medium | low
    Rule: <the clause of SPEC.md or of a brief it breaks>
    Target: SC-4
    Test: tests/attack/SC-4/SC-A4-<n>.test.mjs

The test named in `Test:` must fail on `main`. Instead of `Test:`, a `## Steps` section may give exact steps that
reproduce it. Write hidden characters as escapes (`\u202E`), never as themselves.

Break SC-4's `panel.css` against section 8 of `SPEC.md`. A K rule the public test does not catch: a selector that
reaches the page, a colour by another way, a length in another unit, a transition that moves the layout, an animation
that lasts too long or plays more than once, a selector missing from the reduced motion block. And the D and M rules
by eye, on `/site/share/sample.html` (look at the page; the task file's step 5 says how to open it): both sizes, a
window from 320 to 1,600 pixels wide, the phone layout under 720, reduced motion, the lens on each pill, the turn and
the sweep, the lean, the pressed and the busy Download PNG. Share on X is checked by its address only: there is no
need to open X, and nothing is ever posted.

Design pass. A broken design rule is a finding like any other. Where a test can show it (the K rules of
`panel.css`, the exact form of a picture or of the markup, what `panel.js` does through the stand-in page), the
finding needs a test that fails on `main`. Where only the eye can show it (the D, M and E rules: a panel that jumps or
flickers, text that clips or wraps badly, a picture cut, stretched or missing a font, a lens that lands off its
button, a turn or a sweep that plays twice or not at all, a lean that sticks, motion under reduced motion), the
finding gives `## Steps` instead: the browser and the window size, what to do, what you see, and the clause it
breaks.
