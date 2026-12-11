# Handoff 2026-12-11 18:00 — building the everyday-user additions

## Objective

Owner (verbatim): "please do 1., 2. (but without the image picker, I dont want users to have to do
that, just some examples of sizes/tokens), 3., 4. (but we have to have numbers for current models)
and 5. ... and please see whther the TokSuite is a valid result, not disputed, if it's just a
one-off thing not illustrating some deeper truth, we should probably leave it out after all".

## State (uncommitted on `pass-10`, base d2e7e9f; nothing pushed)

- New components wired into §8 (App.svelte order: PriceSpread, CostCalculator, RequestLedger,
  ImageTokens, StructuredTax, FormatCost, CachingSimulator, ChatMeter, ContextRot, CostReference).
- RequestLedger: thinking paragraph; "Beyond text" cartouche removed.
- VocabTradeoff: TokSuite paragraph rewritten (valid result; mechanism sentence dropped).
- FieldGuide: nine rules; App lede "Nine rules".
- Ledger C-177…C-182 updated with the first editor round; TODO.md section added.
- Temporary screenshot harness: `harness.html` + `src/harness.ts` (DELETE before commit); a vite dev
  server on port 5199 may still be running (started by this session).

## Done (18:30)

- Two editor rounds applied (round 1 caught MRCR = similarity score, GraphWalks = OpenAI's test,
  Lopardo reanalyses TokSuite's and Schmidt's models; round 2 caught "maximum at any effort" ≠
  "highest effort" and a parameter-count regression). Not re-graded after round 2's fixes.
- Adversarial code review: imageTokens.ts matches img_tokens.py on 20,736 sizes; 14 layout/edge
  fixes applied and checked in headless Firefox at 375 and 1280 px.
- Harness deleted, dev server stopped. vitest 654/654, svelte-check clean, Pages build OK.
- Committed on pass-10; NOT pushed.

## Next

1. Owner: review and decide on deploy (`git push origin pass-10:main`, then `gh run watch`).
2. Optional third editor pass on the round-2 text.
3. Re-check long-context data when an independent board covers the current models.
