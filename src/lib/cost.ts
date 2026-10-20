import { countTokens } from './tokenize'
import type { ModelPrice } from './data/pricing'

export interface CostEstimate {
  tokens: number
  inputUsd: number
  outputUsd: number
  totalUsd: number
}

export async function estimateCost(
  text: string,
  model: ModelPrice,
  outputTokens = 0,
): Promise<CostEstimate> {
  const tokens = await countTokens(text, model.encoding)
  const inputUsd = (tokens / 1e6) * model.inputPerM
  const outputUsd = (Math.max(0, Number(outputTokens) || 0) / 1e6) * model.outputPerM
  return { tokens, inputUsd, outputUsd, totalUsd: inputUsd + outputUsd }
}

export function minimumCacheTokens(model: ModelPrice): number {
  if (model.provider === 'Anthropic' && /Fable 5\.1|Opus 5\.5|Sonnet 5\.5|Haiku 5\.5/.test(model.name)) return 512
  // Gemini context caching page (2026-10-13): 4,096 for Gemini 4 Argon and
  // 3.8 Flash; none listed for 3.5 Flash-Lite.
  if (model.provider === 'Google') return /Gemini 4 Argon|Gemini 3\.8 Flash/.test(model.name) ? 4096 : 0
  return 1024
}

export function cacheEstimate(model: ModelPrice, prefix: number, unique: number, requests: number, hitRate: number) {
  const p = Math.max(0, Number(prefix) || 0)
  const u = Math.max(0, Number(unique) || 0)
  const n = Math.max(0, Number(requests) || 0)
  const h = Math.min(1, Math.max(0, Number(hitRate) || 0))
  const naiveUsd = (n * (p + u) * model.inputPerM) / 1e6
  if (n === 0) return { naiveUsd: 0, cachedUsd: 0, eligible: false }
  if (p < minimumCacheTokens(model) || model.cachedInputPerM == null) return { naiveUsd, cachedUsd: naiveUsd, eligible: false }
  // Each miss buys another write; models without a write fee pay the input rate.
  const write = model.cacheWritePerM ?? model.inputPerM
  const cachedUsd = (p * write + u * model.inputPerM + Math.max(0, n - 1) *
    (u * model.inputPerM + p * (h * model.cachedInputPerM + (1 - h) * write))) / 1e6
  return { naiveUsd, cachedUsd, eligible: true }
}

/** Format USD so tiny per-request costs stay legible (not rounded to $0.00). */
export function formatUsd(usd: number): string {
  if (usd === 0) return '$0.00'
  if (usd >= 0.01) return `$${usd.toFixed(2)}`
  // sub-cent: two significant figures so it isn't shown as $0.00,
  // expanded to plain decimal (toPrecision can emit "1.2e-7").
  const sig = usd.toPrecision(2)
  if (!sig.includes('e')) return `$${sig}`
  return `$${usd.toFixed(20).replace(/0+$/, '')}`
}
