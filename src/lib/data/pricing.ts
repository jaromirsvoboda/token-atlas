// Per-model API pricing for the §8 cost calculator. USD per 1M tokens.
//
// VOLATILE: prices change and models get retired. Re-verify against each
// provider's page before any deploy. Sources + caveats in
// research/week0/pricing.md and research/editorial/pass-10/pricing.md.
//
// TOKEN COUNTS: two honesty tiers.
//  • EXACT: OpenAI models whose tokenizer is published (GPT-5 family and
//    GPT-4o use o200k_base, GPT-3.5 uses cl100k_base). This project ships
//    those tokenizers, so counts are computed exactly.
//  • ESTIMATED: everything else, counted with o200k as a labeled PROXY.
//    Anthropic publishes no tokenizer for current Claude models, and its docs
//    say Claude 4.7 and later use a newer tokenizer that produces about 30%
//    more tokens for the same text than earlier Claude models. Google's SDK
//    can count Gemini tokens offline with the open Gemma tokenizers, but this
//    page does not ship them. OpenAI has not published GPT-6's tokenizer
//    (tiktoken maps only gpt-5* to o200k_base), so GPT-6 rows assume o200k.
//    Exact counts for those come from each provider's token-count API, which
//    our $0 / no-backend rule forbids.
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
  /** USD per 1,000,000 cached input tokens (cache hit / read), where published. */
  cachedInputPerM?: number
  /** USD per 1,000,000 tokens written to the cache (Anthropic 5-minute write,
   *  OpenAI GPT-6 cache write), where the provider charges for writes. */
  cacheWritePerM?: number
  /** A published, dated price change (e.g. an introductory rate ending). */
  priceChange?: { from: string; inputPerM: number; outputPerM: number }
  /** Short caveat surfaced on the row (e.g. tiered pricing, new tokenizer). */
  note?: string
}

export const PRICING_VERIFIED = '2026-10-18'

export const PRICING_DISCLAIMER =
  `Prices as of ${PRICING_VERIFIED}, in USD per 1M tokens (standard tier). Providers change rates and retire models frequently; check each provider's pricing page for current numbers.`

export const PRICING_SOURCES =
  'OpenAI (developers.openai.com/api/docs/pricing, deprecations page, tiktoken model.py), Anthropic (platform.claude.com/docs/en/about-claude/pricing, models overview), Google (ai.google.dev/gemini-api/docs/pricing, deprecations page); cross-checked against the LiteLLM cost map and the OpenRouter models API. Verified 2026-10-18.'

// Grouped by provider; within a provider, flagship first then cheaper/older
// tiers. `tokenizerLabel` is the model's REAL tokenizer: the count column
// clusters by it. The legacy rows keep older tokenizer generations in view
// (GPT-3.5's cl100k_base, Claude Sonnet 4.6's pre-4.7 tokenizer).
export const MODEL_PRICES: readonly ModelPrice[] = [
  // OpenAI: GPT-5 family and GPT-4o exact (o200k_base), GPT-6 estimated
  { id: 'gpt-6-astra', name: 'GPT-6 Astra', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'unpublished', inputPerM: 10, outputPerM: 50, cachedInputPerM: 1, cacheWritePerM: 12.5, estimated: true, note: 'OpenAI has not published GPT-6’s tokenizer; this row assumes o200k. Short-context (≤272K) rate; longer prompts cost $20 / $75.' },
  { id: 'gpt-6.1-sol', name: 'GPT-6.1 Sol', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'unpublished', inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, cacheWritePerM: 2.5, estimated: true, note: 'OpenAI has not published GPT-6’s tokenizer; this row assumes o200k. Short-context (≤272K) rate; longer prompts cost $4 / $15.' },
  { id: 'gpt-6-luna', name: 'GPT-6 Luna', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'unpublished', inputPerM: 0.1, outputPerM: 0.5, cachedInputPerM: 0.01, cacheWritePerM: 0.125, estimated: true, note: 'OpenAI has not published GPT-6’s tokenizer; this row assumes o200k. Short-context (≤272K) rate; longer prompts cost $0.20 / $0.75.' },
  { id: 'gpt-5.5', name: 'GPT-5.5', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 5, outputPerM: 30, cachedInputPerM: 0.5, note: 'Short-context (≤272K) rate; longer prompts cost $10 / $45.' },
  { id: 'gpt-5.4-mini', name: 'GPT-5.4 mini', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 0.75, outputPerM: 4.5, cachedInputPerM: 0.075 },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 2.5, outputPerM: 10, cachedInputPerM: 1.25, legacy: true, note: 'Kept as the o200k reference point and the caching example’s rate. Its remaining snapshots are scheduled to shut down on 2027-01-14.' },
  {
    id: 'gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    provider: 'OpenAI',
    encoding: 'cl100k',
    tokenizerLabel: 'cl100k_base',
    inputPerM: 0.5,
    outputPerM: 1.5,
    legacy: true,
    note: 'Older GPT generation: its cl100k tokenizer splits non-English text into many more tokens than o200k. OpenAI’s API shutdown date is 2026-10-23; last listed rate shown.',
  },

  // Anthropic: ESTIMATED (no published tokenizer; o200k proxy)
  { id: 'claude-fable-5-1', name: 'Claude Fable 5.1', provider: 'Anthropic', encoding: 'o200k', tokenizerLabel: 'proprietary', inputPerM: 10, outputPerM: 50, cachedInputPerM: 0.25, cacheWritePerM: 12.5, estimated: true, note: 'Anthropic’s top tier. Cache reads cost 2.5% of the input rate.' },
  { id: 'claude-opus-5-5', name: 'Claude Opus 5.5', provider: 'Anthropic', encoding: 'o200k', tokenizerLabel: 'proprietary', inputPerM: 4, outputPerM: 20, cachedInputPerM: 0.2, cacheWritePerM: 5, estimated: true, note: 'Anthropic’s recommended default. Cheaper per token than Opus 4.8 ($5 / $25), though its tokenizer (Claude 4.7 and later) produces about 30% more tokens for the same text than pre-4.7 Claude models.' },
  { id: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5', provider: 'Anthropic', encoding: 'o200k', tokenizerLabel: 'proprietary', inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, cacheWritePerM: 2.5, estimated: true },
  { id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5', provider: 'Anthropic', encoding: 'o200k', tokenizerLabel: 'proprietary', inputPerM: 0.1, outputPerM: 0.5, cachedInputPerM: 0.01, cacheWritePerM: 0.125, estimated: true, note: 'Rate for prompts up to 100K tokens; longer prompts cost $0.50 / $2.50.' },
  { id: 'claude-sonnet-4-6', name: 'Claude Sonnet 4.6', provider: 'Anthropic', encoding: 'o200k', tokenizerLabel: 'proprietary', inputPerM: 3, outputPerM: 15, cachedInputPerM: 0.3, cacheWritePerM: 3.75, estimated: true, legacy: true, note: 'The last Claude generation on the previous tokenizer; Claude 4.7 and later produce about 30% more tokens for the same text.' },

  // Google: ESTIMATED (Gemma tokenizers not shipped here; o200k proxy)
  { id: 'gemini-4-argon', name: 'Gemini 4 Argon', provider: 'Google', encoding: 'o200k', tokenizerLabel: 'SentencePiece', inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, priceChange: { from: '2026-12-01', inputPerM: 4, outputPerM: 20 }, estimated: true, note: 'Google’s flagship. Introductory rate; rises to $4 / $20 on 2026-12-01.' },
  { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash', provider: 'Google', encoding: 'o200k', tokenizerLabel: 'SentencePiece', inputPerM: 0.75, outputPerM: 3.75, cachedInputPerM: 0.075, priceChange: { from: '2027-01-01', inputPerM: 1.5, outputPerM: 7.5 }, estimated: true, note: 'Introductory rate; rises to $1.50 / $7.50 on 2027-01-01.' },
  { id: 'gemini-3.5-flash-lite', name: 'Gemini 3.5 Flash-Lite', provider: 'Google', encoding: 'o200k', tokenizerLabel: 'SentencePiece', inputPerM: 0.3, outputPerM: 2.5, cachedInputPerM: 0.03, estimated: true },
]
