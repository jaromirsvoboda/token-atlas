# token-atlas — TODO

The single source of truth for open work. (CLAUDE.md's "Current status" is the
snapshot; this is the action list.) Last updated 2026-12-08.

**State:** pass 11 nearly done (see below); launching to GitHub Pages is authorised
once the remaining fixes pass their checks.

---

## Pass 11 (2026-12-08): pre-publication review and launch

Six independent Fable reviews (AI tells, editor-in-chief, facts/currency, pricing/lineup,
design/QA, technical/deploy): `research/editorial/pass-11/` (brief: `BRIEF.md`).
Owner decisions (2026-12-08):
- **Go live autonomously** once fixes are applied and checks pass (tests, build, QA, leak
  scan): fast-forward `main`, push, make the repo public, enable Pages, verify the live URL.
- **Structural edits allowed** where reviewers converge; report each in the summary.
- **Refresh the pricing lineup** to the models a reader would use on launch day.
- **Prose bar:** every section at A from an independent editor, not just "passes a tell scanner".

**State 2026-12-08 17:00** (branch `pass-10`; local `main` points at it, not pushed):
three waves applied and merged (wave 1 prose/pricing/NFC data, `REWRITE-BRIEF.md`; wave 2
code/design/a11y, `WAVE2-BRIEF.md`; wave 3 prose round 2 + leftovers, `WAVE3-BRIEF.md`).
Checks at merge: svelte-check 0 errors, 410/410 tests, Pages build OK. Facts round 2 clean
(ledger to C-132). Re-grade 2 (`regrade-2.md`): 5 parts A, 9 A-.

**Remaining before launch:**
1. Read `final-qa.md` (final QA of the build, if written) and `code-review.md`.
2. One last fix lane: `regrade-2.md` P1s (§7 "29 of 39" vs the 31 the rounded buttons show;
   §9 2015 vs "tokenizer-free entries begin in 2021") and its P2/P3s toward all-A;
   `code-review.md` P2s (§1 split callout while loading; six widgets without failure
   handling; cross-row pin in the shared inspector) and P3s; `final-qa.md` findings.
3. Verify: re-grade the changed sections, run check, full tests, Pages build, quick visual QA.
4. Launch: fast-forward `main`, push, make the repo public, enable Pages (workflow build),
   set description/homepage/topics, verify the live URL. Re-run the private-path scrub first.

---

## Pass 10 (2026-10-17/18): decisions and plan

Ten reviews and a synthesis: `research/editorial/pass-10/` (start with SYNTHESIS.md).
Owner decisions (2026-10-18):
- **Structure: "hook + swap".** Cost promise on screen one (subtitle, lede, a bridge paragraph
  naming the bill, the window and the multilingual multiplier); swap §6/§7 (glitch tokens
  follow their §5 setup, multilingual leads into cost); FourAlgorithms and the decoder ring
  become optional expeditions; cut the duplicated explanations; §9 trimmed to an epilogue;
  colophon before the credits.
- **§8: full ledger.** Input + output + reasoning; what a request really contains (system
  prompt, chat template, tool schemas, history); how to count for Claude/Gemini; a multimodal
  note; caching with hit rate and current per-model rules.
- **Pricing:** show today's price plus "rises to X on <date>" for Gemini 4 Argon / 3.8 Flash;
  drop the Groq Llama rows (no public price).
- **Glitch tokens stay on the main path**, corrected (mechanism as hypothesis, 768-D vs 2-D),
  with the two specimen pickers synced and the neighbours labelled.
Hosting: public repo with its own Pages deploy at jaromirsvoboda.github.io/token-atlas/.

**State 2026-10-20:** pass 10 implemented on branch `pass-10` (not yet on `main`): all
review findings applied, §8 full ledger, §6 linked selection, §4 presets, byline
"Created by Jaromír Svoboda and Claude". Checks: svelte-check clean, 256 tests, base-path
build, browser QA (1440/1150/390, light/dark: no overflow, no console errors, no failed
requests, 0 axe violations), leak scan + gitleaks over all 95 commits clean. Waiting for
the owner's read-through on the private preview. Launch steps after the owner's go:
fast-forward `main` to `pass-10` and push; make the repo public; enable Pages
(`build_type=workflow`); verify the live URL. No HN post for now (owner).

---

## Done 2026-06-11 (for context)

- Editor pass-8 fixes: em-dashes to zero (ceiling 0 + invariant), §1 lede
  reframed past-tense + SpellItOut explains why modern models pass the
  strawberry test, README citations corrected.
- Pricing: Mythos preview → **Claude Fable 5 GA $10/$50** (primary-source
  verified; Fable 5 = GA of Mythos, Mythos 5 = unrestricted SKU, same price).
  New guard test: PRICING_SOURCES date must match PRICING_VERIFIED.
- **Uniform pricing source decided:** LiteLLM cost map
  (`raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json`)
  as primary + OpenRouter `/api/v1/models` as cross-check. Caveats: treat
  LiteLLM `0`-price entries as "unknown"; Gemini tiers need `*_above_200k`
  fields. (The weekly cloud drift routine that used them was disabled
  2026-10-18 at the owner's request.)
- App.test §1 flake fixed (15s timeouts).
- New: AtlasNav (sticky section rail), shareable URL state (?text= / ?cost=),
  §10 Field Guide, §5 RegexPlayground behind a "side expedition" disclosure.
- **Embedding cloud SHIPPED**: precompute ran (disk was freed), artifacts in
  public/cloud/ (~800 KB), Canvas viz in §7 with per-specimen neighbors.
  NOTE the honest finding (ledger C-058): the "glitch tokens crowd the
  centroid" legend reproduces only partly on GPT-2 small; prose reports our
  own measurements.
- verify_tokens.py finally executed (.venv tiktoken): all IDs verified.

---

## Done 2026-06-11 (later the same day)

- Token chips: hover no longer shifts layout; tooltip redesigned as a
  reserved one-line inspector strip below the chips (no overlay over prose).
- **Live pricing overlay shipped**: §8 fetches the LiteLLM cost map at view
  time (static JSON, keyless, CORS-open) and overlays rates over the baked
  snapshot, which stays as the offline/failure fallback. All 18 model ids
  mapped (3 aliases). src/lib/data/livePricing.ts + tests.
- Editor pass-9 (prose flow): verdict "reads as one continuous piece".
  Fixed: 3 em-dashes hiding in user-visible DEFAULT demo strings (invariant
  blind spot closed with a new enforced check), FieldGuide multilingual
  rule no longer caps at 2-3×, the 40%-JSON figure framed identically in
  §8 and §10.
- Mobile: §3 BPE chip row now wraps (was a 1166px line forcing 800px page
  overflow at 390px), §8 pricing table scrolls within its own box.

## Now

- **Visual QA pass on the new features** — run the app, check AtlasNav
  positioning, the embedding cloud rendering (50K points, dark mode too),
  Field Guide styling, the details-disclosure. Screenshot before/after.
  (User is reviewing via the private preview.)
- **Mobile / responsive pass, part 2** — overflow bugs fixed; still untested
  by a human on a real phone. Tap targets + the §7 canvas cloud on touch.
- ~~Weekly pricing routine~~: the cloud routine "token-atlas weekly pricing
  drift check" was **disabled 2026-10-18** (owner's request); its issue #2 is
  closed. Pricing is now re-verified by hand (or with the `pricing-freshness`
  agent) before a deploy; the live LiteLLM overlay covers the gap in between.

## Before launch (deploy is on hold)

- GitHub Pages: Vite `base: '/token-atlas/'` + deploy workflow (none exists).
- OG / Twitter-card meta tags + preview image (index.html has none).
- Re-verify pricing within a day or two of launch (volatile; no automatic
  check runs any more, so run the `pricing-freshness` agent or check by hand).
- HN post draft per DESIGN §11 (Tuesday 8-10am US Pacific; title with the
  cost hook).

## Smaller / parked

- Claude Fable 5 tokenizer: presumably inherits the Opus 4.7+ tokenizer
  (Anthropic's pricing-page note covers "Opus 4.7 and later"); not separately
  confirmed for Fable — re-check when Anthropic documents it.
- Embedding-cloud niceties (optional): hover-nearest-token lookup, zoom,
  draw the projected centroid marker.
- `.venv/` is local-only (gitignored); precompute env documented in
  precompute/requirements.txt.
