# Recent tokenizers we could add (research, 2026-12-09)

Owner request: let readers see tokenizers they use day to day, not ones from years ago.
Hard bar (CLAUDE.md): open vocabulary, exact client-side reproduction.

## What people use now

OpenRouter token volume around 2026-12-09 (third-party mirrors of the live page; rank not
verified first-hand): DeepSeek V4.1 Flash leads by far, then GLM 5.3 Flash, Kimi K3.1 Pro,
Claude Opus 5.5, GPT-6 Luna, Tencent Hy4 Flash, MiniMax M3.1 Flash. Closed: Claude, GPT-6, Gemini.

- **OpenAI:** tiktoken 0.14 maps `gpt-5*` to `o200k_base` and has no `gpt-6` entry. OpenAI has
  published no encoding after o200k. `o200k_harmony` (gpt-oss) is o200k_base plus special tokens:
  `mergeable_ranks = base_enc["mergeable_ranks"]` in tiktoken `openai_public.py`, and 205/205
  equal on our fixture. Adds nothing for ordinary text.
- **Gemini:** Gemma 4 report (arXiv:2607.02770), checked first-hand: "We use the same tokenizer as
  Gemini Team (2025) that is, a SentencePiece tokenizer ... The vocabulary has 262k entries."
  google/gemma-4-31B-it is ungated, Apache-2.0, 5.2M downloads, tokenizer.json 32.2 MB.
  This is the only exact open stand-in for a closed product's tokenizer.

## Candidates measured (exactness: @huggingface/tokenizers 0.2.0 vs Python reference)

Fixture: 205 strings (prose, code, digits, emoji ZWJ, zh/ja/ko, ar, he, hi, th, am, Czech NFC/NFD,
apostrophes, whitespace, 12 long mixed texts), no special tokens. Scripts and data:
`/tmp/claude-1001/s/263877379577/scratchpad/tokjs/` (ephemeral).

| family (repo) | licence, gated | vocab | match | vocab gzip | changed vs previous gen |
|---|---|---|---|---|---|
| Gemma 4 (google/gemma-4-12B-it) | Apache-2.0, no | 262,144 | 205/205 | 5.4 MB | Gemma 3 is gated; same-vocab unverified |
| Qwen 3.5/3.6/3.8/4 (Qwen/Qwen3.6-27B) | Apache-2.0, no | 248,070 | 205/205 | 3.5 MB | new at 3.5 (Qwen3 was 151,669); Qwen4 README: "same BPE vocabulary as the Qwen3.5 series" |
| DeepSeek V4/V4.1 (DeepSeek-V4.1-Flash) | MIT, no | 129,280 | 205/205 | 1.9 MB | file differs from V3.x, size same |
| GLM-5.x (zai-org/GLM-5.3) | custom glm-5.3 / MIT (5.1, 5.3-Flash), no | 154,856 | 205/205 | 3.0 MB | changed at GLM-5, stable since |
| Mistral Tekken (Mistral-Large-3) | Apache-2.0, no | 131,072 | 205/205 vs HF tokenizers | 2.7 MB | not checked against `mistral_common` |
| Kimi K2–K3.1 (tiktoken.model) | modified-MIT, no | 163,584 + specials | 205/205, hand-written JS port | 1.3 MB | identical file K2 → K3.1 |
| MiniMax M3 | modified-MIT, no | 200,064 | not measured | — | changed at M3 |
| Llama 4 | Llama licence, gated | 202,048 | skipped | — | — |

JS library: `@huggingface/tokenizers` 0.2.0, Apache-2.0, ~11 KB gzip. Node timing 5–30 ms per 5k chars.

## Side finding: gpt-tokenizer 3.4.0 is not exact on a BOM

Checked first-hand: 3.4.0 o200k encodes U+FEFF as [5416, 123]; tiktoken gives [5574]. The
agent found 3/205 fixture strings differ for cl100k and o200k; gpt-tokenizer 4.1.2 matched 205/205.
Upgrading to 4.x fixes it (API changes in 4.x not yet checked against the site).

## Recommendation

See the session report of 2026-12-09; open decision for the owner.
