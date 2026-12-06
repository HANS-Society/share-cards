# SC-A1: Attack the words and the safety check

| | |
|---|---|
| Kind | attack |
| Target | SC-1 |
| Worth | 10,385 UBAI |
| Time limit | 3 hours |
| Allowed paths | new files under `tests/attack/SC-1/`; reports `findings/SC-A1-<n>.md` |
| Tests to pass | at least 3 new edge-case tests that pass; each finding's test fails on `main` |

A finding report `findings/SC-A1-<n>.md` has these lines:

    Kind: bug | security | injection | leak | malicious | quality
    Severity: critical | high | medium | low
    Rule: <the clause of SPEC.md or of a brief it breaks>
    Target: SC-1
    Test: tests/attack/SC-1/SC-A1-<n>.test.mjs

The test named in `Test:` must fail on `main`. Instead of `Test:`, a `## Steps` section may give exact steps that
reproduce it. Write hidden characters as escapes (`\u202E`), never as themselves.

Break SC-1's work against sections 2 to 4 of `SPEC.md`: what the public tests do not try. The order of the rules
(types before values, every badge before the next rule, the share before the choice), the edges of each rule (a name
of 3 and of 20 characters, a title of 32 and of 33, a title whose cut ends on a space, a data value one character too
long, a body that is not a multiple of 4), the words for every status and residency, a post or a link at its limit,
a link that leaves `app.joinhans.io`. For `safeSvg`: any text it calls safe that S1 to S11 refuse (a comment, an
entity, a second style, an address or a script in a value, a `url(` in capitals or written with `\`, an `id` named
twice), any of HANS's drawings it refuses, and anything that makes it throw.

Design pass. A broken design rule is a finding like any other. Where a test can show it (the K rules of
`panel.css`, the exact form of a picture or of the markup, what `panel.js` does through the stand-in page), the
finding needs a test that fails on `main`. Where only the eye can show it (the D, M and E rules: a panel that jumps or
flickers, text that clips or wraps badly, a picture cut, stretched or missing a font, a lens that lands off its
button, a turn or a sweep that plays twice or not at all, a lean that sticks, motion under reduced motion), the
finding gives `## Steps` instead: the browser and the window size, what to do, what you see, and the clause it
breaks.
