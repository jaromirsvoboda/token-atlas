// Live price overlay for the §8 cost table.
//
// The baked MODEL_PRICES snapshot (pricing.ts) is the provenance of record
// and the offline fallback, but it goes stale between deploys. At view time
// the page overlays per-1M prices from the LiteLLM cost map: a public,
// CORS-open, continuously maintained static JSON on GitHub's raw CDN. This
// stays inside the no-backend / $0 rule — it is a keyless static-file fetch,
// not a model API call — and the table degrades to the snapshot whenever the
// fetch fails, is blocked, or returns nonsense.
//
// Caveats encoded here (from the 2026-06-11 source evaluation):
//  • LiteLLM uses 0 for "unknown", so 0-priced entries are REJECTED, not free.
//  • Some of our ids differ from LiteLLM keys (aliases below).
//  • Values are USD per token; convert to per-1M and round away float noise.

export interface LivePrice {
  inputPerM: number
  outputPerM: number
}

export const LITELLM_URL =
  'https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json'

/** Our model id → LiteLLM key, where they differ. Every other id matches a
 *  LiteLLM key verbatim (verified 2026-06-11 for all 18 table models). */
export const LITELLM_ALIASES: Record<string, string> = {
  'gemini-3.1-pro': 'gemini-3.1-pro-preview',
  'llama-3.3-70b-groq': 'groq/llama-3.3-70b-versatile',
  'llama-3.1-8b-groq': 'groq/llama-3.1-8b-instant',
}

function perM(perToken: unknown): number | null {
  if (typeof perToken !== 'number' || !Number.isFinite(perToken)) return null
  // 0 means "unknown" in LiteLLM; negative or absurd (> $10,000 per 1M)
  // means a data error or schema change. Reject all of them.
  if (perToken <= 0 || perToken > 0.01) return null
  return Math.round(perToken * 1e6 * 1e4) / 1e4
}

/** Pure parser, separated from fetch so tests can feed it fixtures. */
export function parseLiteLlm(
  data: unknown,
  ids: readonly string[],
): Record<string, LivePrice> {
  const prices: Record<string, LivePrice> = {}
  if (typeof data !== 'object' || data === null) return prices
  const map = data as Record<
    string,
    { input_cost_per_token?: unknown; output_cost_per_token?: unknown } | undefined
  >
  for (const id of ids) {
    const entry = map[LITELLM_ALIASES[id] ?? id]
    if (!entry || typeof entry !== 'object') continue
    const inputPerM = perM(entry.input_cost_per_token)
    const outputPerM = perM(entry.output_cost_per_token)
    if (inputPerM === null || outputPerM === null) continue
    prices[id] = { inputPerM, outputPerM }
  }
  return prices
}

/** Fetch the live overlay. Returns null on ANY failure (offline, CDN
 *  blocked, HTTP error, schema drift, nothing matched) — callers then keep
 *  showing the baked snapshot. */
export async function fetchLivePrices(
  ids: readonly string[],
  fetchFn: typeof fetch = fetch,
): Promise<Record<string, LivePrice> | null> {
  try {
    const res = await fetchFn(LITELLM_URL)
    if (!res.ok) return null
    const prices = parseLiteLlm(await res.json(), ids)
    return Object.keys(prices).length > 0 ? prices : null
  } catch {
    return null
  }
}
