// §7 cost: turn a token count into dollars. The headline for a tokenization
// explainer is INPUT cost — "this text = N tokens = $X to send." Counts come
// from the local tokenizers (no API call); see research/week0/pricing.md.
import { countTokens } from './tokenize'
import type { ModelPrice } from './data/pricing'

export interface CostEstimate {
  /** Tokens the text costs in this model's encoding. */
  tokens: number
  /** USD to send this text once as input. */
  inputUsd: number
}

export async function estimateCost(
  text: string,
  model: ModelPrice,
): Promise<CostEstimate> {
  const tokens = await countTokens(text, model.encoding)
  return { tokens, inputUsd: (tokens / 1e6) * model.inputPerM }
}

/** Format USD so tiny per-request costs stay legible (not rounded to $0.00). */
export function formatUsd(usd: number): string {
  if (usd === 0) return '$0.00'
  if (usd >= 0.01) return `$${usd.toFixed(2)}`
  // sub-cent: two significant figures so it isn't shown as $0.00
  return `$${usd.toPrecision(2)}`
}
