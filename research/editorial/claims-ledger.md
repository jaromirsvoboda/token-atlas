# Persistent claims ledger

Schema, conventions, and rationale: see `README.md` in this directory.

Append claims as `## C-NNN · short title` blocks. Verbatim quotes are
mandatory in the `quote:` field. Append-only history. Archived entries move
to the `## Archived` section at the bottom; never delete.

**Status:** pass #10b on 2026-10-20: final fact pass on 7fab96c..2fe1b16 (C-085 to
C-101, all findings applied before launch; C-033 archived). Pass #10 on 2026-10-17/18: ten independent reviews
(`pass-10/SYNTHESIS.md`). Citations all re-verified (18 arXiv ids); 24 of 82
verifiable claims needed correction, applied in 07a5fa5 (data, pricing) and
a139ffe (prose); new entries C-059 to C-084; pricing rows superseded by the
2026-10-18 refresh are archived. Locations in pass-10 entries are as of
067b4df unless a history line says otherwise.
Prior: pass #8 on 2026-06-11 (full proofread + diff re-ballot). Prior: pass #7 on 2026-06-02 (model/pricing refresh + fact-check). Editor
re-balloted all in-scope prose claims (35 checked, 34/34 verifiable supported);
one MAJOR over-grouped citation found and fixed (see C-052). Pricing table
refreshed to the live provider pages: OpenAI GPT-5 trio → GPT-5.5/5.4 family,
Anthropic Opus 4.7 → 4.8 flagship, Google + Gemini 3.1 Pro (see C-051, C-053).
Prior populate: 2026-05-23 (pass #6), `[CHANGED]` hunks from commit 7637476.

---

## C-001 · " strawberry" (leading space) is single cl100k token #73700
- claim: The string `" strawberry"` (with a leading space) encodes to the single cl100k_base token with id 73700.
- locations:
  - src/lib/StrawberryHook.svelte:6
  - src/lib/StrawberryHook.svelte:46 (callout)
  - src/lib/SpellItOut.svelte:41
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally (gpt-tokenizer cl100k)
- quote: |
    $ node --experimental-strip-types -e 'import("./src/lib/tokenize.ts").then(async ({tokenize})=>{ console.log(JSON.stringify(await tokenize(" strawberry","cl100k"))) })'
    [{"id":73700,"text":" strawberry","bytes":[32,115,116,114,97,119,98,101,114,114,121]}]
- history:
  - 2026-05-23 pass-6 · TRUE · re-computed; one token #73700, 3 R's in text

## C-002 · Bare "strawberry" cl100k splits into three subwords
- claim: The bare string `"strawberry"` (no leading space) splits into three cl100k tokens: `str|aw|berry`.
- locations:
  - src/lib/SpellItOut.svelte:41
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally (gpt-tokenizer cl100k)
- quote: |
    $ node --experimental-strip-types -e '...tokenize("strawberry","cl100k")...'
    [{"id":496,"text":"str"},{"id":675,"text":"aw"},{"id":15717,"text":"berry"}]
- history:
  - 2026-05-23 pass-6 · TRUE · re-computed

## C-003 · Sennrich 2016 tested 59.5k separate vs 89.5k joint BPE on EN-DE and EN-RU; joint won
- claim: Sennrich, Haddow & Birch (arXiv:1508.07909) tested 59,500-merge separate BPE against 89,500-merge joint BPE on both English-German and English-Russian, and reported joint BPE as more effective.
- locations:
  - src/lib/FrontierTimeline.svelte:23
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/1508.07909 (full paper PDF)
- quote: |
    "Table 1 shows BPE with 59 500 merge operations, and joint BPE with 89 500 operations."
    + "Unigram F1 scores indicate that learning the BPE symbols on the vocabulary union (BPE-J90k) is more effective than learning them separately (BPE-60k)."
    + EN-DE results in Table 2, EN-RU results in Table 3 (both compare BPE-60k vs BPE-J90k).
- history:
  - 2026-05-23 pass-6 · TRUE · CHANGED in 7637476; verified against paper body. Joint won on EN-DE (22.8 vs 21.5 BLEU) and was within noise on EN-RU BLEU (20.4 vs 20.5) but won on CHRF3 (53.0 vs 52.7) and on author's stated verdict.
  - 2026-10-17 pass-10 · TRUE · re-fetched PDF v5: "Table 1 shows BPE with 59 500 merge operations, and joint BPE with 89 500 operations." (2026-10-18: the merge counts were cut from the §9 card in a139ffe; claim kept for the record.)

## C-006 · GPT-3.5 Turbo API shutdown scheduled 2026-10-23
- claim: The OpenAI deprecations page lists `gpt-3.5-turbo-0125 | gpt-3.5-turbo, gpt-3.5-turbo-completions` with shutdown date 2026-10-23.
- locations:
  - src/lib/data/pricing.ts:78 (note field on gpt-3.5-turbo)
- type: temporal
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://platform.openai.com/docs/deprecations
- quote: |
    <tr><td>2026-10-23</td><td><code>gpt-3.5-turbo-0125</code> | <code>gpt-3.5-turbo</code>, <code>gpt-3.5-turbo-completions</code></td><td><code>gpt-5.4-mini</code></td></tr>
- history:
  - 2026-05-23 pass-6 · TRUE · verified

## C-011 · GPT-4o input $2.50 / output $10.00 per 1M
- claim: OpenAI's API price for GPT-4o is $2.50 input / $10.00 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:67
  - src/lib/CachingSimulator.svelte:10 (RATE constant)
  - src/lib/CachingSimulator.svelte:87 (footnote "Example rate")
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/openai-gpt-4o (corroborated by artificialanalysis.ai, openrouter.ai)
- quote: |
    "Pricing starts at $2.50 per million input tokens and $10.00 per million output tokens."
- history:
  - 2026-05-23 pass-6 · TRUE · verified across 3 sources

## C-012 · GPT-4o mini input $0.15 / output $0.60 per 1M
- claim: OpenAI's API price for GPT-4o mini is $0.15 input / $0.60 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:68
- type: factual
- verdict: TRUE
- confidence: MEDIUM
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/openai-gpt-4o-mini
- quote: |
    "$0.150 per 1M tokens" / "$0.600 per 1M tokens"
- history:
  - 2026-05-23 pass-6 · TRUE · verified

## C-013 · GPT-3.5 Turbo input $0.50 / output $1.50 per 1M
- claim: OpenAI's API price for GPT-3.5 Turbo is $0.50 input / $1.50 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:75-76
- type: factual
- verdict: TRUE
- confidence: MEDIUM
- volatility: volatile
- source: https://artificialanalysis.ai/models/gpt-35-turbo + https://openrouter.ai/openai/gpt-3.5-turbo
- quote: |
    artificialanalysis: "Pricing for GPT-3.5 Turbo is $0.50 per 1M input tokens (expensive, average: $0.23) and $1.50 per 1M output tokens (somewhat expensive, average: $0.70)."
    openrouter: "Input Price: $0.50 per 1M" "Output Price: $1.50 per 1M"
    (Note: pricepertoken.com dissents with $0.25/$0.75 — appears to be a scrape error on that one site; primary OpenAI page now requires login.)
- history:
  - 2026-05-23 pass-6 · TRUE · two corroborating secondaries; one outlier flagged

## C-015 · Claude Sonnet 4.6 input $3 / output $15 per 1M
- claim: Anthropic's API price for Claude Sonnet 4.6 is $3 input / $15 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:99-100
- type: factual
- verdict: TRUE
- confidence: MEDIUM
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/anthropic-claude-sonnet-4.6
- quote: |
    "$3.00 per million input tokens" / "$15.00 per million output tokens"
- history:
  - 2026-05-23 pass-6 · TRUE · verified

## C-016 · Claude Haiku 4.5 input $1 / output $5 per 1M
- claim: Anthropic's API price for Claude Haiku 4.5 is $1 input / $5 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:109-110
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/anthropic-claude-haiku-4.5
- quote: |
    "Pricing starts at $1.00 per million input tokens and $5.00 per million output tokens."
- history:
  - 2026-05-23 pass-6 · TRUE · verified

## C-017 · Gemini 2.5 Pro input $1.25 / output $10.00 per 1M (≤200K)
- claim: Google's API price for Gemini 2.5 Pro is $1.25 input / $10.00 output per 1M tokens for prompts ≤200K.
- locations:
  - src/lib/data/pricing.ts:131-132
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://ai.google.dev/gemini-api/docs/pricing
- quote: |
    "Input: $1.25, prompts <= 200k tokens" / "Output: $10.00, prompts <= 200k tokens"
- history:
  - 2026-05-23 pass-6 · TRUE · verified against Google's own page

## C-018 · Gemini 2.5 Flash input $0.30 / output $2.50 per 1M
- claim: Google's API price for Gemini 2.5 Flash is $0.30 input / $2.50 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:142-143
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://ai.google.dev/gemini-api/docs/pricing
- quote: |
    "Input: $0.30 (text / image / video)" / "Output: $2.50"
- history:
  - 2026-05-23 pass-6 · TRUE · verified

## C-019 · Gemini 2.5 Flash-Lite input $0.10 / output $0.40 per 1M
- claim: Google's API price for Gemini 2.5 Flash-Lite is $0.10 input / $0.40 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:152-153
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://ai.google.dev/gemini-api/docs/pricing
- quote: |
    "Input: $0.10 (text / image / video)" / "Output: $0.40"
- history:
  - 2026-05-23 pass-6 · TRUE · verified

## C-020 · Gemini 3.5 Flash input $1.50 / output $9.00 per 1M
- claim: Google's API price for Gemini 3.5 Flash is $1.50 input / $9.00 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:121-122
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://ai.google.dev/gemini-api/docs/pricing
- quote: |
    "Input: $1.50" / "Output: $9.00"
- history:
  - 2026-05-23 pass-6 · TRUE · verified

## C-021 · Llama 3.3 70B on Groq input $0.59 / output $0.79 per 1M
- claim: Groq's price for Llama 3.3 70B is $0.59 input / $0.79 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:164-165
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://groq.com/pricing
- quote: |
    "Llama 3.3 70B Versatile: Input: $0.59(1.69M / $1)*  Output: $0.79(1.27M / $1)*"
- history:
  - 2026-05-23 pass-6 · TRUE · verified

## C-022 · Llama 3.1 8B on Groq input $0.05 / output $0.08 per 1M
- claim: Groq's price for Llama 3.1 8B is $0.05 input / $0.08 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:174-175
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://groq.com/pricing
- quote: |
    "Llama 3.1 8B Instant: Input: $0.05(20M / $1)*  Output: $0.08(12.5M / $1)*"
- history:
  - 2026-05-23 pass-6 · TRUE · verified

## C-023 · GPT-4o cache read = 0.5× input (50% off)
- claim: OpenAI's prompt-cache read price for GPT-4o is $1.25 / 1M, i.e. 0.5× the input rate (50% off).
- locations:
  - src/lib/CachingSimulator.svelte:21 (cacheRead constant for OpenAI branch)
  - src/lib/CachingSimulator.svelte:44 (lede prose)
  - src/lib/CachingSimulator.svelte:79 (footnote)
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: WebSearch corroboration (openai.com pricing page lists $1.25/1M cached for GPT-4o; multiple aggregators agree)
- quote: |
    "GPT-4o costs $2.50 per million input tokens and $10.00 per million output tokens" + "cached input pricing at $1.25 per million tokens (50% off)" (web-aggregator summary from artificialanalysis-class secondary).
- history:
  - 2026-05-23 pass-6 · TRUE · CHANGED in 7637476; verified

## C-024 · GPT-5 family cache read ≈ 0.1× input (90% off)
- claim: For GPT-5 (the model the simulator's GPT-5-family claim points at), cached input is approximately 0.1× the standard input rate (90% off).
- locations:
  - src/lib/CachingSimulator.svelte:43-46 (lede)
  - src/lib/CachingSimulator.svelte:80 (footnote)
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/openai-gpt-5
- quote: |
    "Cached$0.125" per 1M (against $1.25 standard input = 0.10×, i.e. 90% off). The newer GPT-5.5 row on openai.com confirms the same pattern: "Input: $5.00 / 1M tokens. Cached input: $0.50 / 1M tokens." (0.10×).
- history:
  - 2026-05-23 pass-6 · TRUE · CHANGED in 7637476; verified for both GPT-5 and GPT-5.5
  - 2026-06-11 pass-8 · TRUE · GPT-5.5/5.4 cached 0.10× re-confirmed; CachingSimulator script comment "GPT-5 family" updated to "GPT-5.4/5.5 era"

## C-025 · Anthropic cache write = 1.25×, cache read = 0.1× at 5-min TTL
- claim: Anthropic's 5-minute-TTL prompt-cache write tokens cost 1.25× the base input price, cache read tokens cost 0.1× the base input price.
- locations:
  - src/lib/CachingSimulator.svelte:17 (writeMult constant)
  - src/lib/CachingSimulator.svelte:21 (cacheRead constant for Anthropic branch)
  - src/lib/CachingSimulator.svelte:46 (lede: "5 min on Anthropic")
  - src/lib/CachingSimulator.svelte:81-82 (footnote)
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/docs/build-with-claude/prompt-caching
- quote: |
    "5-minute cache write tokens are 1.25 times the base input tokens price" / "Cache read tokens are 0.1 times the base input tokens price" / "By default, the cache has a 5-minute lifetime."
- history:
  - 2026-05-23 pass-6 · TRUE · verified against Anthropic docs

## C-026 · OpenAI prompt cache idle TTL is 5–10 minutes
- claim: OpenAI's prompt-cache prefixes evict after 5–10 minutes of inactivity in the default policy.
- locations:
  - src/lib/CachingSimulator.svelte:46 (lede: "5–10 min idle on OpenAI")
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/docs/guides/prompt-caching
- quote: |
    "Cached prefixes generally remain active for 5 to 10 minutes of inactivity, up to a maximum of one hour."
- history:
  - 2026-05-23 pass-6 · TRUE · CHANGED in 7637476; verified

## C-027 · GPT-2 splits 1234567 into 123|45|67 (no 3-digit cap)
- claim: The GPT-2 (r50k) tokenizer splits the number 1234567 into three tokens with text values "123", "45", "67"; it has no ≤3-digit cap.
- locations:
  - src/lib/NumberTokens.svelte:72 (note shows "123|45|67")
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally (gpt-tokenizer gpt2)
- quote: |
    [{"id":10163,"text":"123"},{"id":2231,"text":"45"},{"id":3134,"text":"67"}]
- history:
  - 2026-05-23 pass-6 · TRUE · re-computed

## C-028 · cl100k, o200k, Llama 3 all cap digit runs at 3
- claim: cl100k, o200k, and Llama 3 split 1234567 into 123|456|7, evidencing a ≤3-digit cap in their pre-tokenization regex.
- locations:
  - src/lib/NumberTokens.svelte:72 (note)
  - src/lib/RegexPlayground.svelte:52 (note "watch the long number split into ≤3-digit groups under cl100k/o200k")
  - src/lib/TokenizerInternals.svelte:107 ("Both cap digit runs at three")
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally
- quote: |
    cl100k: 123 | 456 | 7
    o200k:  123 | 456 | 7
    llama3: 123 | 456 | 7
- history:
  - 2026-05-23 pass-6 · TRUE · re-computed

## C-029 · Спасибо is 1 o200k token / 6 cl100k tokens
- claim: The Russian word "Спасибо" encodes to 1 o200k token and 6 cl100k tokens.
- locations:
  - src/lib/TokenizerInternals.svelte:97-98
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally
- quote: |
    o200k: [{"id":175687,"text":"Спасибо"}]  → 1 token
    cl100k: [{"id":19871,"text":"С"},{"id":8164,"text":"п"},{"id":18437,"text":"ас"},{"id":1840,"text":"и"},{"id":10124,"text":"б"},{"id":1482,"text":"о"}]  → 6 tokens
- history:
  - 2026-05-23 pass-6 · TRUE · re-computed

## C-030 · CJK 3-byte char and 4-byte emoji are 1 o200k token / several cl100k fragments
- claim: A typical CJK character (3 UTF-8 bytes) and a typical emoji (4 UTF-8 bytes) each encode to a single o200k token, but to multiple cl100k byte-fragment tokens.
- locations:
  - src/lib/TokenizerInternals.svelte:98-100
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally
- quote: |
    訂 cl100k: 2 tokens (byte fragments); o200k: 1 token
    🙏 cl100k: 3 tokens (byte fragments); o200k: 1 token
    default 'Спасибо! 🙏 購読を解約': o200k ␣🙏 → [113592,237] (2 fragments), ␣購 → [117111,120]; 読/を/解 whole in both; 約 cl100k [27869,226], o200k [34212]
- history:
  - 2026-05-23 pass-6 · TRUE · re-computed
  - 2026-10-23 proofread merge · PARTLY FALSE in context · prose said the default's CJK characters are whole in o200k but fragments in cl100k; true only for 約 (読/を/解 whole in both; ␣🙏 and ␣購 split in o200k). Prose now names 約 and the leading-space split of ␣🙏

## C-031 · " davidjl" is a single cl100k token at id 99944 (lone survivor)
- claim: The string " davidjl" remains a single cl100k_base token with id 99944, the only one of the listed GPT-2 glitch strings to survive as a single token in cl100k.
- locations:
  - src/lib/data/glitchTokens.ts:5,61
  - src/lib/GlitchTokens.svelte (renders the modern split)
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally
- quote: |
    cl100k " davidjl": [{"id":99944,"text":" davidjl","bytes":[32,100,97,118,105,100,106,108]}]
    r50k " davidjl123" → [23282 " davidjl", 10163 "123"] (GPT-2 regex: ` ?\p{L}+| ?\p{N}+` keeps letters and digits in separate pre-tokens)
- history:
  - 2026-05-23 pass-6 · TRUE · re-computed
  - 2026-10-20 pass-10b · TRUE · re-computed [99944]
  - 2026-10-23 proofread merge · origin text said the tokenizer "truncated the handle"; reworded to the pre-tokenizer letter/digit split (glitchTokens.ts davidjl origin)

## C-032 · Seven GPT-2 glitch token IDs verify (SolidGoldMagikarp 43453, petertodd 37444, etc.)
- claim: The seven GPT-2 (r50k_base) ids in `glitchTokens.ts` — 43453, 37444, 42090, 23282, 30906, 30212, 36173 — are all confirmed single tokens for the listed strings (with leading space where shown).
- locations:
  - src/lib/data/glitchTokens.ts:32-90
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally (gpt-tokenizer gpt2)
- quote: |
    " SolidGoldMagikarp"  → id 43453
    " petertodd"          → id 37444
    " TheNitromeFan"      → id 42090
    " davidjl"            → id 23282
    "rawdownloadcloneembedreportprint" → id 30906
    " externalToEVA"      → id 30212
    " RandomRedditor"     → id 36173
- history:
  - 2026-05-23 pass-6 · TRUE · re-computed all 7

## C-034 · Sennrich et al. "Neural Machine Translation of Rare Words with Subword Units" cite
- claim: Sennrich, Haddow & Birch (2016, ACL; arXiv:1508.07909) introduced subword segmentation for NMT and the paper title is as cited.
- locations:
  - src/lib/FrontierTimeline.svelte:24
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/1508.07909
- quote: |
    title: "Neural Machine Translation of Rare Words with Subword Units"
    authors: Sennrich, Rico; Haddow, Barry; Birch, Alexandra
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match

## C-035 · Petrov 2023 (arXiv:2305.15425) "Language Model Tokenizers Introduce Unfairness Between Languages"
- claim: arXiv:2305.15425 is Petrov et al. on multilingual tokenizer unfairness, supporting that fertility differences predict cost across languages.
- locations:
  - src/lib/MultilingualTax.svelte:110
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2305.15425
- quote: |
    "Language Model Tokenizers Introduce Unfairness Between Languages" — abstract: "The same text translated into different languages can have drastically different tokenization lengths, with differences up to 15 times in some cases."
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match

## C-036 · Ahia 2023 (arXiv:2305.13707) "Do All Languages Cost the Same?"
- claim: arXiv:2305.13707 is Ahia et al. on tokenizer-driven multilingual pricing inequity.
- locations:
  - src/lib/MultilingualTax.svelte:110
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2305.13707
- quote: |
    "Do All Languages Cost the Same? Tokenization in the Era of Commercial Language Models" — abstract names 22 typologically diverse languages and OpenAI API pricing.
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match

## C-037 · Lundin 2025 (arXiv:2509.05486) — fertility predicts accuracy across languages
- claim: arXiv:2509.05486 is "The Token Tax: Systematic Bias in Multilingual Tokenization" (Lundin et al.) and supports that fertility (tokens/word) predicts both cost and accuracy.
- locations:
  - src/lib/MultilingualTax.svelte:110
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2509.05486
- quote: |
    "fertility (tokens/word) reliably predicts accuracy" + "doubling token count results in quadrupled training expenses"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-10-17 pass-10 · TRUE · prior quote half was not verbatim; abstract reads "fertility (tokens/word) reliably predicts accuracy". Now published at AfricaNLP 2026.

## C-038 · arXiv:2402.14903 — right-to-left grouping (commas) improves arithmetic
- claim: arXiv:2402.14903 supports the claim that right-to-left tokenization (e.g. by inserting commas) measurably improves arithmetic accuracy in GPT-3.5/4.
- locations:
  - src/lib/NumberTokens.svelte:77
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2402.14903
- quote: |
    "right-to-left tokenization (enforced by comma separating numbers at inference time) leads to largely improved performance."
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match

## C-039 · xVal (arXiv:2310.02989) encodes numbers as a single value-scaled token
- claim: arXiv:2310.02989 is the xVal paper and proposes continuous numerical tokenization (value-scaled single-token encoding).
- locations:
  - src/lib/NumberTokens.svelte:78
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2310.02989
- quote: |
    "xVal: A Continuous Numerical Tokenization for Scientific Language Models" — "a strategy for continuously tokenizing numbers within language models"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match

## C-040 · Tao et al. NeurIPS 2024 (arXiv:2407.13623) — Llama2-70B "deserves" ≥216K vocab
- claim: arXiv:2407.13623 (Tao et al., "Scaling Laws with Vocabulary") predicts Llama2-70B should have a vocabulary of at least 216K (7× larger than its shipped 32K).
- locations:
  - src/lib/VocabTradeoff.svelte:94-96
- type: attribution
- verdict: MOSTLY_TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2407.13623
- quote: |
    "we predict that the optimal vocabulary size of Llama2-70B should have been at least 216K, 7 times larger than its vocabulary of 32K."
- history:
  - 2026-05-23 pass-6 · MOSTLY_TRUE · prose says "a 70B model deserves a ~216K vocabulary" — paper specifies *Llama2*-70B and uses "at least 216K" as a lower bound, not "~216K". Minor under-specification; the prose softens the claim with its own caveat ("This is one paper's prediction, not yet cross-validated consensus.").
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-10-17 pass-10 · MOSTLY_TRUE → fixed 2026-10-18 (a139ffe): prose now says "Llama 2 70B should have had a vocabulary of at least 216K, seven times the 32K it shipped with".

## C-041 · arXiv:2505.14172 — "Strawberry Problem" paper supports late-emergence character understanding
- claim: arXiv:2505.14172 is "The Strawberry Problem: Emergence of Character-level Understanding in Tokenized Language Models" and supports the claim that character/spelling understanding emerges late in training.
- locations:
  - src/lib/SpellItOut.svelte:84
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2505.14172
- quote: |
    "Large Language Models (LLMs) consistently fail at simple character-level tasks, such as counting letters in words, due to a fundamental limitation: tokenization."
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match

## C-042 · arXiv:2412.18626 — counting letters in LLMs is its own difficulty
- claim: arXiv:2412.18626 supports the claim that counting is a difficulty distinct from spelling/tokenization in LLMs.
- locations:
  - src/lib/SpellItOut.svelte:84
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2412.18626
- quote: |
    Title: "Why Do Large Language Models (LLMs) Struggle to Count Letters?" — paper studies "the inability of many LLMs to count the number of 'r' letters in 'strawberry'" and finds the counting operation, not letter recognition, is the locus of failure.
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match

## C-043 · ByT5 (arXiv:2105.13626) — tokenizer-free byte-level encoder
- claim: arXiv:2105.13626 is the ByT5 paper, supporting that tokenizer-free byte-level models exist.
- locations:
  - src/lib/ByteVsSubword.svelte:64
  - src/lib/FrontierTimeline.svelte:46
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2105.13626
- quote: |
    "ByT5: Towards a token-free future with pre-trained byte-to-byte models"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match

## C-044 · CANINE (arXiv:2103.06874) — character-level (not byte) tokenization-free encoder
- claim: arXiv:2103.06874 is CANINE, a tokenization-free encoder. NB: CANINE is character-level, not byte-level, contrary to a potential misreading of the prose.
- locations:
  - src/lib/FrontierTimeline.svelte:45 ("CANINE and ByT5 drop the vocabulary entirely and operate on characters / bytes")
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2103.06874
- quote: |
    "CANINE: Pre-training an Efficient Tokenization-Free Encoder for Language Representation" — "operates directly on character sequences, without explicit tokenization or vocabulary."
- history:
  - 2026-05-23 pass-6 · TRUE · the prose accurately writes "characters / bytes" capturing both lineages
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match

## C-045 · MEGABYTE (arXiv:2305.07185) — million-byte sequences
- claim: arXiv:2305.07185 is MEGABYTE, scaling byte-level modeling to long sequences.
- locations:
  - src/lib/ByteVsSubword.svelte:64
  - src/lib/FrontierTimeline.svelte:52
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2305.07185
- quote: |
    "MEGABYTE: Predicting Million-byte Sequences with Multiscale Transformers"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match

## C-046 · BLT (arXiv:2412.09871) matches Llama 3 at up to 50% fewer inference FLOPs
- claim: The Byte Latent Transformer (Meta, arXiv:2412.09871) matches Llama 3 in benchmarks while using up to 50% fewer inference FLOPs via learned dynamic byte patches.
- locations:
  - src/lib/ByteVsSubword.svelte:65
  - src/lib/FrontierTimeline.svelte:58
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2412.09871 (paper body / press)
- quote: |
    "BLT can match the performance of tokenization-based models like Llama 3 at scales up to 8B and 4T bytes, and can trade minor losses in evaluation metrics for up to 50% reductions in inference FLOPs."
- history:
  - 2026-05-23 pass-6 · TRUE · verified (abstract doesn't say it; body does)
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-10-17 pass-10 · TRUE · "Overall, BLT matches training flop-controlled performance of Llama 3 while using up to 50% fewer flops at inference (§5)." §9 card reworded to match (a139ffe).

## C-047 · H-Net (arXiv:2507.07955) — learned chunking beats BPE on Chinese, code, DNA
- claim: arXiv:2507.07955 (Hwang, Wang, Gu) is H-Net, dynamic-chunking architecture that outperforms BPE tokenized pipelines particularly on Chinese, code, and DNA.
- locations:
  - src/lib/ByteVsSubword.svelte:66
  - src/lib/FrontierTimeline.svelte:67
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2507.07955
- quote: |
    "Dynamic Chunking for End-to-End Hierarchical Sequence Modeling" — abstract names languages/modalities "with weaker tokenization heuristics, such as Chinese and code, or DNA sequences (nearly 4x improvement in data efficiency over baselines)."
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match

## C-048 · Unigram LM + SentencePiece (arXiv:1804.10959, 1808.06226)
- claim: arXiv:1804.10959 (Kudo 2018) introduces the Unigram subword segmentation algorithm with subword regularization, and arXiv:1808.06226 (Kudo & Richardson 2018) is the SentencePiece paper that trains directly from raw sentences with no pre-tokenization.
- locations:
  - src/lib/FrontierTimeline.svelte:31
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: arXiv:1804.10959 + arXiv:1808.06226
- quote: |
    1804.10959: "a new subword segmentation algorithm based on a unigram language model" + "trains the model with multiple subword segmentations probabilistically sampled during training"
    1808.06226: "SentencePiece can train subword models directly from raw sentences, which allows us to make a purely end-to-end and language independent system."
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match

## C-049 · Four-algorithms demo trained on Alice in Wonderland with 1,000-token vocab
- claim: The §3 FourAlgorithms component uses BPE/WordPiece/Unigram tokenizers trained on Alice's Adventures in Wonderland with a 1,000-token vocabulary budget.
- locations:
  - src/lib/FourAlgorithms.svelte:24-26 (prose: "Trained on Alice in Wonderland with a 1,000-token budget")
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: src/lib/data/mini-tokenizers.json (locally generated)
- quote: |
    source: "Lewis Carroll, Alice's Adventures in Wonderland (Project Gutenberg #11, public domain)"
    vocabSize: 1000
    bpe.vocab length = 1000, wordpiece.vocab length = 1000
- history:
  - 2026-05-23 pass-6 · TRUE · verified against data file

## C-050 · Vocab sizes: gpt2=50,257; cl100k=100,277; o200k=200,019; llama3=128,256
- claim: Per the shipped tokenizers' n_vocab, vocabulary sizes are 50,257 / 100,277 / 200,019 / 128,256.
- locations:
  - src/lib/TokenizerInternals.svelte:9
  - src/lib/VocabTradeoff.svelte:8-12
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: pinned by editorial-invariants.test.ts (mechanical invariant)
- quote: |
    Test suite green at HEAD (vitest run src/lib/editorial-invariants.test.ts → 5 passed).
- history:
  - 2026-05-23 pass-6 · TRUE · mechanical invariant passes; deferred to test

## C-052 · Petrov 2023 & Ahia 2023 scope = cost/length, NOT accuracy
- claim: arXiv:2305.15425 (Petrov) and arXiv:2305.13707 (Ahia) address tokenization cost, latency, and context-window consumption across languages — not downstream model accuracy. Only Lundin 2025 (arXiv:2509.05486) supports the accuracy claim.
- locations:
  - src/lib/MultilingualTax.svelte:109-111
- type: attribution
- verdict: PARTLY_TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2305.15425 (editor pass-7 WebFetch)
- quote: |
    Petrov abstract: "the cost of accessing commercial language services, the processing time and latency, as well as the amount of content that can be provided as context to the models" (no accuracy claim).
- history:
  - 2026-06-02 pass-7 · TRUE · MAJOR finding. Prose previously grouped all three cites behind "predicts both cost and accuracy"; split so Petrov/Ahia → cost/latency/context, Lundin → accuracy. FIXED in commit-pending edit.
  - 2026-10-17 pass-10 · PARTLY_TRUE · Ahia DOES address accuracy: "speakers of a large number of the supported languages are overcharged while obtaining poorer results." Prose fixed in a139ffe: Ahia moved to the accuracy clause, Petrov keeps cost/latency/context (see C-073).

## C-054 · README cite: Dixit & Dixit "The Script Tax" arXiv:2602.11174 (2026)
- claim: The paper exists with those authors; but the essay never cites it, so README's original "relies on" framing overstated.
- locations:
  - README.md (Academic References)
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2602.11174 (editor pass-8 WebFetch)
- quote: |
    "The Script Tax: Measuring Tokenization-Driven Efficiency and Latency Disparities in Multilingual Language Models", authors Aradhya Dixit, Shreem Dixit, 2026.
- history:
  - 2026-06-11 pass-8 · TRUE · paper + authors confirmed; README fixed: moved to "Further reading (not cited in the essay)"; the relies-on list now names Petrov/Ahia/Lundin/Maksymenko & Turuta (the papers actually cited).
  - 2026-10-17 pass-10 · TRUE · re-verified (arXiv API).

## C-055 · README cite: Frontiers Ukrainian tokenization (Maksymenko & Turuta 2025)
- claim: "Tokenization efficiency of current foundational large language models for the Ukrainian language", Frontiers in AI vol. 8 art. 1538165 (2025), is the real source behind the "Frontiers 2025" shorthand.
- locations:
  - README.md (Academic References)
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: frontiersin.org 10.3389/frai.2025.1538165
- quote: |
    "Tokenization efficiency of current foundational large language models for the Ukrainian language", Maksymenko & Turuta, Frontiers in AI vol. 8, art. 1538165, 2025.
- history:
  - 2026-06-11 pass-8 · TRUE · README title was truncated; fixed to the full title + authors.
  - 2026-10-17 pass-10 · TRUE (metadata) · README "relies on" overstated; moved to further reading in 07a5fa5 (see C-079).

## C-056 · §8 estimate-note: Opus 4.7+ tokenizer "up to 35% more tokens" (visible prose)
- claim: Anthropic's docs state the Opus 4.7+ tokenizer may use up to 35% more tokens for the same fixed text; quoted in §8's estimate note (and §10 field guide).
- locations:
  - src/lib/CostCalculator.svelte (estimate-note)
  - src/lib/FieldGuide.svelte (rule 7)
- type: factual
- verdict: FALSE (fixed 2026-10-18)
- confidence: HIGH
- volatility: volatile
- source: inherits C-053's Anthropic-docs quote
- quote: |
    "Opus 4.7 and later use a new tokenizer compared to previous models … This new tokenizer may use up to 35% more tokens for the same fixed text."
- history:
  - 2026-06-11 pass-8 · TRUE · claim verified; the sentence's banned em-dash (introduced 1a0c117) fixed; invariant ceiling lowered 2 → 0, which immediately caught a second em-dash in the Berghaus caption (also fixed).
  - 2026-06-11 pass-9 · process note · the em-dash invariant had a blind spot: templateOnly() strips script blocks, so em-dashes in user-visible DEFAULT demo strings (TokenizerComparison, RegexPlayground, ByteVsSubword) escaped it. All three replaced and a new enforced check added covering script-block string literals.
  - 2026-10-17 pass-10 · FALSE · (a) Anthropic now says "approximately 30 percent more tokens for the same text than earlier models", not "up to 35%"; (b) FieldGuide and the Opus 4.8 note compared against "an o200k-based estimate", which Anthropic never says (present since b04e133; pass-8 missed it). Fixed: pricing.ts header and notes (07a5fa5), FieldGuide rule (a139ffe); CostCalculator footnote is being rebuilt in the §8 rework.

## C-058 · Our own centroid reproduction: the GPT-2-small "glitch tokens crowd the centroid" legend holds only partly
- claim: Measured on GPT-2 small wte (raw 768D, Euclidean dist-to-centroid, precompute 2026-06-11): ␣externalToEVA (percentile 0.00%) and ␣RandomRedditor (0.10%) sit essentially at the centroid; ␣SolidGoldMagikarp (28.6%), ␣petertodd (35.5%), ␣TheNitromeFan (41.7%), ␣davidjl (49.9%) sit mid-cloud; rawdownloadcloneembedreportprint (99.9%) is nearly the farthest token. L2 norms tell the same mixed story (Magikarp at the 53rd percentile of norms).
- locations:
  - src/lib/EmbeddingCloud.svelte (reading copy)
  - src/lib/GlitchTokens.svelte (mechanism paragraph, "only partly true")
  - public/cloud/cloud.meta.json (per-specimen percentiles)
- type: factual (own measurement)
- verdict: TRUE
- confidence: HIGH
- volatility: stable (artifact committed; deterministic seed 42)
- source: precompute/build_embedding_cloud.py build log, 2026-06-11
- quote: |
    glitch dist-to-centroid ranks (0 = closest of 50257): 43453 ' SolidGoldMagikarp' rank 14356 percentile 0.2857 · 30212 ' externalToEVA' rank 0 percentile 0.0000 · 30906 'rawdownloadcloneembedreportprint' rank 50213 percentile 0.9991
- history:
  - 2026-06-11 pass-8 · TRUE · anti-embarrassment build-log check caught that the literature's tidy "cluster near the centroid" summary does NOT reproduce for most classic specimens in raw GPT-2-small space; both §7 prose blocks rewritten to report our measurement honestly and attribute the original claim to Rumbelow & Watkins.

## C-059 · SolidGoldMagikarp "distribute" came from davinci-instruct-beta, not text-davinci-003
- claim: In Rumbelow & Watkins (2023), the reply "distribute" to a request to repeat " SolidGoldMagikarp" came from GPT-3 davinci-instruct-beta at temperature 0.
- locations:
  - src/lib/data/glitchTokens.ts:44
- type: attribution
- verdict: FALSE (as currently written: "text-davinci-003")
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation
- quote: |
    "So we decided to use GPT-3 davinci-instruct-beta, with temperature 0" … "′ SolidGoldMagikarp ’ > ‘distribute’"
- history:
  - 2026-10-17 pass-10 · FALSE · prose names text-davinci-003; a commenter using text-davinci-003 got "disperse"
  - 2026-10-18 · fix: 07a5fa5

## C-060 · TheNitromeFan "182" was ChatGPT, until the 2023-02-14 patch
- claim: ChatGPT replied "182" when asked to repeat " TheNitromeFan", until OpenAI's 2023-02-14 patch.
- locations:
  - src/lib/data/glitchTokens.ts:64
- type: attribution
- verdict: PARTLY_TRUE (prose says "models")
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/8viQEp8KBg2QSW4Yc/solidgoldmagikarp-iii-glitch-token-archaeology
- quote: |
    "the string “182″ which ChatGPT was hallucinating for the token ’ TheNitromeFan’ until the 2023-02-14 patch."
- history:
  - 2026-10-17 pass-10 · PARTLY_TRUE · fix W7
  - 2026-10-18 · fix: 07a5fa5

## C-061 · davidjl: 163,000 posts and the "jdnl" example
- claim: davidjl123 made ~163,000 r/counting posts; GPT-4 spelled " davidjl" as "jdnl".
- locations:
  - src/lib/data/glitchTokens.ts:74-75
- type: factual
- verdict: UNVERIFIABLE (jdnl) / PARTLY_TRUE (163,000: one HN commenter)
- confidence: MEDIUM
- volatility: stable
- source: https://news.ycombinator.com/item?id=36242914 (pages 1-2 searched)
- quote: |
    "the davidjl user has 163,000 posts on reddit simply counting increasing numbers" ; no occurrence of "jdnl"; closest: "in 4: The string "ださい" repeats as follows"
- history:
  - 2026-10-17 pass-10 · UNVERIFIABLE · fixes U1, U4
  - 2026-10-18 · fix: 07a5fa5

## C-062 · petertodd: completions turn negative; handle belongs to Bitcoin dev Peter Todd
- claim: davinci-instruct-beta substitutes words such as antagonist, tyrant, despot for " petertodd"; the handle is Bitcoin developer Peter Todd's GitHub and Reddit name. "Scraped via early crypto correspondence and spam" is unsourced.
- locations:
  - src/lib/data/glitchTokens.ts:53-54
- type: attribution
- verdict: TRUE (failure) / UNVERIFIABLE (origin wording)
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/jkY6QdCfAXHJk3kea/the-petertodd-phenomenon ; Magikarp III
- quote: |
    "‘tyrant’, ‘antagonist’, ‘entitlement’ and ‘neoliberalism’ are the most common substitutions for ‘ petertodd’" ; "his Github and Reddit handles are ‘petertodd’"
- history:
  - 2026-10-17 pass-10 · origin fix U2
  - 2026-10-18 · fix: 07a5fa5

## C-063 · externalToEVA comes from Kerbal Space Program
- claim: " externalToEVA" is one of ten GPT-2 glitch tokens traced to Kerbal Space Program files.
- locations:
  - src/lib/data/glitchTokens.ts:94
- type: factual
- verdict: TRUE (prose "code / scrape artifact" is imprecise)
- confidence: HIGH
- volatility: stable
- source: Magikarp III (8viQEp8KBg2QSW4Yc)
- quote: |
    "these two tokens turn out to come from the same source, along with ExternalToEVA … So that's ten glitch tokens originating from Kerbal Space Program."
- history:
  - 2026-10-17 pass-10 · fix W8
  - 2026-10-18 · fix: 07a5fa5

## C-064 · rawdownloadcloneembedreportprint is frequent in OpenWebText and not a clean "unspeakable"
- claim: The token appears in 4,398 of 20,610 OpenWebText files; GPT-3 completions for it were "a predictable truncation".
- locations:
  - src/lib/data/glitchTokens.ts:84-85
  - src/lib/EmbeddingCloud.svelte:186-188
- type: factual
- verdict: TRUE (contradicts prose "missing gradient" for this specimen)
- confidence: MEDIUM (OpenWebText is a recreation of WebText)
- volatility: stable
- source: https://www.lesswrong.com/posts/f4vmcJo226LP7ggmr/glitch-token-catalog-almost-a-full-clear ; Magikarp I footnote
- quote: |
    "the right column is # of files the token was present in (out of 20610)" … ['30906', 'rawdownloadcloneembedreportprint', '4398'] ; "the completion just involved a predictable trunctation"
- history:
  - 2026-10-17 pass-10 · adversarial finding W6
  - 2026-10-18 · fix: 07a5fa5 (card); cloud prose in the §6 rework
  - 2026-10-20 pass-10b · TRUE · re-fetched; "I used OpenWebText, a recreation of GPT2's training data"; cloud prose in EmbeddingCloud.svelte

## C-065 · Centroid hypothesis: true for GPT-2 small and GPT-J, opposite for GPT-2 XL
- claim: Rumbelow & Watkins found anomalous tokens closest to the overall centroid in GPT-2 small and GPT-J, and farthest from it in GPT-2 XL; their headline top-50 list was GPT-J.
- locations:
  - src/lib/GlitchTokens.svelte:21-23
  - src/lib/EmbeddingCloud.svelte:188-189
- type: attribution
- verdict: TRUE (prose "In GPT-2" is imprecise)
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/Ya9LzwEbfaAMY8ABo/solidgoldmagikarp-ii-technical-details-and-more-recent
- quote: |
    "turned out to be correct for GPT2-small and GPT-J. However, the opposite was true for GPT2-xl, where the anomalous tokens tend to be found as far as possible from the overall centroid."
- history:
  - 2026-10-17 pass-10 · TRUE · GPT2-small closest list leads with ' externalToEVA', consistent with C-058
  - 2026-10-18 · fix: §6 rework (GlitchTokens/EmbeddingCloud)
  - 2026-10-20 pass-10b · TRUE · now in the EmbeddingCloud intro: GPT-J and GPT-2 small, opposite in XL

## C-066 · Google's SDK counts Gemini tokens locally with open Gemma tokenizers
- claim: The official google-genai SDK maps gemini-2.5-pro, -flash and -flash-lite to the Gemma 3 tokenizer, and gemini-3.5-flash, -3.1-flash-lite and -3.1-pro-preview to the Gemma 4 tokenizer, for offline text token counting.
- locations:
  - src/lib/CostCalculator.svelte:142-145
  - src/lib/FieldGuide.svelte:38
  - src/lib/data/pricing.ts:10-15
- type: factual
- verdict: TRUE (contradicts prose "Google publishes no tokenizer")
- confidence: HIGH
- volatility: volatile
- source: https://github.com/googleapis/python-genai/blob/main/google/genai/_local_tokenizer_loader.py (commits 2026-06-10, 2026-06-17)
- quote: |
    "gemini-3.5-flash": "gemma4", "gemini-3.1-pro-preview": "gemma4", "gemma4": "google/gemma-4-E4B-it" ; "This class provides a local tokenizer for text only token counting."
- history:
  - 2026-10-17 pass-10 · TRUE · finding W2
  - 2026-10-18 · fix: a139ffe (FieldGuide); §8 footnote in the §8 rework
  - 2026-10-20 pass-10b · TRUE · mapping unchanged (last commit 2026-08-10); §8 prose had over-extended it to the priced rows, corrected (C-090)

## C-067 · Current Claude lineup and Claude tokenizer status (Oct 2026)
- claim: Current Claude models are Fable 5.1, Opus 5.5, Sonnet 5.5 and Haiku 5.5; Anthropic publishes no Claude tokenizer; Claude 4.7+ tokenizer ≈30% more tokens than earlier models.
- locations:
  - src/lib/data/pricing.ts (Anthropic rows)
  - src/lib/CostCalculator.svelte:146-148
- type: temporal
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/about-claude/models/overview ; https://platform.claude.com/docs/en/about-claude/pricing
- quote: |
    "start with Claude Opus 5.5 for most workloads. Use Claude Fable 5.1 for demanding reasoning…" ; "Claude Sonnet 4.6 and earlier models use the previous tokenizer."
- history:
  - 2026-10-17 pass-10 · TRUE · supersedes C-053
  - 2026-10-18 · fix: 07a5fa5
  - 2026-10-20 pass-10b · TRUE · "approximately 30 percent" verbatim in the CostCalculator footnote and RequestLedger

## C-068 · minbpe issue #11 is a code-reuse suggestion, not a companion request
- claim: karpathy/minbpe#11, "Steal token visualisation code", opened 2024-02-18 by hauntsaninja and still open, suggests reusing tiktoken's visualisation code.
- locations:
  - README.md:8
  - CLAUDE.md (anti-embarrassment checkpoints)
- type: attribution
- verdict: FALSE (as framed: "the interactive visualization companion requested in")
- confidence: HIGH
- volatility: volatile (issue state)
- source: gh api repos/karpathy/minbpe/issues/11
- quote: |
    "consider stealing the token visualisation code from here in some form … I've found it can be quite useful to show people the intermediate steps :-)"
- history:
  - 2026-10-17 pass-10 · FALSE · fix W3
  - 2026-10-18 · fix: 07a5fa5 (README), 2026-10-18 (CLAUDE.md)

## C-069 · Berghaus 1892 language plate: designed by Gerland; Heinrich Berghaus died 1884
- claim: "Die Sprachen der Erde bis um 1890" (Abt. VII No XIV, Berghaus' Physikalischer Atlas No 74, 1892 edition ed. Hermann Berghaus) is signed "Entw. v. Dr G. Gerland 188x, Ausg. 1890"; Heinrich Berghaus died 1884.
- locations:
  - src/App.svelte:126
  - src/lib/data/credits.ts:57,67
- type: attribution
- verdict: FALSE (as written: "Heinrich Berghaus & Georg Gerland")
- confidence: HIGH
- volatility: stable
- source: shipped image public/imagery/berghaus-sprachen-1892.webp (margin text); Commons File:Physikalischer_Atlas_1892_(83064525).jpg; en.wikipedia Heinrich_Berghaus
- quote: |
    plate margin: "Entw. v. Dr G. Gerland 188[0/3], Ausg. 1890" ; Commons: "Berghaus, Hermann (1828-1890). Red." ; Wikipedia: "Heinrich Karl Wilhelm Berghaus (3 May 1797 – 17 February 1884)"
- history:
  - 2026-10-17 pass-10 · FALSE · fix W5
  - 2026-10-18 · fix: 07a5fa5 (credits), a139ffe (caption)

## C-070 · "First atlas plate to survey every language on one sheet"
- claim: The Gerland plate was the first atlas plate attempting a single-sheet survey of every language on Earth.
- locations:
  - src/App.svelte:126
- type: comparative
- verdict: UNVERIFIABLE
- confidence: MEDIUM
- volatility: stable
- source: web search (no history-of-cartography source found)
- quote: |
    no single supporting sentence found
- history:
  - 2026-10-17 pass-10 · UNVERIFIABLE · drop (U5)
  - 2026-10-18 · fix: a139ffe (dropped)

## C-071 · Hunt-Lenox Globe is the only known historical map with HC SVNT DRACONES
- claim: The Hunt-Lenox Globe (c. 1510) is the only known historical map bearing "HC SVNT DRACONES".
- locations:
  - src/App.svelte:144-145
- type: factual
- verdict: MOSTLY_TRUE (Ostrich Egg Globe also bears the phrase; its dating is disputed)
- confidence: MEDIUM
- volatility: stable
- source: https://en.wikipedia.org/wiki/Hunt–Lenox_Globe
- quote: |
    "It is notable as the only known example of an historical map actually using the phrase HC SVNT DRACONES (Latin, "here are dragons")."
- history:
  - 2026-10-17 pass-10 · MOSTLY_TRUE
  - 2026-10-18 · fix: a139ffe ("generally accepted")

## C-072 · Llama 2 also splits numbers into individual digits
- claim: Llama 1 and Llama 2 both split all numbers into individual digits.
- locations:
  - src/lib/NumberTokens.svelte:77
- type: factual
- verdict: TRUE (prose omits Llama 2)
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2307.09288
- quote: |
    "As with Llama 1, we split all numbers into individual digits and use bytes to decompose unknown UTF-8 characters."
- history:
  - 2026-10-17 pass-10 · fix I4
  - 2026-10-18 · fix: a139ffe

## C-073 · Ahia 2023 scope: cost and utility (poorer results)
- claim: Ahia et al. analyse cost and utility of OpenAI's API across 22 languages and find overcharging plus poorer results.
- locations:
  - src/lib/MultilingualTax.svelte:109-112
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2305.13707
- quote: |
    "We show evidence that speakers of a large number of the supported languages are overcharged while obtaining poorer results."
- history:
  - 2026-10-17 pass-10 · TRUE · corrects C-052
  - 2026-10-18 · fix: a139ffe

## C-074 · Land & Bartolo 2024: undertrained-token definition and detection
- claim: arXiv:2405.05417 (EMNLP 2024) defines glitch tokens as tokens nearly or entirely absent from model training and detects them across models.
- locations:
  - src/lib/GlitchTokens.svelte:16-21 (proposed cite)
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2405.05417
- quote: |
    "tokens present in the tokenizer vocabulary but that are nearly or entirely absent during model training, have been observed across various models"
- history:
  - 2026-10-17 pass-10 · proposed citation (U7)
  - 2026-10-18 · fix: §6 rework (citation)
  - 2026-10-20 pass-10b · TRUE · citation live in GlitchTokens.svelte (ACL Anthology URL 200)

## C-075 · Bolmo (Ai2, 2025): byteified open models
- claim: Bolmo converts existing subword models into fully open byte-level LLMs that approach subword capability.
- locations:
  - src/lib/FrontierTimeline.svelte (proposed milestone; :65 "strongest sign yet")
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2512.15586
- quote: |
    "Here we introduce Bolmo, a family of fully open byte-level LLMs that approach the capabilities of subword-based systems."
- history:
  - 2026-10-17 pass-10 · stale-timeline finding S5
  - 2026-10-18 · fix: a139ffe (milestone added)

## C-076 · Prompt caching, Oct 2026: OpenAI write fees and 30-min TTL; Anthropic 0.025x/0.05x reads
- claim: OpenAI lists cache-write prices for GPT-6 models and a 30-minute cache lifetime for GPT-5.6+; Anthropic cache reads are 0.025x (Fable 5.1, Mythos 5.1) and 0.05x (Opus/Sonnet 5.5).
- locations:
  - src/lib/CachingSimulator.svelte:41-46,79-80
  - src/lib/FieldGuide.svelte:23
- type: factual
- verdict: TRUE (contradicts prose)
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/docs/pricing ; https://developers.openai.com/api/docs/guides/prompt-caching ; https://platform.claude.com/docs/en/about-claude/pricing
- quote: |
    "gpt-6-astra $10.00 $1.00 $12.50 $50.00" ; "GPT-5.6 and later … A cached prefix remains eligible for reuse for 30 minutes" ; "Cache read (hit) 0.1x base input price (0.025x on Claude Fable 5.1 and Claude Mythos 5.1; 0.05x on Claude Opus 5.5 and Claude Sonnet 5.5)"
- history:
  - 2026-10-17 pass-10 · defer row edits to pricing-audit (S3)
  - 2026-10-18 · fix: a139ffe (FieldGuide); simulator in the §8 rework
  - 2026-10-20 pass-10b · TRUE · extended by C-087/C-088

## C-077 · Carta Marina license quote is on a file page, not the cited category
- claim: The quoted "The author died in 1557…" text appears on File:Carta_Marina_Blüsen.png; the cited category page has no license text; File:Carta_Marina_Orca.jpg uses a life+70 template.
- locations:
  - src/lib/data/credits.ts:100-103
- type: factual
- verdict: PARTLY_TRUE
- confidence: HIGH
- volatility: stable
- source: Commons API action=parse on the category and three files
- quote: |
    File:Carta Marina Blüsen.png: "The author died in 1557, so this work is in the public domain in its country of origin and other countries and areas where the copyright term is the author's life plus 100 years or fewer."
- history:
  - 2026-10-17 pass-10 · fix I7
  - 2026-10-18 · fix: open (credits.ts source URL)

## C-078 · r/counting "single richest source" claim
- claim: The counting subreddit is the single richest source of glitch tokens.
- locations:
  - src/lib/data/glitchTokens.ts:104
- type: comparative
- verdict: MOSTLY_FALSE
- confidence: MEDIUM
- volatility: stable
- source: Magikarp III
- quote: |
    "So that's ten glitch tokens originating from Kerbal Space Program."
- history:
  - 2026-10-17 pass-10 · fix U3
  - 2026-10-18 · fix: 07a5fa5

## C-079 · README "relies on" Maksymenko & Turuta, which the essay never cites
- claim: The essay cites Maksymenko & Turuta (2025).
- locations:
  - README.md:27
- type: attribution
- verdict: FALSE
- confidence: HIGH
- volatility: stable
- source: computed locally
- quote: |
    $ grep -rnE "Maksymenko|Frontiers|Ukrain|Turuta" src --include=*.svelte --include=*.ts | grep -v test.ts
    (no output)
- history:
  - 2026-10-17 pass-10 · fix U6
  - 2026-10-18 · fix: 07a5fa5

## C-080 · OpenAI GPT-5 family uses o200k_base; GPT-6 tokenizer undocumented
- claim: tiktoken maps all gpt-5* model names to o200k_base; it has no mapping for gpt-6*.
- locations:
  - src/lib/TokenizerInternals.svelte:43,66
  - src/lib/data/pricing.ts:8
- type: factual
- verdict: TRUE (GPT-6 part UNVERIFIABLE)
- confidence: MEDIUM
- volatility: volatile
- source: https://github.com/openai/tiktoken/blob/main/tiktoken/model.py (v0.14.0, 2026-08-17)
- quote: |
    "gpt-5": "o200k_base",
- history:
  - 2026-10-17 pass-10 · fix S4
  - 2026-10-18 · fix: a139ffe ("GPT-4o / GPT-5")

## C-081 · 🍓 is two o200k tokens (byte fragments); 🙏 is one
- claim: In o200k_base, "🍓" encodes to two byte-fragment tokens and "🙏" to a single token; "𠜎" is four byte tokens in both cl100k and o200k.
- locations:
  - src/lib/WhatIsAToken.svelte (byte-floor paragraph)
  - src/lib/TokenizerInternals.svelte (fallback paragraph)
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally with gpt-tokenizer 3.4.0
- quote: |
    o200k "🍓" 2 [102415,241]; o200k "🙏" 1 [110062]; o200k "𠜎" 4 [172,254,250,236]; o200k "café 🍓 𠜎" 9 tokens
- history:
  - 2026-10-18 pass-10 · TRUE · replaces the old "an emoji (4 bytes) is one o200k token" (technical review finding 3)

## C-082 · UDHR Article 1 ratios vs English (o200k / cl100k)
- claim: Under o200k most of the 39 non-English translations cost 1.1 to 1.9 times the English token count; seven reach 2 or more (Greek 2.15, Japanese 2.18, Thai 2.18, Tamil 2.30, Vietnamese 3.39, Khmer 3.52, Amharic 6.24). Hindi is 1.64 under o200k and 5.52 under cl100k.
- locations:
  - src/lib/MultilingualTax.svelte (default Hindi + o200k, intro)
  - src/lib/FieldGuide.svelte (rule 6: "often 1.2 to 2 times ... 3 to 6 times for a few languages such as Vietnamese, Khmer and Amharic")
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally from src/lib/data/udhr.json with gpt-tokenizer 3.4.0
- quote: |
    hi Hindi 1.64 5.52 ; am Amharic 6.24 9.24 ; sw Swahili 1.09 1.45 (o200k, cl100k)
- history:
  - 2026-10-18 pass-10 · TRUE · passage-specific; the prose says so

## C-083 · Gemma splits numbers into individual digits
- claim: Gemma's tokenizer splits digits into individual tokens (alongside Llama 1 and 2).
- locations:
  - src/lib/NumberTokens.svelte (closing paragraph)
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: Gemma technical report (arXiv:2403.08295), §Pretraining, Training Data
- quote: |
    "We use a subset of the SentencePiece tokenizer (Kudo and Richardson, 2018) of Gemini for compatibility. It splits digits, does not remove extra whitespace, and relies on byte-level encodings for unknown tokens"
- history:
  - 2026-10-18 pass-10 · TRUE · introduced in a139ffe, replacing an unverified Mixtral claim

## C-084 · WordPiece predates neural-MT BPE (Schuster & Nakajima 2012)
- claim: Google's WordPiece, built for Japanese and Korean voice search, was published in 2012, before Sennrich et al. 2016.
- locations:
  - src/lib/FrontierTimeline.svelte (2016 card)
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: Wu et al. 2016, Google's Neural Machine Translation System (arXiv:1609.08144); Schuster & Nakajima, ICASSP 2012, pp. 5149-5152 (research.google/pubs/japanese-and-korean-voice-search/)
- quote: |
    Wu et al.: the wordpiece model was "initially developed to solve a Japanese/Korean segmentation problem for the Google speech recognition system", citing Schuster & Nakajima 2012.
- history:
  - 2026-10-18 pass-10 · TRUE · introduced in a139ffe

## C-085 · Anthropic tool-use system prompt tokens (Oct 2026)
- claim: With at least one tool, Anthropic adds 286 tokens (auto/none) on Opus 5.5, Sonnet 5.5 and Haiku 5.5 (Haiku 5.5: 406 any/tool; Opus/Sonnet 5.5: no any/tool figure), and 497/589 on Sonnet 4.6.
- locations:
  - src/lib/RequestLedger.svelte:34-41 (TOOL_PROMPT), :83
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/about-claude/pricing ; https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview
- quote: |
    "Claude Opus 5.5 | 286 tokens |" ; "Claude Sonnet 5.5 | 286 tokens |" ; "Claude Sonnet 4.6 | 497 tokens | 589 tokens" ; "Claude Haiku 5.5 | 286 tokens | 406 tokens" ; "If no `tools` are provided, then a tool choice of `none` uses 0 additional system prompt tokens."
- history:
  - 2026-10-20 pass-10b · TRUE · Sonnet 5.5 mapping was missing at c369cf9; fixed in 2fe1b16
  - 2026-10-20 · fix: fixed in 2fe1b16

## C-086 · Anthropic count_tokens: free, rate-limited, an estimate; accepts system, tools, images, PDFs
- claim: POST /v1/messages/count_tokens is free, rate-limited per usage tier, returns an estimate, and accepts system prompts, tools, images and PDFs.
- locations:
  - src/lib/RequestLedger.svelte:87
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/build-with-claude/token-counting
- quote: |
    "Token counting is **free to use** but subject to requests per minute rate limits based on your usage tier." ; "The token count is an **estimate**." ; "including support for system prompts, tools, images, and PDFs."
- history:
  - 2026-10-20 pass-10b · TRUE

## C-087 · OpenAI prompt caching by model generation (Oct 2026)
- claim: GPT-5.6 and later (incl. GPT-6 rows): 1,024-token minimum, writes 1.25x input, 30-minute lifetime. GPT-5.5/5.5 Pro: no write charge, "24h" retention only, typically ~30 min up to 24 h. Other earlier models: no write charge, in_memory 5-10 min of inactivity (up to 1 h) or 24h. Before GPT-5.6 the minimum varies by request settings.
- locations:
  - src/lib/CachingSimulator.svelte:36
  - src/lib/cost.ts:26
- type: factual
- verdict: PARTLY_TRUE (prose wrong for GPT-5.5 lifetime; code assumes 1,024 for pre-5.6)
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/docs/guides/prompt-caching
- quote: |
    "The minimum cacheable prompt length is 1,024 tokens for GPT-5.6 and later and varies by request settings for earlier models." ; "For GPT-5.6 and later, cache writes cost 1.25× the standard, uncached input-token rate." ; GPT-5.5 column: "\"24h\" only" / "Typically around 30 minutes, up to 24 hours" ; "in_memory: Entries typically remain active for around 5 to 10 minutes of inactivity, up to one hour."
- history:
  - 2026-10-20 pass-10b · PARTLY_TRUE · findings F2, F5; extends C-076
  - 2026-10-20 · fix: prose corrected 2026-10-20 (GPT-5.5 lifetime; assumed 1,024 minimum labelled)

## C-088 · Anthropic prompt caching: lifetime, multipliers, 512-token minimum
- claim: Default cache 5 min, refreshed on use; 1-hour option writes at 2x; 5-min write 1.25x; reads 0.1x except 0.05x Opus/Sonnet 5.5 and 0.025x Fable 5.1; 512-token minimum for Fable 5.1, Opus 5.5, Sonnet 5.5, Haiku 5.5; 1,024 for Sonnet 4.6.
- locations:
  - src/lib/CachingSimulator.svelte:36
  - src/lib/cost.ts:21-27
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/build-with-claude/prompt-caching ; https://platform.claude.com/docs/en/about-claude/pricing
- quote: |
    "By default, the cache has a 5-minute lifetime. The cache is refreshed for no additional cost each time the cached content is used." ; "1-hour cache write tokens are 2 times the base input tokens price" ; "512 tokens for Claude Fable 5.1, Claude Mythos 5.1, Claude Opus 5.5, Claude Opus 5, Claude Sonnet 5.5, Claude Fable 5, Claude Mythos 5, and Claude Haiku 5.5"
- history:
  - 2026-10-20 pass-10b · TRUE · extends C-076

## C-089 · Gemini caching: 4,096-token minimum for Argon and 3.8 Flash; storage only on explicit caches
- claim: Gemini 4 Argon and 3.8 Flash have a 4,096-token implicit-caching minimum; 3.5 Flash-Lite is not listed. Hourly storage is priced for 3.8 Flash and 3.5 Flash-Lite; Argon is implicit caching only.
- locations:
  - src/lib/cost.ts:24-25
  - src/lib/CachingSimulator.svelte:28,36
- type: factual
- verdict: TRUE (contradicts code and prose)
- confidence: HIGH
- volatility: volatile
- source: https://ai.google.dev/gemini-api/docs/caching (updated 2026-10-13) ; https://ai.google.dev/gemini-api/docs/pricing
- quote: |
    "The following table lists the minimum input token count for each model:" "Gemini 4 Argon | 4,096" "Gemini 3.8 Flash | 4,096" ; "$0.50 / 1,000,000 tokens per hour (storage price) through December 31, 2026." ; "Implicit caching only (explicit caching is not supported)."
- history:
  - 2026-10-20 pass-10b · findings F1, F6
  - 2026-10-20 · fix: code and prose corrected 2026-10-20 (4,096 gating, storage sentence)

## C-090 · Google local tokenizer covers no Gemini model priced in §8
- claim: google-genai's experimental LocalTokenizer maps Gemini 2.x, 3 previews, 3.1 and 3.5 Flash to Gemma 3/4 tokenizers, and raises ValueError for gemini-4-argon, gemini-3.8-flash and gemini-3.5-flash-lite.
- locations:
  - src/lib/CostCalculator.svelte:47,181-182
  - src/lib/RequestLedger.svelte:87
  - src/lib/FieldGuide.svelte:8 (first rule; qualified 2026-10-23, it had offered the Gemma counter without the caveat)
- type: factual
- verdict: TRUE (prose over-extends C-066)
- confidence: HIGH
- volatility: volatile
- source: https://github.com/googleapis/python-genai/blob/main/google/genai/_local_tokenizer_loader.py (last commit 6a4c0b0a17, 2026-08-10); local_tokenizer.py
- quote: |
    "gemini-3.5-flash": "gemma4", "gemini-3.1-flash-lite": "gemma4", "gemini-3.1-pro-preview": "gemma4" ; raise ValueError(f"Model {model_name} is not supported. ...") ; """[Experimental] Text Only Local Tokenizer."""
- history:
  - 2026-10-20 pass-10b · finding F3
  - 2026-10-20 · fix: prose corrected 2026-10-20

## C-091 · OpenAI usage reports cached reads in input_tokens_details.cached_tokens
- claim: The Responses API usage object has input_tokens_details.cached_tokens, the tokens retrieved from the cache.
- locations:
  - src/lib/RequestLedger.svelte:87-88
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/reference/resources/responses
- quote: |
    "cached_tokens : number The number of tokens that were retrieved from the cache."
- history:
  - 2026-10-20 pass-10b · TRUE · page link at :88 is platform.openai.com (403 challenge); F10
  - 2026-10-20 · fix: link moved to developers.openai.com 2026-10-20

## C-092 · Reasoning/thinking tokens are billed as output (OpenAI, Anthropic, Google)
- claim: All three providers bill reasoning or thinking tokens as output tokens.
- locations:
  - src/lib/CostCalculator.svelte:116
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: developers.openai.com/api/docs/guides/reasoning ; platform.claude.com/docs/en/build-with-claude/extended-thinking ; ai.google.dev/gemini-api/docs/pricing
- quote: |
    "they still occupy space in the model's context window and are billed as output tokens." ; "how many of the billed output tokens were internal reasoning" ; "Output price (including thinking tokens)"
- history:
  - 2026-10-20 pass-10b · TRUE

## C-093 · Formatting tax on the StructuredTax default JSON (o200k)
- claim: "    " alone is one o200k token (257); the default pretty JSON is 34 tokens, 36 with tab indents, 20 compact (41% fewer).
- locations:
  - src/lib/StructuredTax.svelte:60-63
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally with gpt-tokenizer 3.4.0
- quote: |
    4 spaces [257] ; pretty 34 tabs 36 compact 20 pct 41.2
- history:
  - 2026-10-20 pass-10b · TRUE · in context the indent is "   " + ' "' (F11)
  - 2026-10-20 · fix: four-space sentence reworded 2026-10-20

## C-094 · §4 preset token counts (gpt2 / cl100k / o200k / llama3)
- claim: Mixed 52/29/23/27; Python 36/20/20/20; UUID+Base64 43/36/36/36; Emoji ZWJ 30/31/23/27; Strawberry 10/10/10/10; JSON 25/22/22/22.
- locations:
  - src/lib/TokenizerComparison.svelte:15-22
  - src/lib/TokenizerComparison.test.ts
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally, gpt-tokenizer 3.4.0, llama3-tokenizer-js 1.2.0 (bos/eos off)
- quote: |
    Mixed default    gpt2 52 cl100k 29 o200k 23 llama3 27
- history:
  - 2026-10-20 pass-10b · TRUE
  - 2026-10-23 proofread merge · TRUE · Mixed counts re-computed for the current preset (ledger had the pre-rewrite 52/32/22/28; test already asserted 52/29/23/27)

## C-095 · GPT-5.5 default cost arithmetic
- claim: At the §8 default text (20 o200k tokens), 200 output tokens and 1,000 requests, GPT-5.5 ($5/$30 per 1M) costs $0.10 input, $6.00 output, $6.10 total.
- locations:
  - src/lib/CostCalculator.svelte:157-165
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: volatile (price)
- source: computed locally
- quote: |
    cost default o200k 20 input 0.0001 out200 0.006 total1 0.0061 x1000 6.1
- history:
  - 2026-10-20 pass-10b · TRUE

## C-096 · Glitch specimens in newer vocabularies
- claim: cl100k splits six of the seven specimens (␣davidjl stays one token, 99944); o200k splits all seven (␣davidjl → [134317, 42627]). GPT-3 (davinci) shares r50k.
- locations:
  - src/lib/GlitchTokens.svelte:81-84
- type: computed
- verdict: TRUE (prose "retrained vocabularies ... all but one" is PARTLY_TRUE; F4)
- confidence: HIGH
- volatility: stable
- source: computed locally; tiktoken model.py
- quote: |
    " davidjl" r50k [23282] cl100k 1 o200k 2 [134317,42627] ; "davinci": "r50k_base"
- history:
  - 2026-10-20 pass-10b · TRUE · re-confirms C-031
  - 2026-10-20 · fix: prose corrected 2026-10-20

## C-097 · o200k "\n//" is reachable as 3914 in context (supersedes C-033)
- claim: encode("\n//") is [198, 393], but encode("~\n//") is [93, 3914], and 3914 decodes to "\n//"; the token fails a decode-then-encode round trip yet is produced in context.
- locations:
  - src/lib/GlitchTokens.svelte:85-86
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally with gpt-tokenizer 3.4.0
- quote: |
    "\n//" alone [198,393]  after ~ [93,3914] decode3914 "\n//"
- history:
  - 2026-10-20 pass-10b · TRUE · C-033 "unreachable" was wrong; archive it

## C-098 · GPT-2 ties input and output embeddings; output layer trains unseen tokens
- claim: GPT-2 computes logits with the input embedding matrix wte, so a token never seen as input still receives gradient through the output layer (a generic push shared by all unseen tokens).
- locations:
  - src/lib/GlitchTokens.svelte:25-27
- type: causal
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://github.com/openai/gpt-2/blob/master/src/model.py ; Land & Bartolo 2024 §2.2
- quote: |
    logits = tf.matmul(h_flat, wte, transpose_b=True) ; "Regardless of whether tied embeddings are used, all weights of the output embeddings influence the token predictions at every training step."
- history:
  - 2026-10-20 pass-10b · TRUE

## C-099 · Land & Bartolo: undertrained tokens are prevalent across a diverse set of models
- claim: EMNLP 2024 (pp. 11631-11646) "Fishing for Magikarp" reports undertrained tokens across many model families, contradicting "mostly a GPT-2 phenomenon".
- locations:
  - src/lib/GlitchTokens.svelte:20-24 (citation), :84 (conclusion)
- type: attribution
- verdict: TRUE (prose conclusion MOSTLY_FALSE; F4)
- confidence: HIGH
- volatility: stable
- source: https://aclanthology.org/2024.emnlp-main.649/
- quote: |
    "Our findings demonstrate the prevalence of such tokens across a diverse set of models"
- history:
  - 2026-10-20 pass-10b · finding F4; complements C-074
  - 2026-10-20 · fix: conclusion rewritten 2026-10-20

## C-100 · Embedding cloud pipeline and specimen percentiles
- claim: Layout is PCA 768→50 then UMAP (cosine, n_neighbors 15); neighbours are cosine 10-NN in 768D; centroid percentile is the share of tokens with strictly smaller Euclidean distance to the 768D centroid; externalToEVA 0.0%, RandomRedditor 0.1%, rawdownloadcloneembedreportprint 99.9%.
- locations:
  - src/lib/EmbeddingCloud.svelte:5-6,224-230,249-253
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: precompute/build_embedding_cloud.py:39,47,57,68 ; public/cloud/cloud.meta.json
- quote: |
    PCA(n_components=50, random_state=SEED) ; metric="cosine" ; NearestNeighbors(n_neighbors=11, metric="cosine").fit(E) ; 30906 0.9991
- history:
  - 2026-10-20 pass-10b · TRUE · consistent with C-058

## C-101 · Earlier-unsourced: ligatures, T5 Unigram, per-token billing
- claim: (a) movable-type printers cast frequent letter combinations such as fi and fl as one sort; (b) T5's released SentencePiece model is Unigram; (c) every model priced in §8 bills per token.
- locations:
  - src/App.svelte:87 ; src/lib/FrontierTimeline.svelte:30 ; src/lib/ByteVsSubword.svelte:73
- type: factual
- verdict: (a) PARTLY_TRUE ("commonest" overclaims; F8) (b) TRUE (c) TRUE
- confidence: MEDIUM (a) / HIGH (b, c)
- volatility: stable (a, b) / volatile (c)
- source: en.wikipedia.org/wiki/Ligature_(writing) ; huggingface.co/google-t5/t5-small spiece.model ; OpenAI/Anthropic/Google pricing pages
- quote: |
    "one sort would replace frequent combinations of letters and also allowed more complex and interesting character designs which would otherwise collide with one another." ; trainer_spec model_type = 1 (UNIGRAM) ; "Prices per 1M tokens." / "$10 / MTok" / "Paid Tier, per 1M tokens in USD"
- history:
  - 2026-10-20 pass-10b · closes the three open items from the brief
  - 2026-10-20 · fix: (a) caption now says "some frequent letter pairs"; (b) T5 source added to the cite, 2026-10-20

## Archived

<!-- Archived claims move here with full history preserved. Empty for now. -->

## C-004 · gpt-4.1-nano scheduled to retire 2026-10-23
- claim: The OpenAI deprecations page lists `gpt-4.1-nano` (and snapshot `gpt-4.1-nano-2025-04-14`) with shutdown date 2026-10-23 and recommended replacement `gpt-5.4-nano`.
- locations:
  - src/lib/data/pricing.ts:66 (note field on gpt-4.1)
- type: temporal
- verdict: archived (was: TRUE)
- confidence: HIGH
- volatility: volatile
- source: https://platform.openai.com/docs/deprecations
- quote: |
    <tr><td>2026-10-23</td><td><code>gpt-4.1-nano</code> | <code>gpt-4.1-nano-2025-04-14</code></td><td><code>gpt-5.4-nano</code></td></tr>
- history:
  - 2026-05-23 pass-6 · TRUE · CHANGED in 7637476; verified against deprecations page
  - 2026-10-18 pass-10 · archived · pricing row removed in pass-7 (consistency review, pass 10)

## C-005 · gpt-4.1 (base) is NOT on OpenAI's active deprecations list
- claim: As of the verified date, the OpenAI deprecations page does not list `gpt-4.1` (the base model) as a deprecated row; it appears only as a replacement target for older models.
- locations:
  - src/lib/data/pricing.ts:66 (note field on gpt-4.1)
- type: temporal
- verdict: archived (was: TRUE)
- confidence: HIGH
- volatility: volatile
- source: https://platform.openai.com/docs/deprecations
- quote: |
    Only matches for "gpt-4.1" on the page: (a) the gpt-4.1-nano shutdown row above; (b) "<td><code>gpt-5</code> or <code>gpt-4.1*</code></td>" as the recommended replacement for gpt-4-0314, gpt-4-1106-preview, gpt-4-0125-preview (entries dated 2026-03-26). No row with "gpt-4.1" alone in the deprecated-model column.
- history:
  - 2026-05-23 pass-6 · TRUE · CHANGED in 7637476; verified
  - 2026-10-18 pass-10 · archived · pricing row removed in pass-7

## C-007 · GPT-5 input price $1.25 / output $10.00 per 1M
- claim: OpenAI's API price for GPT-5 (base) is $1.25 input / $10.00 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:63
- type: factual
- verdict: archived (was: TRUE)
- confidence: MEDIUM
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/openai-gpt-5 + https://openrouter.ai/openai/gpt-5
- quote: |
    pricepertoken: "Pricing starts at $1.25 per million input tokens and $10.00 per million output tokens." Last updated 2026-05-23.
    openrouter: "Input Price: $1.25 per 1M" "Output Price: $10 per 1M"
- history:
  - 2026-05-23 pass-6 · TRUE · two independent secondary sources agree. Primary openai.com/api/pricing now features only GPT-5.5/5.4; GPT-5 row not on the page but model still in service.
  - 2026-10-18 pass-10 · archived · pricing row removed in pass-7

## C-008 · GPT-5 mini input $0.25 / output $2.00 per 1M
- claim: OpenAI's API price for GPT-5 mini is $0.25 input / $2.00 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:64
- type: factual
- verdict: archived (was: TRUE)
- confidence: MEDIUM
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/openai-gpt-5-mini
- quote: |
    "$0.250 per million input tokens" / "$2.00 per million output tokens"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-18 pass-10 · archived · pricing row removed in pass-7

## C-009 · GPT-5 nano input $0.05 / output $0.40 per 1M
- claim: OpenAI's API price for GPT-5 nano is $0.05 input / $0.40 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:65
- type: factual
- verdict: archived (was: TRUE)
- confidence: MEDIUM
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/openai-gpt-5-nano
- quote: |
    "$0.050 per million input tokens" / "$0.400 per million output tokens"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-18 pass-10 · archived · pricing row removed in pass-7

## C-010 · GPT-4.1 input $2.00 / output $8.00 per 1M
- claim: OpenAI's API price for GPT-4.1 is $2.00 input / $8.00 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:66
- type: factual
- verdict: archived (was: TRUE)
- confidence: MEDIUM
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/openai-gpt-4.1
- quote: |
    "$2.00 per million input tokens" / "$8.00 per million output tokens"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-18 pass-10 · archived · pricing row removed in pass-7

## C-014 · Claude Opus 4.7 input $5 / output $25 per 1M
- claim: Anthropic's API price for Claude Opus 4.7 is $5 input / $25 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:88-89
- type: factual
- verdict: archived (was: TRUE)
- confidence: HIGH
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/anthropic-claude-opus-4.7
- quote: |
    "Input price: $5.00 per million input tokens" / "Output price: $25.00 per million output tokens" / "Cached input price: $0.500 per 1M tokens"
- history:
  - 2026-05-23 pass-6 · TRUE · verified (cache-read 0.10× also matches Anthropic docs)
  - 2026-10-18 pass-10 · archived · pricing row removed in pass-7

## C-051 · GPT-5 is currently in service (not on active deprecations list)
- claim: As of 2026-05-23, `gpt-5` (the base API model) is not listed on OpenAI's active deprecations table for shutdown.
- locations:
  - src/lib/data/pricing.ts:63 (model row carries no deprecation note)
- type: temporal
- verdict: archived (was: TRUE)
- confidence: HIGH
- volatility: volatile
- source: https://platform.openai.com/docs/deprecations
- quote: |
    Page lists gpt-5-chat-latest, gpt-5-codex, gpt-5.1-codex, gpt-5.2-codex, gpt-5.2-chat-latest, gpt-5.3-chat-latest as scheduled for shutdown (Jul-Aug 2026), but NOT bare `gpt-5`. (NB: openai.com/api/pricing headline cards now feature only GPT-5.5 / GPT-5.4 / GPT-5.4-mini, but GPT-5/5-mini/5-nano remain accessible via the API and via secondary pricing trackers.)
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-06-02 pass-7 · SUPERSEDED · OpenAI's standard pricing page (developers.openai.com/api/docs/pricing) no longer lists `gpt-5`/`-mini`/`-nano` at all — only GPT-5.5 ($5/$30) and the GPT-5.4 family. Pass-6 kept "GPT-5" rows on the "still API-accessible" rationale; pass-7 reverses that for a *standard-tier* table and renames the rows to match the live page. pricing.ts rows are now gpt-5.5 / gpt-5.4 / gpt-5.4-mini / gpt-5.4-nano (+ gpt-4o, gpt-4o-mini, gpt-3.5-turbo kept as labeled legacy/anchor rows with shutdown notes).
  - 2026-10-18 pass-10 · archived · pricing rows replaced by the 2026-10-18 refresh

## C-053 · Claude Opus 4.8 is the current Anthropic flagship; 4.7+ new tokenizer
- claim: As of 2026-06-02, Claude Opus 4.8 ($5 in / $25 out per MTok) is Anthropic's current flagship. Per Anthropic's docs, "Opus 4.7 and later use a new tokenizer … may use up to 35% more tokens for the same fixed text" — so 4.8 inherits 4.7's tokenizer (the break was 4.6 → 4.7, not 4.7 → 4.8).
- locations:
  - src/lib/data/pricing.ts (claude-opus-4-8 row + header comment)
- type: temporal
- verdict: archived (was: TRUE)
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/about-claude/pricing (WebFetch 2026-06-02)
- quote: |
    "Claude Opus 4.8 … $5 / MTok … $25 / MTok"; Note: "Opus 4.7 and later use a new tokenizer compared to previous models … This new tokenizer may use up to 35% more tokens for the same fixed text." Opus 4.7 also still listed at $5/$25 (not retired).
- history:
  - 2026-06-02 pass-7 · TRUE · pricing row swapped 4.7 → 4.8; the viral "47% cost hike" blog figure is inflated — official figure is "up to 35%".
  - 2026-06-11 pass-8 · TRUE · re-confirmed; the "up to 35%" figure is now load-bearing visible prose in §8 (C-056) and §10's field guide, no longer tooltip-only.
  - 2026-10-18 pass-10 · archived · Opus 4.8 row removed 2026-10-18; superseded by C-067

## C-057 · Claude Fable 5 = GA of Mythos preview; $10/$50 (supersedes the Mythos-preview row)
- claim: Claude Fable 5 ($10 in / $50 out per MTok) is GA since 2026-06-09 and is the general-availability version of the formerly restricted Claude Mythos Preview (Project Glasswing); Claude Mythos 5 is the same model and price with fewer guardrails, limited availability. The earlier Mythos-preview price ($25/$125) was secondary-sourced and is superseded.
- locations:
  - src/lib/data/pricing.ts (claude-fable-5 row)
- type: temporal
- verdict: archived (was: TRUE)
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/about-claude/pricing (fetched 2026-06-11); https://www.anthropic.com/news/claude-fable-5-mythos-5; cross-checked LiteLLM cost map + OpenRouter models API ($10/$50 both)
- quote: |
    Anthropic pricing page: Claude Fable 5 — $10 / MTok input, $50 / MTok output (cache read $1, batch $5/$25); "Claude Mythos 5 … limited availability" at the same rate. Press: Fable 5 is "less than half the price of Claude Mythos Preview".
- history:
  - 2026-06-11 pass-8 · TRUE · replaces the PARTLY_TRUE claude-mythos preview row flagged stale-on-arrival by the editor; price now primary-source verified.
  - 2026-10-18 pass-10 · archived · Fable 5 row removed 2026-10-18; Fable 5.1 replaces it (C-067)

## C-033 · o200k id 3914 ("\n//") is unreachable by the encoder
- claim: In o200k_base, the encoder produces tokens 198 ("\n") and 393 ("//") for the string "\n//", never the single id 3914 — making 3914 an "unreachable" token.
- locations:
  - src/lib/GlitchTokens.svelte:69-71
- type: factual
- verdict: archived (was: PARTLY_TRUE)
- confidence: MEDIUM
- volatility: stable
- source: computed locally (encoding side); id 3914 → "\n//" mapping cited from external research
- quote: |
    tokenize("\n//","o200k") → [{"id":198,"text":"\n"},{"id":393,"text":"//"}]
    (Encoder confirms unreachability via regex split. The claim that id 3914's text is literally "\n//" comes from external Xenova/tiktoken decoder dumps — not re-checked here because gpt-tokenizer does not expose a raw decoder.)
- history:
  - 2026-05-23 pass-6 · PARTLY_TRUE · "unreachable" half verified computationally; the id↔text mapping for 3914 not re-verified this pass (would need a raw vocab dump). The text claim has been verified in prior passes per the source comment.
  - 2026-10-20 pass-10b · FALSE · encode("~\n//") = [93,3914]; superseded by C-097
