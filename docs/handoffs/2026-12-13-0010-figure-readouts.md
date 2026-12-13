# Handoff 2026-12-13 00:10 — exact-value readouts for the essay's figures

## Status (05:50): DONE

The owner answered "Do both please, then push". ae5b520 was pushed and deployed; the readouts were built as aae9369
(five figures: §7 multilingual, §8 caching, chat meter, long context, §6 centroid) and f25a11f (§4 bar counts),
then pushed to main. Everything below is the state before that answer, kept for the record.

## Objective

Owner's requests this session, in order (verbatim):

1. "yes, push and deploy, tell me when it's done" — done (pass-10 deployed).
2. "\"tokens\" word is outside of the prescribed boxes, any other such issues?" — fixed and deployed (d511f3a).
3. Thin empty §4 chips: "that sounds reasonable" — ZWJ labels built and deployed (ad4162c) after "push and redeploy".
4. "the first chart in 8 · What it costs you should support hovering over those price points, so I can easily
   tell precisely tell how much a particular model input (or output for that matter) token costs" — built,
   committed as ae5b520, **not pushed**.
5. Last request: "go through the essay and see whether there is any other place/figure that is similarly
   deficient" — audit done and reported; nothing built yet.

## Waiting on the owner

Two questions asked, no answer yet:

- "Should I push commit ae5b520 to main, which redeploys the live site?" (asked before request 5; the audit
  reply restated that ae5b520 is committed locally and not pushed)
- "Should I build the hover readouts for those five charts and the numbers on the §4 bars?"

Pushing to main deploys the public site (GitHub Pages, `.github/workflows/deploy.yml` on push to main). The
owner has approved each push separately so far; do not push without a yes.

## Current state

- Repo `/home/jsvoboda/Projects/token-atlas`, branch `pass-10`, HEAD `ae5b520`, working tree clean.
- `origin/main` = `ad4162c` (live). `pass-10` is one commit ahead (ae5b520, the §8 price-chart readout).
- Push pattern used: `git push origin pass-10:main` (fast-forward), then `gh run watch <id>` on the deploy run,
  then check that a string from the new code appears in the live JS bundle (use `/usr/bin/curl`; the `curl`
  wrapper on pulsar reroutes through the qwen gateway).

## Decisions and evidence

- ae5b520 (`src/lib/PriceSpread.svelte` + test): the whole row is the hover/tap target (transparent `rect.hit`
  per model, svelte-ignore for a11y click/static warnings); a highlight band, dots grow to r 5.5, and an HTML
  label (`.tip`, `data-testid="spread-tip"`) above the row (below it for the top rows), clamped to the
  figure's measured width using `bind:offsetWidth` (clientWidth missed the border by ~2 px on a 360 px phone).
  A tap pins the label until the same row is tapped again. Prices show at least cents, up to 4 decimals
  (`$0.30`, `$0.075`). Native `<title>` tooltips removed. The hidden screen-reader table uses the same format.
- Audit of all 25 figures (screenshots at 1200 px). Similarly deficient (values not readable, no hover):
  1. §7 multilingual chart (`MultilingualTax.svelte`): GPT-2 circle and GPT-4 tick per row have no values.
  2. §8 caching curve (`CachingSimulator.svelte`): only the top value and break-even labelled.
  3. §8 chat meter curve (`ChatMeter.svelte`): only the end value labelled.
  4. §8 long-context left panel (`ContextRot.svelte`): dots at eight lengths carry no numbers (right panel is fine).
  5. §6 centroid histogram (`CentroidChart.svelte`, inside EmbeddingCloud): only SolidGoldMagikarp is named; other
     specimen lines and the bars have no values.
  Smaller: §4 token-count bars (`TokenizerComparison.svelte`, `figure.bars`) have no numbers (counts are in the
  card headers). §2 BPE chart (`BpeChart.svelte`) is readable through its slider; recommended leaving it.
  Fine already: every other figure prints values or is made of chips/has its own interaction.
- Proposed style for the fixes: same as ae5b520 (whole row or column is the target, label clamped inside the
  chart, tap pins on phones, a test per chart, browser check at 360 and 1440 px, light and dark).
- Earlier this session: §4 card headers now stack name above count; §3 whole-vs-pieces labels stack below
  420 px; §8 PriceSpread's sr-only table is wrapped in a `div.sr-only` (a table ignores the 1 px width and
  made the page scroll sideways at 360 px). Invisible-character chip labels live in `src/lib/invisibles.ts`;
  claims ledger entry C-183 (Unicode UTS #51 quote) covers the §4 legend sentence.

## Verification

- For ae5b520: `npm run check` (0 errors, 0 warnings), `npx vitest run` (65 files, 660 tests passed),
  `VITE_BASE=/token-atlas/ npm run build` succeeded. Browser check (playwright, chromium-1248) hovering/tapping
  first, middle and last rows at 1440 (light) and 360 (dark, touch): label inside the figure in all six cases.
- The overflow sweep (text outside boxes, page sideways scroll) at 360–1440 px was clean after d511f3a apart
  from known false positives (sr-only text, intentionally scrolling tables and `pre` blocks). Not rerun after
  ad4162c or ae5b520.
- The audit was visual only (contact sheets of screenshots); no code changed for it.

## Remaining work

1. Get the owner's answers to the two questions above.
2. If yes to the push: `git push origin pass-10:main`, watch the deploy run, confirm in the live bundle.
3. If yes to the readouts: build in order 1–5 above plus the §4 bar numbers, one commit per chart or a small
   batch; tests + browser check for each; rerun the overflow sweep; then ask before pushing.

## Tools (ephemeral scratch copies saved)

Playwright scripts copied to `~/.local/state/agent-handoffs/token-atlas-tools/` (`sweep.cjs` overflow sweep,
`figs.cjs` screenshots every figure, `shot3.cjs` price-chart hover check). They need playwright installed in a
scratch dir (`npm install playwright` there; it was 1.66.0) and launch the installed browser with
`executablePath: ~/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome`. Serve the build with
`npx vite preview --port 4317 --strictPort` after `npm run build` (stop it by its PID afterwards; `pkill -f`
matching the command line killed the calling shell once).

## First command on resume

```
cd /home/jsvoboda/Projects/token-atlas && git status -sb && git log --oneline origin/main..pass-10
```
Expect a clean tree on pass-10 with only ae5b520 ahead of origin/main.
