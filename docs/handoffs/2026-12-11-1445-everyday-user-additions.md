# Handoff 2026-12-11 14:45 — everyday-user additions (after beta integration)

## Objective

Owner's last request (verbatim): "add 2. please — and find some more relevant information to the
everyday users of current models and propose some to add to the essay — review, use agents, focus
on quality". "2." = the TokSuite proposal (A2) from `research/editorial/addition-proposals-2026-12-10.md`.

Both parts are done and committed locally; nothing from this round is pushed yet.

## Waiting on the owner

Last question to the owner (verbatim): "Which of the five should I build, and should the TokSuite
paragraph go live now or together with them?"

Do not push to main before the owner answers: a push to `main` deploys GitHub Pages
(`.github/workflows/deploy.yml`).

## Current state

- Repo `/home/jsvoboda/Projects/token-atlas`, branch `pass-10`, working tree clean.
- `origin/main` = `973f56d` (live at https://jaromirsvoboda.github.io/token-atlas/; deploy verified
  2026-12-11 ~12:50). Local `main` was fast-forwarded to `973f56d` too.
- Local, unpushed on `pass-10`:
  - `562e090` §5: TokSuite paragraph (`src/lib/VocabTradeoff.svelte` `data-testid="vocab-toksuite"`,
    test in `VocabTradeoff.test.ts`, ledger C-177). Editor graded the first draft B−; the
    rewrite applied the editor's fixes (non-embedding params, perturbation wording, the paper's
    "lower canonical performance" caveat, "suspect" not "credit", split paragraph). Not re-graded
    after the rewrite.
  - `d2e7e9f` `research/editorial/everyday-user-proposals-2026-12-11.md`: five ranked, verified
    proposals with sources (1 chat meter resends history; 2 image tokens widget; 3 same data in
    formats figure + HTML vs text; 4 context rot; 5 thinking eats the output cap).
- Push recipe used before: `git push origin pass-10:main` (do NOT `git push origin pass-10`; that
  created a stray remote branch once, deleted).

## Decisions and evidence

- Earlier today: opencode/qwen beta work integrated (`973f56d`) after two Claude reviews; C-175
  and C-176 (qwen's "FALSE" flags) re-graded TRUE; pricing re-verified (all 18 rows) → `PRICING_VERIFIED`
  2026-12-11.
- Verifier corrections baked into the proposals doc: OpenAI cache TTL is 30 min for GPT-5.6+ (5–10
  min only for earlier models); the Anthropic sentence "Thinking counts toward max_tokens even when…"
  does not exist (paraphrase only); Gemini "258 tokens / 768-px tiles" and "32 tokens/s audio" are
  older rules, not Gemini 4; the vision page names only "Claude 4.7 and later" for the high-res tier.
- Format counts re-run by script (o200k): CSV 551, Markdown 669, compact JSON 857, YAML 1,038,
  pretty JSON 1,336, XML 1,552; HTML synthetic examples — re-measure on a real saved page before
  shipping.
- Rejected from the 2026-12-10 proposals: new security/quality section; C1/C2/D1/E1/E4 (already
  covered); B3 TokenBreak, A3, A4 (weak sources).
- Not pushed: beta repo `jaromirsvoboda/token-atlas-beta` and local orphan branch `beta-deploy` left
  in place (TODO.md lists the decision for the owner).

## Verification run

- After TokSuite: `npx vitest run` 578/578, `npm run check` clean (Pages build last run before the
  TokSuite commit; rerun before pushing).
- Ephemeral evidence (may vanish): `/tmp/claude-1001/s/522922004448/scratchpad/` — `toksuite/r.txt`
  (paper text), `research-format/measure.mjs`, `verify-media/`, `verify-chat/`.

## Remaining work

1. Get the owner's answer (which proposals to build; whether to publish TokSuite now).
2. If publishing: `VITE_BASE=/token-atlas/ npm run build`, then `git push origin pass-10:main`, then
   `gh run watch` the deploy and confirm the live bundle (fetch with `/usr/bin/curl`; plain `curl`
   is wrapped by safe-web).
3. Build the chosen proposals from `research/editorial/everyday-user-proposals-2026-12-11.md`; each
   needs a ledger entry, tests, an independent editor/review pass (owner wants grade A prose and
   figures over tables), and screenshots at 375/1280 px (headless Firefox via a temporary harness
   page worked; delete it afterwards).
4. Update TODO.md for this round.

First command on resume:

```
cd /home/jsvoboda/Projects/token-atlas && git status --short && git log --oneline origin/main..HEAD
```
