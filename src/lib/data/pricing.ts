// Per-model API pricing for the §7 cost calculator. USD per 1M tokens.
//
// VOLATILE: prices change and models get retired — re-verify against each
// provider's page before any deploy. Sources + caveats in
// research/week0/pricing.md. Only models whose tokenizer this project ships
// (cl100k / o200k / llama3) are listed, so token counts are computed exactly,
// never estimated. Claude is intentionally omitted — no public tokenizer.
import type { EncodingName } from '../tokenize'

export interface ModelPrice {
  id: string
  name: string
  /** Tokenizer used to count tokens for this model (must be a shipped one). */
  encoding: EncodingName
  /** USD per 1,000,000 input tokens. */
  inputPerM: number
  /** USD per 1,000,000 output tokens. */
  outputPerM: number
  /** Hosting provider (relevant for open-weights models with many hosts). */
  host?: string
  /** Retired / deprecated model, kept for historical comparison. */
  legacy?: boolean
  /** Price was recalled, not confirmed from a live page — re-verify. */
  fromMemory?: boolean
}

export const PRICING_VERIFIED = '2026-05-20'

export const PRICING_DISCLAIMER =
  `Prices as of ${PRICING_VERIFIED}, in USD per 1M tokens. Providers change rates and retire models frequently — check each provider's pricing page for current numbers.`

export const PRICING_SOURCES =
  'OpenAI (pricepertoken.com tracker), Anthropic (platform.claude.com), Groq (groq.com/pricing).'

// Representative set spanning the cost range and all three shipped tokenizers.
export const MODEL_PRICES: readonly ModelPrice[] = [
  { id: 'gpt-4o', name: 'GPT-4o', encoding: 'o200k', inputPerM: 2.5, outputPerM: 10 },
  { id: 'gpt-4o-mini', name: 'GPT-4o mini', encoding: 'o200k', inputPerM: 0.15, outputPerM: 0.6 },
  {
    id: 'gpt-4-turbo',
    name: 'GPT-4 Turbo',
    encoding: 'cl100k',
    inputPerM: 10,
    outputPerM: 30,
    legacy: true,
    fromMemory: true,
  },
  {
    id: 'gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    encoding: 'cl100k',
    inputPerM: 0.5,
    outputPerM: 1.5,
    legacy: true,
    fromMemory: true,
  },
  {
    id: 'llama-3.3-70b-groq',
    name: 'Llama 3.3 70B',
    encoding: 'llama3',
    inputPerM: 0.59,
    outputPerM: 0.79,
    host: 'Groq',
  },
  {
    id: 'llama-3.1-8b-groq',
    name: 'Llama 3.1 8B',
    encoding: 'llama3',
    inputPerM: 0.05,
    outputPerM: 0.08,
    host: 'Groq',
  },
]
