import { describe, it, expect } from 'vitest'
import {
  parseLiteLlm,
  fetchLivePrices,
  LITELLM_ALIASES,
  LITELLM_URL,
} from './livePricing'
import { MODEL_PRICES } from './pricing'

// Shape mirrors the real LiteLLM cost map: USD per TOKEN, 0 = unknown.
const FIXTURE = {
  'gpt-5.5': { input_cost_per_token: 0.000005, output_cost_per_token: 0.00003 },
  'groq/llama-3.3-70b-versatile': {
    input_cost_per_token: 5.9e-7,
    output_cost_per_token: 7.9e-7,
  },
  'gemini-3.1-pro-preview': {
    input_cost_per_token: 0.000002,
    output_cost_per_token: 0.000012,
  },
  'zero-priced': { input_cost_per_token: 0, output_cost_per_token: 0 },
  'absurd-priced': { input_cost_per_token: 5, output_cost_per_token: 5 },
  'half-priced': { input_cost_per_token: 0.000001 }, // missing output
  'wrong-type': { input_cost_per_token: '0.000001', output_cost_per_token: 1e-6 },
}

describe('parseLiteLlm', () => {
  it('converts per-token USD to per-1M without float noise', () => {
    const p = parseLiteLlm(FIXTURE, ['gpt-5.5', 'llama-3.3-70b-groq'])
    expect(p['gpt-5.5']).toEqual({ inputPerM: 5, outputPerM: 30 })
    expect(p['llama-3.3-70b-groq']).toEqual({ inputPerM: 0.59, outputPerM: 0.79 })
  })

  it('resolves aliased ids through LITELLM_ALIASES', () => {
    const p = parseLiteLlm(FIXTURE, ['gemini-3.1-pro'])
    expect(p['gemini-3.1-pro']).toEqual({ inputPerM: 2, outputPerM: 12 })
  })

  it('rejects 0 (LiteLLM "unknown"), absurd, partial and mistyped entries', () => {
    const p = parseLiteLlm(FIXTURE, [
      'zero-priced',
      'absurd-priced',
      'half-priced',
      'wrong-type',
      'not-in-map',
    ])
    expect(p).toEqual({})
  })

  it('tolerates garbage payloads', () => {
    expect(parseLiteLlm(null, ['gpt-5.5'])).toEqual({})
    expect(parseLiteLlm('html error page', ['gpt-5.5'])).toEqual({})
    expect(parseLiteLlm({ 'gpt-5.5': 42 }, ['gpt-5.5'])).toEqual({})
  })

  it('every alias key is a real model id in the pricing table', () => {
    const ids = new Set(MODEL_PRICES.map((m) => m.id))
    for (const alias of Object.keys(LITELLM_ALIASES)) {
      expect(ids.has(alias), `alias '${alias}' has no MODEL_PRICES row`).toBe(true)
    }
  })
})

describe('fetchLivePrices', () => {
  const ids = ['gpt-5.5']

  it('returns the parsed overlay on success', async () => {
    const fetchFn = (async (url: RequestInfo | URL) => {
      expect(String(url)).toBe(LITELLM_URL)
      return new Response(JSON.stringify(FIXTURE), { status: 200 })
    }) as typeof fetch
    expect(await fetchLivePrices(ids, fetchFn)).toEqual({
      'gpt-5.5': { inputPerM: 5, outputPerM: 30 },
    })
  })

  it('returns null on HTTP error, network throw, and empty match', async () => {
    const err = (async () => new Response('', { status: 503 })) as typeof fetch
    expect(await fetchLivePrices(ids, err)).toBeNull()

    const boom = (async () => {
      throw new TypeError('network down')
    }) as typeof fetch
    expect(await fetchLivePrices(ids, boom)).toBeNull()

    const empty = (async () => new Response('{}', { status: 200 })) as typeof fetch
    expect(await fetchLivePrices(ids, empty)).toBeNull()
  })
})
