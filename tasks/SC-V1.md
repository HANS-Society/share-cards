# SC-V1: Verify the panel on the page

| | |
|---|---|
| Kind | verify |
| Worth | 30,000 UBAI |
| Time limit | 4 hours |
| Allowed paths | new files under `tests/attack/SC-V1/`; reports `findings/SC-V1-<n>.md` |
| Tests to pass | at least 3 new edge-case tests that pass; each finding's test fails on `main` |

A finding report `findings/SC-V1-<n>.md` has these lines:

    Kind: bug | security | injection | leak | malicious | quality
    Severity: critical | high | medium | low
    Rule: <the clause of SPEC.md or of a brief it breaks>
    Target: <the key of the merged task whose work it breaks>
    Test: tests/attack/SC-V1/SC-V1-<n>.test.mjs

The test named in `Test:` must fail on `main`. Instead of `Test:`, a `## Steps` section may give exact steps that
reproduce it. Write hidden characters as escapes (`\u202E`), never as themselves.

Check the whole page against every clause of `SPEC.md`, after the five build tasks and the fixes of the attack round,
as section 9 lists: the page works end to end with the five pieces (T1: each of the six members, every kind and size,
Share on X (its link is X's post page with the post and the link: check the address; there is no need to open X, and
nothing is ever posted), Copy my link, Download PNG and the file it gives, the keyboard (Enter on Share on X; Enter
and Space on each other button), a window 320 pixels wide, reduced motion), the files no task changes are as they were
(T2), K1 to K8 and every public test still hold (T3), and every drawing still matches `reference/` and passes
`safeSvg` (T4). Look at the page (the task file's step 5 says how to open it): `/site/` and `/site/share/sample.html`.
No fix may break a clause that held before.

Design pass. A broken design rule is a finding like any other. Where a test can show it (the K rules of
`panel.css`, the exact form of a picture or of the markup, what `panel.js` does through the stand-in page), the
finding needs a test that fails on `main`. Where only the eye can show it (the D, M and E rules: a panel that jumps or
flickers, text that clips or wraps badly, a picture cut, stretched or missing a font, a lens that lands off its
button, a turn or a sweep that plays twice or not at all, a lean that sticks, motion under reduced motion), the
finding gives `## Steps` instead: the browser and the window size, what to do, what you see, and the clause it
breaks.
