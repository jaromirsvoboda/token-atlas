import { describe, it, expect } from 'vitest'
import {
  MODEL_PRICES,
  PRICING_VERIFIED,
  PRICING_SOURCES,
  type ModelPrice,
} from './pricing'

const byId = (id: string) => MODEL_PRICES.find((m) => m.id === id)

describe('MODEL_PRICES dataset', () => {
  it('was re-verified on 2026-10-18', () => {
    expect(PRICING_VERIFIED).toBe('2026-10-18')
  })

  // Regression guard: a 2026-06 edit bumped PRICING_VERIFIED without touching
  // PRICING_SOURCES, leaving the file claiming two different verification
  // dates at once. The sources line must carry the same date.
  it('PRICING_SOURCES carries the same verification date', () => {
    expect(PRICING_SOURCES).toContain(`Verified ${PRICING_VERIFIED}`)
  })

  it('spans the three providers people ask about', () => {
    const providers = new Set(MODEL_PRICES.map((m) => m.provider))
    for (const p of ['OpenAI', 'Anthropic', 'Google'] as const) {
      expect(providers, `missing ${p}`).toContain(p)
    }
  })

  it('includes the current flagship models that were requested', () => {
    for (const id of [
      'gpt-6-astra',
      'gpt-5.5',
      'gpt-4o',
      'claude-fable-5-1',
      'claude-opus-5-5',
      'claude-sonnet-5-5',
      'claude-haiku-5-5',
      'gemini-4-argon',
      'gemini-3.8-flash',
    ]) {
      expect(byId(id), `missing ${id}`).toBeDefined()
    }
  })

  it('marks Claude and Gemini as ESTIMATED (no public client-side tokenizer)', () => {
    for (const m of MODEL_PRICES.filter(
      (m) => m.provider === 'Anthropic' || m.provider === 'Google',
    )) {
      expect(m.estimated, `${m.id} should be estimated`).toBe(true)
    }
  })

  it('counts estimated models with a real shipped encoding (o200k proxy)', () => {
    for (const m of MODEL_PRICES.filter((m) => m.estimated)) {
      expect(['gpt2', 'cl100k', 'o200k', 'llama3']).toContain(m.encoding)
    }
  })

  it('treats OpenAI models with a published tokenizer as EXACT', () => {
    for (const m of MODEL_PRICES.filter(
      (m) => m.provider === 'OpenAI' && m.tokenizerLabel !== 'unpublished',
    )) {
      expect(m.estimated ?? false, `${m.id} should be exact`).toBe(false)
    }
  })

  // GPT-6's tokenizer is undocumented (tiktoken maps only gpt-5* to
  // o200k_base), so its rows must not be presented as exact.
  it('marks models with an unpublished tokenizer as ESTIMATED', () => {
    for (const m of MODEL_PRICES.filter((m) => m.tokenizerLabel === 'unpublished')) {
      expect(m.estimated, `${m.id} should be estimated`).toBe(true)
    }
  })

  it('current (non-legacy) OpenAI models use o200k_base', () => {
    for (const m of MODEL_PRICES.filter((m) => m.provider === 'OpenAI' && !m.legacy)) {
      expect(m.encoding, `${m.id}`).toBe('o200k')
    }
  })

  it('keeps a legacy cl100k generation in view (GPT-3.5)', () => {
    const legacy = MODEL_PRICES.filter((m) => m.legacy && m.encoding === 'cl100k')
    expect(legacy.length).toBeGreaterThan(0)
  })

  it('every model names its real tokenizer for the count column', () => {
    for (const m of MODEL_PRICES) {
      expect(m.tokenizerLabel?.length, `${m.id} missing tokenizerLabel`).toBeGreaterThan(0)
    }
    // estimated models name their unshipped tokenizer, not the o200k proxy
    expect(MODEL_PRICES.find((m) => m.id === 'claude-opus-5-5')!.tokenizerLabel).not.toBe(
      'o200k_base',
    )
  })

  it('has positive input and output prices and unique ids', () => {
    const ids = MODEL_PRICES.map((m) => m.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const m of MODEL_PRICES as ModelPrice[]) {
      expect(m.inputPerM, m.id).toBeGreaterThan(0)
      expect(m.outputPerM, m.id).toBeGreaterThan(0)
    }
  })
  it('cache prices, when present, are below the input rate', () => {
    for (const m of MODEL_PRICES) {
      if (m.cachedInputPerM !== undefined) {
        expect(m.cachedInputPerM, m.id).toBeLessThan(m.inputPerM)
      }
    }
  })

  it('dated price changes lie after the verification date', () => {
    for (const m of MODEL_PRICES.filter((m) => m.priceChange)) {
      expect(m.priceChange!.from > PRICING_VERIFIED, m.id).toBe(true)
    }
  })
})
