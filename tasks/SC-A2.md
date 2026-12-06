# SC-A2: Attack the wide pictures

| | |
|---|---|
| Kind | attack |
| Target | SC-2 |
| Worth | 6,923 UBAI |
| Time limit | 2 hours |
| Allowed paths | new files under `tests/attack/SC-2/`; reports `findings/SC-A2-<n>.md` |
| Tests to pass | at least 3 new edge-case tests that pass; each finding's test fails on `main` |

A finding report `findings/SC-A2-<n>.md` has these lines:

    Kind: bug | security | injection | leak | malicious | quality
    Severity: critical | high | medium | low
    Rule: <the clause of SPEC.md or of a brief it breaks>
    Target: SC-2
    Test: tests/attack/SC-2/SC-A2-<n>.test.mjs

The test named in `Test:` must fail on `main`. Instead of `Test:`, a `## Steps` section may give exact steps that
reproduce it. Write hidden characters as escapes (`\u202E`), never as themselves.

Break SC-2's `drawWide` against sections 5 and 6 of `SPEC.md`. A card the public tests do not try: every level and
residency word (each chip has its own width), no badges, one, two, three and `more` from 1 to 9, every tier, a name of
3 and of 20 characters of the widest letters, a title cut and not cut, every grade from 90 to 100, every place from 1
to 100 on both boards, `TEST NETWORK`, one font and none. A part out of order, an attribute too many, a number written
another way, a word not escaped, a card refused by G1 that is drawn, or one drawn that G1 refuses. And by eye, as E1
says, on the drawings in `reference/` and your own.

Design pass. A broken design rule is a finding like any other. Where a test can show it (the K rules of
`panel.css`, the exact form of a picture or of the markup, what `panel.js` does through the stand-in page), the
finding needs a test that fails on `main`. Where only the eye can show it (the D, M and E rules: a panel that jumps or
flickers, text that clips or wraps badly, a picture cut, stretched or missing a font, a lens that lands off its
button, a turn or a sweep that plays twice or not at all, a lean that sticks, motion under reduced motion), the
finding gives `## Steps` instead: the browser and the window size, what to do, what you see, and the clause it
breaks.
