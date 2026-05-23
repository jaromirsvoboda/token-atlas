// Per-model API pricing for the §8 cost calculator. USD per 1M tokens.
//
// VOLATILE: prices change and models get retired — re-verify against each
// provider's page before any deploy. Sources + caveats in
// research/week0/pricing.md.
//
// TOKEN COUNTS — two honesty tiers:
//  • EXACT  — OpenAI (all current models use o200k_base) and Llama (llama3).
//    This project ships those tokenizers, so counts are computed exactly.
//  • ESTIMATED — Anthropic and Google publish NO faithful client-side
//    tokenizer (Claude's only open tokenizer predates Claude 3 and is ~68%
//    accurate; Opus 4.7 uses a new tokenizer that can run ~35% higher. Gemini
//    reuses the Gemma SentencePiece vocab but Google guarantees no byte-exact
//    equivalence for current models). The only exact counts come from each
//    provider's network token-count API, which our $0 / no-backend rule
//    forbids. So those rows are counted with o200k as a labeled PROXY and shown
//    with a loud "estimated" caveat — never presented as exact.
import type { EncodingName } from '../tokenize'

export type Provider = 'OpenAI' | 'Anthropic' | 'Google' | 'Meta'

export interface ModelPrice {
  id: string
  name: string
  provider: Provider
  /** Tokenizer used to COUNT tokens — the model's real one when exact, or the
   *  o200k proxy when `estimated`. */
  encoding: EncodingName
  /** Human label for the model's REAL tokenizer (what the count column groups
   *  by). For estimated models this names the unshipped tokenizer (e.g.
   *  "proprietary"), which is why their counts are a proxy. */
  tokenizerLabel: string
  /** USD per 1,000,000 input tokens. */
  inputPerM: number
  /** USD per 1,000,000 output tokens. */
  outputPerM: number
  /** Hosting provider (relevant for open-weights models with many hosts). */
  host?: string
  /** True when the provider ships no client-side tokenizer, so the token count
   *  (and therefore the cost) is an o200k-proxy ESTIMATE, not exact. */
  estimated?: boolean
  /** Retired / superseded model, kept to show an older tokenizer generation. */
  legacy?: boolean
  /** Short caveat surfaced on the row (e.g. tiered pricing, new tokenizer). */
  note?: string
}

export const PRICING_VERIFIED = '2026-05-23'

export const PRICING_DISCLAIMER =
  `Prices as of ${PRICING_VERIFIED}, in USD per 1M tokens (standard tier). Providers change rates and retire models frequently; check each provider's pricing page for current numbers.`

export const PRICING_SOURCES =
  'OpenAI (openai.com/api/pricing + tiktoken model.py), Anthropic (platform.claude.com/docs pricing), Google (ai.google.dev/gemini-api/docs/pricing), Groq (groq.com/pricing). Verified 2026-05-23.'

// Grouped by provider; within a provider, flagship first then cheaper/older
// tiers. `tokenizerLabel` is the model's REAL tokenizer — the count column
// clusters by it. Most current models share o200k_base; the legacy GPT-3.5 row
// keeps an older generation (cl100k_base) in view, which splits non-English
// text into markedly more tokens — the point of the section.
export const MODEL_PRICES: readonly ModelPrice[] = [
  // — OpenAI — exact (every current model uses o200k_base; GPT-3.5 is cl100k) —
  { id: 'gpt-5', name: 'GPT-5', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 1.25, outputPerM: 10 },
  { id: 'gpt-5-mini', name: 'GPT-5 mini', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 0.25, outputPerM: 2 },
  { id: 'gpt-5-nano', name: 'GPT-5 nano', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 0.05, outputPerM: 0.4 },
  { id: 'gpt-4.1', name: 'GPT-4.1', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 2, outputPerM: 8, note: 'gpt-4.1-nano variant scheduled to retire 2026-10-23; the base model is not on OpenAI’s deprecations list as of the verified date.' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 2.5, outputPerM: 10 },
  { id: 'gpt-4o-mini', name: 'GPT-4o mini', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 0.15, outputPerM: 0.6 },
  {
    id: 'gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    provider: 'OpenAI',
    encoding: 'cl100k',
    tokenizerLabel: 'cl100k_base',
    inputPerM: 0.5,
    outputPerM: 1.5,
    legacy: true,
    note: 'Older GPT generation: its cl100k tokenizer splits non-English text into many more tokens than o200k. OpenAI API shutdown scheduled 2026-10-23.',
  },

  // — Anthropic — ESTIMATED (no client-side tokenizer; o200k proxy) —
  {
    id: 'claude-opus-4-7',
    name: 'Claude Opus 4.7',
    provider: 'Anthropic',
    encoding: 'o200k',
    tokenizerLabel: 'proprietary',
    inputPerM: 5,
    outputPerM: 25,
    estimated: true,
    note: 'Opus 4.7 uses a new tokenizer that can run ~35% more tokens than this o200k estimate.',
  },
  {
    id: 'claude-sonnet-4-6',
    name: 'Claude Sonnet 4.6',
    provider: 'Anthropic',
    encoding: 'o200k',
    tokenizerLabel: 'proprietary',
    inputPerM: 3,
    outputPerM: 15,
    estimated: true,
  },
  {
    id: 'claude-haiku-4-5',
    name: 'Claude Haiku 4.5',
    provider: 'Anthropic',
    encoding: 'o200k',
    tokenizerLabel: 'proprietary',
    inputPerM: 1,
    outputPerM: 5,
    estimated: true,
  },

  // — Google — ESTIMATED (Gemma-SentencePiece reuse unverified for 3.x; o200k proxy) —
  {
    id: 'gemini-3.5-flash',
    name: 'Gemini 3.5 Flash',
    provider: 'Google',
    encoding: 'o200k',
    tokenizerLabel: 'SentencePiece',
    inputPerM: 1.5,
    outputPerM: 9,
    estimated: true,
  },
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini 2.5 Pro',
    provider: 'Google',
    encoding: 'o200k',
    tokenizerLabel: 'SentencePiece',
    inputPerM: 1.25,
    outputPerM: 10,
    estimated: true,
    note: 'Standard ≤200K-token tier; prompts over 200K cost $2.50 / $15 per 1M.',
  },
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    provider: 'Google',
    encoding: 'o200k',
    tokenizerLabel: 'SentencePiece',
    inputPerM: 0.3,
    outputPerM: 2.5,
    estimated: true,
  },
  {
    id: 'gemini-2.5-flash-lite',
    name: 'Gemini 2.5 Flash-Lite',
    provider: 'Google',
    encoding: 'o200k',
    tokenizerLabel: 'SentencePiece',
    inputPerM: 0.1,
    outputPerM: 0.4,
    estimated: true,
  },

  // — Meta (Llama) — exact (llama3 tokenizer), hosted on Groq —
  {
    id: 'llama-3.3-70b-groq',
    name: 'Llama 3.3 70B',
    provider: 'Meta',
    encoding: 'llama3',
    tokenizerLabel: 'Llama 3',
    inputPerM: 0.59,
    outputPerM: 0.79,
    host: 'Groq',
  },
  {
    id: 'llama-3.1-8b-groq',
    name: 'Llama 3.1 8B',
    provider: 'Meta',
    encoding: 'llama3',
    tokenizerLabel: 'Llama 3',
    inputPerM: 0.05,
    outputPerM: 0.08,
    host: 'Groq',
  },
]
