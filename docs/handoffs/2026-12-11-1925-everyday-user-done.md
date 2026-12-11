# Handoff 2026-12-11 19:25 — everyday-user additions built, awaiting deploy decision

## Objective

Owner's last request (verbatim): "please do 1., 2. (but without the image picker, I dont want
users to have to do that, just some examples of sizes/tokens), 3., 4. (but we have to have
numbers for current models) and 5. ... and please see whther the TokSuite is a valid result, not
disputed, if it's just a one-off thing not illustrating some deeper truth, we should probably
leave it out after all".

The numbers refer to `research/editorial/everyday-user-proposals-2026-12-11.md`: 1 chat meter,
2 image tokens, 3 formats + HTML vs text, 4 context rot, 5 thinking eats the output cap.
All done and committed locally.

## Waiting on the owner

Question asked (verbatim): "Should I push `pass-10` to main to deploy the site?"

Do not push before the owner answers: a push to `main` deploys GitHub Pages
(`.github/workflows/deploy.yml`).

## Current state

- Repo `/home/jsvoboda/Projects/token-atlas`, branch `pass-10`, working tree clean.
- `origin/main` = `973f56d` (live site). Local unpushed commits on `pass-10`:
  `562e090` (TokSuite first version), `d2e7e9f` (proposals research doc), `2dc7004` (this round).
- `2dc7004` adds in §8 (App.svelte order: PriceSpread, CostCalculator, RequestLedger, ImageTokens,
  StructuredTax, FormatCost, CachingSimulator, ChatMeter, ContextRot, CostReference):
  - `ChatMeter.svelte` + `chatCost.ts` (built by qwen; Claude fixed the cache-minimum rule).
  - `ImageTokens.svelte` + `imageTokens.ts` (rules ported from
    `research/editorial/image-token-rules-2026-12-11/img_tokens.py`; 4 fixed example images).
  - `FormatCost.svelte` + `formats.ts` (scripts in `research/editorial/format-measure-2026-12-11/`;
    Wikipedia "Large language model" revision 1390750740: HTML 363,302 vs text 30,494 o200k).
  - `ContextRot.svelte` + `data/longContext.ts` (Context Arena snapshot
    `research/editorial/contextarena-mrcr8-2026-12-11.json`; Gemini 4 Argon card GraphWalks).
  - `RequestLedger.svelte` `ledger-thinking` paragraph; "Beyond text" cartouche removed.
  - `VocabTradeoff.svelte` TokSuite paragraph rewritten; FieldGuide now nine rules.
  - Ledger C-177…C-182 (end of `research/editorial/claims-ledger.md`); TODO.md section
    "Everyday-user additions (2026-12-11 …)".

## Decisions and evidence

- TokSuite: valid (PMLR v306 pp. 2134–2179; ICML 2026 oral), no critique/erratum found; general
  point corroborated (Schmidt et al. EMNLP 2024; Lopardo et al. arXiv:2610.21679, a reanalysis of
  159 models incl. TokSuite's and Schmidt's). The authors' mechanism ("tokenization consistency")
  is speculation and conflicts with BPE-dropout results, so it was cut. Kept, reworded.
- Long context: no independent multi-length benchmark covers Opus 5.5 / Fable 5.2 / GPT-6.x /
  Gemini 4 yet. Current-model numbers come from Google's GraphWalks run (OpenAI's benchmark);
  the independent curve (Context Arena, MRCR v2 8-needle, a similarity score, not % correct) is
  one generation older. GPT-6 Astra 96.3% at 512K–1M on OpenAI's own run ("maximum at any
  effort") is printed as the counterexample.
- Chat meter does not model long-context price tiers; shows a note past 200,000 tokens per request.
- OpenAI cache TTL 30 min for GPT-5.6+, Anthropic 5 min default (both fetched raw 2026-12-11).

## Checks run (2026-12-11 ~18:40)

- `npx vitest run`: 64 files, 654/654 passed. `npm run check`: 0 errors, 0 warnings.
- `VITE_BASE=/token-atlas/ npm run build`: OK.
- Two editor rounds (Opus) applied; not re-graded after round 2's fixes.
- Adversarial code review: imageTokens.ts vs Python on 20,736 sizes, 0 mismatches; 14 layout fixes
  checked in headless Firefox at 375 and 1280 px (harness deleted, dev server stopped).

## Remaining work

1. Get the owner's answer on deploying.
2. If yes: `git push origin pass-10:main` (NOT `git push origin pass-10`), then `gh run watch`
   and confirm the live bundle with `/usr/bin/curl` (plain `curl` is wrapped by safe-web).
3. Optional: a third editor pass on the round-2 text (owner wants grade A everywhere).
4. Later: refresh the long-context figure when an independent board covers current models.

## Traps

- firefox `--screenshot` needs an absolute output path.
- qwen-worker sandboxes cannot read `/tmp/claude-1001/...`; put brief inputs inside the repo.

First command on resume:

```
cd /home/jsvoboda/Projects/token-atlas && git status --short && git log --oneline origin/main..HEAD
```
