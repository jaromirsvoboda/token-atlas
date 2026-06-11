# CLAUDE.md — token-atlas

## What this project is

`token-atlas` is an **interactive, Distill-style web explainer about how LLMs tokenize text** — what tokens are, where they come from (BPE training), how different models tokenize the same text, why non-English languages cost more, and the famous anomalous tokens (SolidGoldMagikarp etc.). The goal is a single, beautiful, HN-postable interactive essay.

**Positioning**: lead with **practical token-economic literacy** (API costs, context-window consumption), NOT just the "strawberry has 2 R's" curiosity. The strawberry is the 5-second hook; the substance is helping developers build intuition for the hidden unit of API spend.

**Full spec is in [DESIGN.md](./DESIGN.md)** — read it before building any section.

## Hard constraints (do not violate)

- **NO backend. NO API calls. NO BYOK. NO signup. $0 runtime cost.** This is critical and counterintuitive: **tokenizers are NOT models.** The GPT-4 / GPT-4o / LLaMA-3 tokenizers are open lookup tables + merge rules shipped as JS libraries (`gpt-tokenizer`, `js-tiktoken`, `llama3-tokenizer-js`). Computing "what tokens does GPT-4 produce for this text?" is a pure local function call — never OpenAI's API, never their model weights. Do NOT architect a backend or a BYOK key flow. Everything runs client-side. (One sanctioned exception, decided 2026-06-11: §8 may fetch the public, keyless, CORS-open LiteLLM cost-map JSON at view time to refresh prices — a static-file fetch, not a model API call — and must always degrade to the baked snapshot in `src/lib/data/pricing.ts` when it fails.)
- **Static deploy** (GitHub Pages / Vercel free tier). MIT licensed.
- **Heavy computations are precomputed offline** (Python) and shipped as static JSON, then animated/played-back in the browser. This applies to: BPE training merge history, UMAP token-embedding coordinates, anomalous-token L2 norms. Do NOT attempt live in-browser BPE training at scale or live UMAP — both are too slow.

## Tech stack

- **Svelte 5 (with runes: `$state`, `$derived`, `$effect`) + Vite + TypeScript**. Use runes from day 1; do not fall back to Svelte 4 reactive syntax (`$:`, reactive `let`).
- Tokenizers: `gpt-tokenizer` (GPT-2 + cl100k + o200k), `llama3-tokenizer-js` (LLaMA-3). Claude tokenizer is CUT from v1 (Xenova port is only ~68% accurate vs Anthropic's real tokenizer — would be embarrassing to ship).
- Visualization: D3 for merge trees + custom Canvas for the token-embedding cloud.
- Offline precompute: Python (`fast_minbpe` for BPE training history; scikit-learn/umap-learn for embedding projection).

## Aesthetic

**Old-time cartography.** Sepia/parchment/ink palette, serif typography, hand-drawn line work, a "map legend" UI element for color-coding keys. The atlas metaphor maps onto sections: multi-tokenizer comparison = "the same territory drawn by different cartographers"; multilingual section = "some regions mapped in far more detail than others"; anomalous tokens = "terra incognita / sea monsters at the edges of the map." When styling, prompt for "a page from an 1880s explorer's cartographic atlas," not "a modern web app."

(Runner-up aesthetic, kept as fallback or for the anomalous-tokens section specifically: "muddy field-naturalist's handbook / specimen catalog.")

## Current status (2026-06-06)

- **Scaffolded and substantially built.** Svelte 5 + Vite + TS app with **17 interactive sections** wired into `src/App.svelte` (StrawberryHook → SpellItOut → WhatIsAToken → BpeAnimation → FourAlgorithms → TokenizerComparison → NumberTokens → TokenizerInternals → RegexPlayground → VocabTradeoff → MultilingualTax → GlitchTokens → CostCalculator → StructuredTax → CachingSimulator → FrontierTimeline → ByteVsSubword).
- Tokenizers shipped client-side: `gpt-tokenizer` (gpt2/cl100k/o200k) + `llama3-tokenizer-js`. Claude/Gemini have no faithful client-side tokenizer, so cost rows for them are labeled o200k-proxy **estimates** (see `src/lib/data/pricing.ts`).
- **Editorial discipline:** a persistent claims ledger lives at `research/editorial/claims-ledger.md` — every factual/citation claim in the prose is tracked with a verbatim-quote verdict. Update it when you change a fact-bearing line.
- **Pricing is VOLATILE** and tracked separately: `src/lib/data/pricing.ts` carries `PRICING_VERIFIED` (last refresh 2026-06-02, pass #7 — Opus 4.8 / GPT-5.5 / Gemini 3.1 Pro). Re-verify against provider pages before any deploy.
- Test suite green: `npm run check` (svelte-check) + `npx vitest run` (191 tests across 28 files at last refresh).
- Aesthetic: cartography pass largely applied (period plates, parchment/ink palette, serif type).
- **Open work lives in [TODO.md](./TODO.md)** — the single source of truth for what's left (next focus: embedding cloud, prose polish, mobile pass; deploy to GitHub Pages held until those are done).

## Build commands

```bash
npm install
npm run dev      # local dev server
npm run build    # production build
npm run check    # svelte-check (type checking)
```

## Anti-embarrassment checkpoints (from prior-art research)

- **Verify every anomalous-token ID against `tiktoken`** (Python) before shipping — some IDs in DESIGN.md are flagged as needing verification (GPT-2 vs cl100k vocabulary confusion).
- **Cite academic papers** for multilingual fairness claims (the EACL 2026 "Script Tax" paper, the Occiglot study, Frontiers 2025) — not just blog posts.
- **Differentiate from context-lab.com** (an existing BPE demo for GPT-2/BERT/T5) by featuring MODERN tokenizers (GPT-4/GPT-4o/LLaMA-3) and the cost angle.
- Link **Karpathy's minbpe issue #11** (open since Feb 2024 requesting a visualization companion) in the README at launch.
