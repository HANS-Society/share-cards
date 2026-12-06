# SC-A5: Attack the panel on the page

| | |
|---|---|
| Kind | attack |
| Target | SC-5 |
| Worth | 10,384 UBAI |
| Time limit | 3 hours |
| Allowed paths | new files under `tests/attack/SC-5/`; reports `findings/SC-A5-<n>.md` |
| Tests to pass | at least 3 new edge-case tests that pass; each finding's test fails on `main` |

A finding report `findings/SC-A5-<n>.md` has these lines:

    Kind: bug | security | injection | leak | malicious | quality
    Severity: critical | high | medium | low
    Rule: <the clause of SPEC.md or of a brief it breaks>
    Target: SC-5
    Test: tests/attack/SC-5/SC-A5-<n>.test.mjs

The test named in `Test:` must fail on `main`. Instead of `Test:`, a `## Steps` section may give exact steps that
reproduce it. Write hidden characters as escapes (`\u202E`), never as themselves.

Break SC-5's `panel.js` against section 7 of `SPEC.md`. An order of events the public tests do not try (a second open
while the panel closes, a kind and then a size and then Download PNG, a press during a download, Escape during a copy,
a picture that loads after the kind changed), a listener or timer left behind, a message that stays or goes too soon,
the focus lost or left outside, a picture shown that `safeSvg` refuses, a file named or drawn for another card, markup
written another way than P2, a DOM call outside P17. And on the page, `/site/` (look at the page; the task file's step
5 says how to open it): every member, every kind and size, the keyboard, reduced motion, a window 320 pixels wide.
Share on X is checked by its address only: there is no need to open X, and nothing is ever posted.

Design pass. A broken design rule is a finding like any other. Where a test can show it (the K rules of
`panel.css`, the exact form of a picture or of the markup, what `panel.js` does through the stand-in page), the
finding needs a test that fails on `main`. Where only the eye can show it (the D, M and E rules: a panel that jumps or
flickers, text that clips or wraps badly, a picture cut, stretched or missing a font, a lens that lands off its
button, a turn or a sweep that plays twice or not at all, a lean that sticks, motion under reduced motion), the
finding gives `## Steps` instead: the browser and the window size, what to do, what you see, and the clause it
breaks.
