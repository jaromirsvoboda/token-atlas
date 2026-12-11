# Additions for everyday users of current models (2026-12-11)

Owner request: "find some more relevant information to the everyday users of current models and
propose some to add to the essay". Method: a coverage map of §1–§10 (qwen-scout, grep-checked),
three Claude researchers (non-text inputs; long chats and context; formats and output), then two
Claude verifiers who re-fetched every cited page in full (curl / pdftotext) and tried to refute
each claim. Format counts were re-run by script. Scratch files:
`/tmp/claude-1001/s/522922004448/scratchpad/{research-*,verify-*}` (not durable).

Already covered, so not proposed: reasoning tokens billed as output, batch discount, caching
rates and break-even, tool definitions and system prompt in the request ledger, count-token
endpoints, compact vs pretty JSON, tabs vs spaces, IDs/Base64/emoji presets, Claude 4.7+
tokenizer (+30%), the 4-characters rule, context-window share by language (§7).

## Ranked proposals

### 1. The chat meter reruns the whole conversation (§8, small widget) — value 5

Every turn resends the full history, so billed input grows with the square of the number of
turns. Example (our arithmetic, verified): 1,000-token system prompt, 300-token messages,
700-token replies. After 40 turns the chat is 41,000 tokens long, but 832,000 input tokens were
billed (formula: Σ_{t=1..40} [S + (t−1)(U+R) + U]). Caching turns the resent part into cache reads
(0.1× base on Anthropic, 0.05× Opus/Sonnet 5.5, 0.025× Fable 5.2) as long as the cache is warm:
Anthropic's default lifetime is 5 minutes; OpenAI's for GPT-5.6 and later is 30 minutes.

- Widget: sliders for turns and message sizes, model picker from `pricing.ts`; two cumulative cost
  lines (no cache, warm cache) and a marker for "a break longer than the cache lifetime".
- Sources (verbatim, verified):
  - https://platform.claude.com/docs/en/build-with-claude/context-windows — "Input phase:
    Contains all previous conversation history plus the current user message"
  - https://developers.openai.com/api/docs/guides/conversation-state — "Even when using
    previous_response_id, all previous input tokens for responses in the chain are billed as input
    tokens in the API."
  - Anthropic prompt caching — "Cache read tokens are 0.1 times the base input tokens price";
    "Cache write tokens with a 5-minute TTL are 1.25 times the base input tokens price"; "The
    cache's default minimum lifetime (TTL) is 5 minutes." Rates agree with `pricing.ts`.
  - OpenAI prompt caching — "discounted up to 95%"; GPT-5.6+ default TTL 30m (the "5 to 10
    minutes" figure applies only to earlier models / in_memory retention).
- Why: explains why a long chat costs more per message than a fresh one, and why a message
  after a coffee break costs more.

### 2. A picture is tokens too (§8 or the ledger's "text only" aside, widget) — value 5

The reader picks an image; the page reads only its dimensions (no upload) and shows tokens and
cost per model, plus the saving from downscaling first.

- Claude (exact): "An image, therefore, costs ⌈width / 28⌉ × ⌈height / 28⌉ visual tokens."
  High-resolution tier ("Claude 4.7 and later models"): long edge 2,576 px, at most 4,784 tokens;
  standard: 1,568 px, 1,568 tokens. Page examples: 1920×1080 → 2,691 tokens (high-res) or 1,560
  (standard, resized to 1456×819); 3840×2160 → 4,784. "At Claude Opus 5.5's $4 USD per million …
  the 4K image about $19.14 USD per thousand." "High-resolution images can use up to roughly three
  times more visual tokens …  downsample images before sending". Exact resize rule (port it):
  https://platform.claude.com/docs/en/build-with-claude/vision-coordinates (binary search on the
  long edge under the edge and token caps). Source: https://platform.claude.com/docs/en/build-with-claude/vision
- OpenAI (estimate, ±1 token per the docs): "ceil(width/32)×ceil(height/32)" patches × 1.2 for
  gpt-6-astra, gpt-5.6, gpt-5.5 and others; detail `high` up to 2,500 patches / 2048 px; worked
  example 1024×1024 → 1,229 tokens (gpt-6-astra, high).
  https://developers.openai.com/api/docs/guides/images-vision
- Gemini 4: a flat charge per image by setting — 280 / 560 / 1,120 (default) / 2,240 tokens
  (https://aistudio.google.com/docs/media-resolution). Do NOT use the tokens page's "258 tokens /
  768-px tiles" or "32 tokens per second" audio: those contradict the Gemini 4 table and look like
  older rules.
- PDFs, one prose line: "Each page typically uses 1,500–3,000 tokens depending on content
  density" plus "Each page's image uses at most 1,568 visual tokens on every model"
  (https://platform.claude.com/docs/en/build-with-claude/pdf-support).
- Caveat: which current Claude models are on the high-resolution tier is our inference from
  "4.7 and later"; the page lists only Opus 5.5 by name.

### 3. The same data costs 2.8× more in one format than another (§8 next to StructuredTax, figure) — value 5

Measured with the shipped tokenizers (o200k; cl100k and Llama 3 within 1%), 20-row table of 7
fields: CSV 551 · TSV 546 · Markdown table 669 (768 padded) · compact JSON 857 · YAML 1,038 ·
pretty JSON 1,336 · XML 1,552. Nested config: compact JSON 188 · YAML 240 · pretty JSON 336 ·
XML 396. Pasted HTML vs its visible text: 356 vs 40 tokens (small page), 1,430 vs 89 (ten
product cards). For the essay, measure a real saved page, not the synthetic one.

- Figure: one bar per format, the cheapest labelled; a second row "page as HTML vs as text".
- Quality caveat (prose, one sentence): format can change answers as well as cost. He et al.,
  arXiv:2411.10541: GPT-3.5-turbo "varies by up to 40% in a code translation task" across plain
  text, Markdown, JSON and YAML; larger models are more robust. Tam et al., arXiv:2408.02442 (a
  disputed preprint) report reasoning drops under strict format restrictions; cite only with that
  label, or leave out.
- Field-guide line: paste text, not HTML; send tables as CSV or Markdown.

### 4. A bigger window is not a better window (§8 or §10, prose + small figure) — value 4

Accuracy falls as the context fills, well before the advertised limit, and Anthropic's own docs
say so: "more context isn't automatically better. As token count grows, accuracy and recall
degrade, a phenomenon known as context rot." (context-windows page).

- RULER (COLM 2024, arXiv:2404.06654), 17 models: "While these models all claim context sizes of
  32K tokens or greater, only half of them can maintain satisfactory performance at the length of
  32K."
- NoLiMa (arXiv:2502.05167), 13 models claiming at least 128K: "At 32K, for instance, 11 models
  drop below 50% of their strong short-length baselines"; GPT-4o falls from a near-perfect
  baseline of 99.3% to 69.7% at 32K (paper text, line-wrapped in the PDF). (ICML venue not verified.)
- Lost in the Middle (arXiv:2307.03172): "performance is often highest when relevant information
  occurs at the beginning or end of the input context" (keep "often").
- Chroma, Context Rot: "Across all experiments, model performance consistently degrades with
  increasing input length" (18 models).
- Caveat to print: the benchmarks measured 2023–2025 models; no published benchmark of the
  current models was found, but the provider still warns.
- Pairs with #1: a second reason to start a new chat, beyond cost.

### 5. Thinking can eat the whole answer (§8 prose, field-guide line) — value 3

Reasoning tokens are billed as output and share the output cap, so a request can cost money and
return nothing visible.

- OpenAI reasoning guide (verbatim): reasoning tokens "still occupy space in the model's context
  window and are billed as output tokens"; "anywhere from a few hundred to tens of thousands of
  reasoning tokens"; "OpenAI recommends reserving at least 25,000 tokens for reasoning and outputs";
  an `incomplete` response "might occur before any visible output tokens are produced".
- Anthropic (paraphrase only; the often-quoted sentence does not exist): adaptive thinking
  "max_tokens is a hard cap on total output for the request, thinking and response text combined";
  "You are billed for the full thinking process, not the thinking content visible in the response."
- The essay already says thinking is billed as output; the new point is the shared cap and the
  empty answer.

## Not recommended

- Chat-app overflow behaviour and plan context sizes (ChatGPT 27K free … 400K Pro; Claude.ai
  summarising): true today but product details that change monthly; at most one sentence.
- Dates, UUIDs, hashes: §4's "IDs and Base64" preset already makes the point. Minor curiosity:
  `2026-12-11` is 6 o200k tokens, "11 December 2026" 5.
- Trailing space / token healing: one extra token measured, no primary source for current models.
- Audio and video rates: the Gemini docs contradict each other; no OpenAI or Anthropic figure found.
