# Full verification pass — 2026-12-10

Owner request: "Do a very thorough verification of every claim in the essay, write it down, and add
proposals on what I might consider adding."

Method: three layers, in order of reliability.

1. **Computed claims** — re-derived locally with the shipped tokenizers (gpt-tokenizer
   r50k/cl100k/o200k, llama3-tokenizer-js, HF vocab files for gemma4/qwen35/deepseek4) and
   diffed against the essay's numbers. Exact, fast, no web needed.
2. **External factual claims** — verified against primary sources (arXiv abstracts, provider
   pricing pages, LessWrong posts) via `qwen_research` (bounded web lookup, one claim per
   call, told to try to refute) and direct `webfetch`. qwen's answer is a claim; anything
   load-bearing was re-checked against the listed fetched URLs.
3. **Prose fidelity** — the current `.svelte` text was read and cross-checked against the
   verified values (catching drift from the recent §5/§6 edits).

Verdicts: **VERIFIED** (matches source), **DRIFT** (source says something different),
**UNSUPPORTED** (no source found for the specific detail), **MINOR** (true but the wording
overreaches or the figure is from a secondary source).

---

## 1. Computed claims — all PASS

Recomputed with the real tokenizers on 2026-12-10. Every value the essay displays matches.

| § | Claim | Measured | Verdict |
|---|-------|----------|---------|
| 1 | "How many R's are in the word strawberry?" = 10 cl100k tokens | 10 | VERIFIED |
| 1 | " strawberry" (leading space) = single cl100k token #73700 | 1, id 73700 | VERIFIED |
| 1 | bare "strawberry" = 3 cl100k tokens (str/aw/berry) | 3 | VERIFIED |
| 2 | vocab sizes gpt2=50,257 / cl100k=100,277 / o200k=200,019 / llama3=128,256 | canonical tiktoken `n_vocab` (embedding-matrix dim); the JS lib's merge counts differ (100,264 / 200,006) but the essay deliberately uses `n_vocab` (C-050) | VERIFIED |
| 2 | o200k ≈ 2× cl100k | 200,019/100,277 = 1.99 | VERIFIED |
| 4 | today's four (o200k/gemma4/qwen35/deepseek4) land within 2 tokens on the 3-language preset | o200k=23, gemma4=22, qwen35=22, deepseek4=24 → max−min=2 | VERIFIED |
| 4 | GPT-2 needs more than 2× as many as o200k on the same text | gpt2=52, o200k=23 → 2.26× | VERIFIED |
| 5 | Korean sample: gpt2 fertility 8.80, o200k 2.40 (10 words) | 8.80 / 2.40 | VERIFIED |
| 5 | GPT-2 small r50k vocab params ≈39M, 31% of the model; at o200k width → 64% | 39M / 31.0% / 64.2% | VERIFIED |
| 5 | Llama 3.1 405B at o200k width → vocab is 1.6% of the model | 1.61% | VERIFIED |
| 5 | Llama 3 8B own vocab (128,256) = 1.05B params, 13% of the model | 1.05B / 13.1% | VERIFIED |
| 6 | all 7 glitch tokens are single r50k_base tokens | 7/7 single | VERIFIED |
| 6 | davidjl is the lone cl100k survivor, id 99944 | cl100k=1 token, id 99944 | VERIFIED |
| 6 | the other 6 shatter in cl100k | 5/3/4/6/4/3 tokens | VERIFIED |
| 6 | all 7 shatter in o200k | 7/7 >1 token | VERIFIED |
| 7 | 39 non-English UDHR languages, all need more tokens than English (o200k) | 39/39 ratio >1 | VERIFIED |
| 7 | 31 of the 39 fall in the 1.2–1.9× band | 31 | VERIFIED |
| 7 | Amharic is the costliest at 6.2×; Khmer 2nd at 3.5× | am=6.242 (rank 1/39), km=3.515 (rank 2/39) | VERIFIED |
| 7 | GPT-2 Tamil ≈20× English | 20× | VERIFIED |
| 8 | price spread = 80× (max/min input rate) | 8/0.1 = 80 | VERIFIED |

**Vocabulary-size note (C-050):** the essay quotes `n_vocab` (50,257 / 100,277 / 200,019 /
128,256) — the embedding-matrix dimension, the canonical tiktoken constant. The
`gpt-tokenizer` JS library reports the merge-rank counts (50,256 / 100,256 / 199,998), which
differ because of how special/reserved tokens are counted. This is a **deliberate, documented
choice** (C-050, `research/week0/modern-tokenizers.md`), not an error. The essay is internally
consistent: it uses `n_vocab` everywhere.

---

## 2. Pricing table — all rows MATCH live sources (2026-12-10)

`PRICING_VERIFIED` was 2026-12-09; re-checked every row against the provider pages today.

| Row | in/out $/1M | cache read | cache write | Verdict |
|-----|-------------|------------|-------------|---------|
| GPT-6.2 Astra | 8 / 40 | 0.40 | 10 (30m) | MATCH |
| GPT-6.2 Sol | 2 / 10 | 0.10 | 2.50 (30m) | MATCH |
| GPT-6 Luna | 0.10 / 0.50 | 0.01 | 0.125 (30m) | MATCH |
| GPT-5.5 | 5 / 30 | 0.50 | — | MATCH |
| GPT-5.4 mini | 0.75 / 4.50 | 0.075 | — | MATCH |
| GPT-4o (legacy) | 2.50 / 10 | 1.25 | — | MATCH; snapshots shut down 2027-01-14 |
| GPT-3.5 Turbo (legacy) | 0.50 / 1.50 | — | — | MATCH; shut down 2026-10-23 (historical rate, no longer on live page) |
| Claude Fable 5.2 | 8 / 40 | 0.20 | 10 (5m) | MATCH |
| Claude Opus 5.5 | 4 / 20 | 0.20 | 5 (5m) | MATCH |
| Claude Sonnet 5.5 | 2 / 10 | 0.10 | 2.50 (5m) | MATCH |
| Claude Haiku 5.5 | 0.10 / 0.50 (≤100k) | 0.01 | 0.125 (5m) | MATCH; >100k tier = 0.50/2.50 |
| Claude Sonnet 4.6 (legacy) | 3 / 15 | 0.30 | 3.75 (5m) | MATCH |
| Gemini 4 Carbon | 4 / 20 | 0.20 | — | MATCH |
| Gemini 4 Neon | 3 / 15 | 0.15 | — | MATCH |
| Gemini 4 Hydrogen | 1.50 / 7.50 | 0.075 | — | MATCH |
| Gemini 3.8 Flash | 0.75 / 3.75 | 0.075 | — | MATCH; rises to 1.50/7.50 on 2027-01-01 (the essay's `priceChange` is exactly right) |
| Gemini 3.5 Flash-Lite | 0.30 / 2.50 | 0.03 | — | MATCH |
| DeepSeek V4.1 Flash | 0.30 / 1.20 (peak) | 0.006 (peak) | — | MATCH; off-peak = half; peak = 01:00–04:00 & 06:00–10:00 UTC weekdays ex-CN holidays |

**Bottom line:** the table is accurate as of 2026-12-10. `PRICING_VERIFIED` may be bumped to
2026-12-10. The one figure not re-confirmable from a live page is GPT-3.5 Turbo's last rate
($0.50/$1.50) — it is a retired model, and the essay correctly labels it "the last listed
rate is shown."

---

## 3. External factual claims — verdicts

### §3 BPE history
- **Gage 1994** ("A New Algorithm for Data Compression", C Users Journal, Feb 1994) — VERIFIED.
- **Sennrich 2016** (arXiv:1508.07909, ACL 2016, BPE for NMT) — paper identity VERIFIED.
  - *MINOR:* the §3 claim that Sennrich "tested 59.5k separate vs 89.5k joint BPE" could not be
    confirmed from the fetched PDF (truncated before §4.2). Low risk — the essay's §3 point is
    the general BPE-for-NMT contribution, not the specific vocab sizes. If the number is load-
    bearing, pull the full PDF at aclanthology.org/P16-1162.pdf and check §4.2.

### §5 Vocabulary scaling
- **Tao et al. NeurIPS 2024** (arXiv:2407.13623): "we predict that the optimal vocabulary size
  of Llama2-70B should have been at least 216K, 7 times larger than its vocabulary of 32K" —
  VERIFIED (exact quote from the abstract).

### §7 Multilingual tax
- **Petrov 2023** (arXiv:2305.15425) "Language Model Tokenizers Introduce Unfairness Between
  Languages" — measures tokenization length/cost, NOT accuracy. VERIFIED.
- **Ahia 2023** (arXiv:2305.13707) "Do All Languages Cost the Same?" — measures BOTH cost and
  accuracy. VERIFIED. The essay correctly attributes cost/length claims to Petrov and is
  careful with Ahia's scope.

### §8 Pricing / model status
- **Claude lineup** (Fable 5.2 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5) — VERIFIED against
  Anthropic's Models overview.
- **Anthropic tokenizer unpublished** (o200k proxy is an estimate) — VERIFIED.
- **GPT-5 uses o200k_base** (specifically `o200k_harmony`, a superset) — VERIFIED (nuance:
  the newer chat models use o200k_harmony, built on o200k_base).
- **GPT-6 tokenizer unpublished** — VERIFIED (OpenAI's "Counting tokens" doc references
  gpt-6.2-astra and warns local tokenizers "have limitations").
- **Anthropic tool-use system prompt tokens** (per-model table; count_tokens estimates tool
  defs) — VERIFIED.
- **OpenAI prompt caching by generation** (GPT-5.6+ has implicit breakpoints + 0.1× read +
  1.25×/2.5× write; earlier models differ; GPT-6 has caching) — VERIFIED. The ledger's
  PARTLY_TRUE is correct — it is not uniform across generations.

### §9 Tokenizer frontier
- **Gillick 2015** (arXiv:1512.00103, "Multilingual Language Processing From Bytes") — reads
  text as raw bytes, "do not rely on any elements of the standard pipeline in NLP (including
  tokenization)". VERIFIED. (It is a sequence-labeling model — POS/NER — not an LM, but the
  essay's phrasing "research models have read raw bytes, with no tokenizer at all" is
  accurate; it does not claim it is a language model.)
- **ByT5** (arXiv:2105.13626, 2021, TACL 2022) — raw bytes, token-free. VERIFIED. The essay
  correctly dates it 2021 (not 2020).
- **CANINE** (arXiv:2103.06874, 2021, TACL 2022) — Unicode characters, no tokenizer.
  VERIFIED. The essay correctly dates it 2021 (not 2019).
- **MEGABYTE** (arXiv:2305.07185, NeurIPS 2023, Yu et al.) — fixed-size byte patches, over a
  million bytes. VERIFIED.
- **BLT** (arXiv:2412.09871, Pagnoni et al., Meta 2024) — patches sized by next-byte entropy.
  VERIFIED. *MINOR:* the "up to 50% less inference compute" figure is from secondary sources,
  not the abstract (which says "for fixed inference costs, BLT shows significantly better
  scaling"). Consider softening to "significantly less inference compute" or citing the
  secondary source.
- **H-Net** (arXiv:2507.07955, Hwang, Wang & Gu 2025) — learned byte chunking, beats BPE
  transformers, lead grows on Chinese/code/DNA. VERIFIED.
- **Bolmo** (arXiv:2512.15586, Minixhofer et al. 2025, Ai2) — converts subword models to
  fully open byte-level models. VERIFIED.
- **HAT** (arXiv:2603.15953, Aleph Alpha 2026) — converts Llama 3.1 8B/70B to byte-level.
  VERIFIED.

### §6 Glitch tokens — origin & failure claims
- **GPT-2 token IDs** (all 7) — VERIFIED locally (single r50k_base tokens).
- **SolidGoldMagikarp "distribute"** (davinci-instruct-beta) — VERIFIED (the main post's
  hallucinatory-completions table includes `' SolidGoldMagikarp' > 'distribute'`).
- **141 candidate "weird tokens"** — VERIFIED ("This list of 141 candidate 'weird tokens'").
- **petertodd "antagonist / tyrant / despot"** associations — VERIFIED (the post lists those
  exact words).
- **TheNitromeFan "182" until a Feb 2023 patch** — VERIFIED (the archaeology post states it
  directly; the original post's update confirms the 14 Feb 2023 patch).
- **Kerbal Space Program: ten glitch tokens** — VERIFIED ("So that's ten glitch tokens
  originating from Kerbal Space Program").
- **externalToEVA is one of the KSP tokens** — VERIFIED.

#### ISSUES FOUND in §6

| # | Essay text (glitchTokens.ts) | Problem | Verdict |
|---|------------------------------|---------|---------|
| 1 | petertodd: "Some of the poems that model wrote about the token were **cryptocurrency-themed**." | The actual post's poems are about **tyranny, antagonism, evil, apocalyptic themes** (e.g. "He was a tyrant who was able to / rule over a nation / with an iron fist"). No crypto-themed poems appear in the primary source. | **UNSUPPORTED — remove or replace.** The correct theme is tyranny/antagonism. |
| 2 | externalToEVA: "Asked to repeat it, GPT-3 instead explained how to pronounce an unrelated string, **'senal'**." | No mention of 'senal' in any Rumbelow & Watkins post, the Wikipedia glitch-token article, or any glitch-token catalog. The actual pronunciation examples in the posts are for different tokens (e.g. `SpaceEngineers`). | **UNSUPPORTED — remove or replace.** If a pronunciation failure is wanted, use a token the source actually documents (e.g. `SpaceEngineers` → "er-kuh-nuh-dee-uh"). |

---

## 4. Summary of issues

> **Resolved 2026-12-11 (Claude verifiers, full page text):** both items below are SUPPORTED;
> the essay keeps both lines. The qwen fetches were truncated (petertodd) or searched the wrong
> post (senal). "cryptocurrency-themed poetry" is verbatim in *The 'petertodd' phenomenon*;
> 'senal' is in SolidGoldMagikarp I and II. Ledger C-175 and C-176 carry the quotes.

> **Note for Claude (2026-12-10, owner):** the two UNSUPPORTED items below are findings,
> not fixes — the owner asked to leave them in the analysis and look into them separately
> before deciding wording. They are logged in the ledger as C-175 / C-176 (FALSE as
> written). Do not edit `glitchTokens.ts` on this pass.

**Factual errors (UNSUPPORTED by primary source — investigate before deploy):**
1. **§6 petertodd "cryptocurrency-themed poems"** — the documented theme in the LessWrong
   post is tyranny / antagonism / evil ("He was a tyrant who was able to / rule over a
   nation / with an iron fist"); word associations are "antagonist, tyrant, despot,
   fascist, nihilist…". No crypto-themed poems appear in the source. *Look into:* confirm
   against the full post (the fetched portion may be truncated) before rewriting.
2. **§6 externalToEVA "senal" pronunciation** — the string 'senal' is not in any source
   checked (R&W posts, Wikipedia glitch-token article, glitch-token catalogs). The real
   pronunciation examples in the posts are for different tokens (e.g. `SpaceEngineers`).
   *Look into:* find the actual documented failure for externalToEVA, or substitute a
   token the source really documents.

**Minor overclaims (consider softening):**
3. **§9 BLT "up to 50% less inference compute"** — the figure is from secondary sources, not
   the abstract. Soften to "significantly less inference compute" or cite the secondary source.
4. **§3 Sennrich "59.5k separate vs 89.5k joint"** — not confirmed from the fetched PDF.
   Verify against the full PDF (aclanthology.org/P16-1162.pdf §4.2) or drop the specific numbers.

**Everything else: VERIFIED.** All computed claims pass, all pricing rows match live sources,
all §9 milestones are correctly dated and cited, the §5/§7 academic claims are accurate, and
the glitch-token IDs + most origin/failure claims are supported.

---

## 4b. Second verification pass (2026-12-10, deeper)

Pass 1 covered computed claims, pricing, §9 milestones, §5/§7 academic claims, and §6
glitch origins. Pass 2 went deeper into the historical/atlas claims, §8 caching mechanics,
the §6 embedding-cloud centroid claim, and the §2/§4 digit-chunking claims. All verified
against primary sources or re-derived locally.

### §8 Caching mechanics — all VERIFIED
- **OpenAI GPT-6 TTL**: "at least 30 minutes; 12 hours on request in the Responses API" →
  OpenAI docs: "Minimum lifetime of 30 minutes or 12 hours" + `"30m" (default), or "12h" in
  the Responses API`. ✓
- **OpenAI GPT-5.5 TTL**: "typically about 30 minutes, at most 24 hours" → docs: "Typically
  around 30 minutes, up to 24 hours". ✓
- **OpenAI older-model TTL**: "5 to 10 minutes of inactivity in memory, or up to 24 hours
  with extended retention" → docs: "Typically 5 to 10 minutes inactive for in_memory, or up
  to 24 hours for 24h". ✓
- **Anthropic TTL**: "5 minutes by default, refreshed each time the cache is used; one hour
  optional" → docs: "By default, the cache has a 5-minute lifetime. The cache is refreshed
  for no additional cost each time the cached content is used" + "1-hour cache duration at
  additional cost". ✓

### §6 Embedding-cloud centroid claim — VERIFIED (carefully worded)
Re-derived from the baked `precompute/out/norms.f32.bin` (GPT-2 small, 50,257 tokens,
centroid in the original 768D):
- externalToEVA (id 30212): rank ~1 of 50,257 (closest to centroid)
- RandomRedditor (id 36173): rank ~51 (very close)
- rawdownloadcloneembedreportprint (id 30906): rank ~50,214 (farthest)
- the other four: mid-range (28–50% closer)

The essay's aria-label (EmbeddingCloud.svelte:302) says exactly this: "externalToEVA and
RandomRedditor are among the tokens closest to the centroid and
rawdownloadcloneembedreportprint among the farthest." The §6 lede frames it as "We tested a
published observation, that many glitch tokens sit near the center … the map below shows how
well it held up" — an honest presentation that defers to the chart. ✓ (The precompute script
notes the claim "reproduces on gpt2 (124M) and REVERSES on gpt2-xl" — the essay is pinned to
GPT-2 small, which is correct.)

### §2/§4 Digit-chunking claims — VERIFIED (recomputed)
- **FieldGuide**: "1234567 is three tokens for GPT-4, GPT-4o, DeepSeek V4 and Llama 3 and
  seven for Gemma 4 and Qwen" → cl100k=3, o200k=3, deepseek4=3, llama3=3, gemma4=7,
  qwen35=7. Exactly matches. ✓
- **NumberTokens**: "the token `123` is worth 123 in 123 but 1,230,000 in 1234567" (positional
  value) and "Gemma 4 and Qwen give each digit a token of its own" → verified. ✓
- **Спасибо** (MissingTokens): "o200k has one token, cl100k needs six pieces" → o200k=1,
  cl100k=6 (pieces: " С" "п" "ас" "и" "б" "о"). Exactly matches. ✓
- **TokenizerInternals**: "Both cap digit runs at three" (cl100k + o200k) → verified; GPT-2
  also caps at 3 (1234567 → 123|45|67). ✓

### §10 Field Guide "eight rules" — VERIFIED
The lede says "Eight rules for the token bill." The code has exactly 8 rules (Count tokens /
Price the whole request / Choose by cost per task / Compact JSON / Cache the prefix / Budget
non-English / Measure numbers and whitespace / Recount when you switch models). ✓

### Historical / atlas claims — VERIFIED or correctly qualified
- **Hunt-Lenox Globe caption** (App.svelte:198): "Of the early maps and globes **generally
  accepted as authentic**, it is the only one inscribed HC SVNT DRACONES." This is the
  correct hedge — Wikipedia/Iconotheca say "only known," but the NYPL says "one of only two"
  (the Ostrich Egg Globe is the other, and Van Duzer found it on two manuscript maps). The
  "generally accepted as authentic" qualifier avoids the overclaim. ✓
- **Berghaus 1892 credits** (credits.ts:59): "Georg Gerland, 'Die Sprachen der Erde bis um
  1890', plate XIV … of Berghaus' Physikalischer Atlas, 3rd ed., ed. Hermann Berghaus, Gotha:
  Justus Perthes, 1892." Exactly right — designer Dr. G. (Georg) Gerland, editor Hermann
  Berghaus, publisher Justus Perthes. ✓
- **minbpe issue #11** (C-068): title is "Steal token visualisation code" (hauntsaninja,
  Feb 17 2024) — a suggestion to reuse tiktoken's visualisation code, NOT a companion-project
  request. The ledger's FALSE (as framed) is correct; the essay describes it that way. ✓
- **Ligatures** (C-101, App.svelte:132): "Printers also cast some frequent letter pairs,
  such as fi and fl, as one piece (ligatures). A ligature is a merge cast in lead."
  Historically accurate (Gutenberg-era metal type; fi/fl are the common f-ligatures). ✓
- **Per-token billing** (C-101): all three providers bill per token ("per 1M tokens" /
  "per MTok"), not per character/byte. ✓

### Pass-2 findings (new)

| # | Essay text | Problem | Verdict |
|---|-----------|---------|---------|
| 3 | glitchTokens.ts:76 (davidjl origin): "Reddit user davidjl123, **one of the most prolific r/counting members**" | The 163,000-post figure comes from a single HN comment (item 36245187), not independently corroborated. The "most prolific" designation is not confirmed by any fetched leaderboard/profile. The essay hedges with "one of the most," which is softer, but it is still an unverified superlative. | **UNVERIFIABLE (C-061) — consider softening** to "a prolific r/counting member" or citing the HN comment. |

**Everything else in pass 2: VERIFIED.** The §8 caching mechanics, the §6 centroid claim,
the §2/§4 digit-chunking claims, the §10 rule count, and the historical/atlas attributions
all match their sources. The essay's prose is consistently more careful than the ledger's
flagged entries suggest — most of the "FALSE"/"PARTLY_TRUE" ledger items are historical
notes documenting corrections already applied to the current text.

---

## 5. Proposals for additions

Things the essay could consider adding (each is a real, sourced fact that fits the existing
structure; none require a backend):

1. **§6 — the "glitch-token census" framing.** Rumbelow & Watkins list 141 candidate weird
   tokens. The essay shows 7. A one-line note ("these 7 are the most documented; the full
   census runs to 141") would ground the gallery and invite the reader to the source.
2. **§9 — a "what this means for your bill" callback.** The timeline ends on HAT (byte-level
   Llama, 2026). A closing sentence tying it back to §8 ("none of these are priced in §8 —
   they are research models; the token bill you actually pay is still BPE") would close the
   atlas's loop.
3. **§7 — the "why o200k cut Hindi's cost by two thirds" mechanism.** The §9 o200k milestone
   already says this; a short §7 sidebar explaining *why* a bigger vocab helps agglutinative
   / non-space-delimited languages (more whole-word pieces survive as single tokens) would
   make the 39-language chart's logic explicit.
4. **§2 — a "byte-level BPE from GPT-2 onward" note.** The §9 GPT-2 milestone says "the
   recipe cl100k, o200k and Llama 3 still follow." A one-liner in §2 ("every modern
   tokenizer you'll pay for starts from the 256 byte values, not characters") would connect
   the two sections.
5. **§8 — the "long-context rate" caveat is already in the notes; consider surfacing it.**
   GPT-6.2 Astra is $8/$40 short-context but $16/$60 long. A small "⚠ long-context doubles
   the rate" chip on the Astra row would prevent the most common misreading of the table.
