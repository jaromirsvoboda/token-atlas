// The live LiteLLM overlay, shared by every §8 widget. CostCalculator fetches
// it (livePricing.ts) and stores it here; the request ledger and the caching
// simulator price through `priced`, so all three show the same rates.
import type { ModelPrice } from './pricing'
import type { LivePrice } from './livePricing'

export const liveOverlay = $state<{ prices: Record<string, LivePrice> | null }>({ prices: null })

/** The row at live rates when an overlay is loaded, else unchanged. LiteLLM
 *  carries input and output rates only, so cache rates are scaled with the
 *  input rate: providers publish them as fixed multiples of it. */
export function priced(m: ModelPrice): ModelPrice {
  const live = liveOverlay.prices?.[m.id]
  if (!live) return m
  const scale = live.inputPerM / m.inputPerM
  return {
    ...m,
    ...live,
    cachedInputPerM: m.cachedInputPerM === undefined ? undefined : m.cachedInputPerM * scale,
    cacheWritePerM: m.cacheWritePerM === undefined ? undefined : m.cacheWritePerM * scale,
  }
}
