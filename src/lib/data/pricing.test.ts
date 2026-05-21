import { describe, it, expect } from 'vitest'
import { MODEL_PRICES, PRICING_VERIFIED, type ModelPrice } from './pricing'

const byId = (id: string) => MODEL_PRICES.find((m) => m.id === id)

describe('MODEL_PRICES dataset', () => {
  it('was re-verified on 2026-05-21', () => {
    expect(PRICING_VERIFIED).toBe('2026-05-21')
  })

  it('spans the four providers people ask about', () => {
    const providers = new Set(MODEL_PRICES.map((m) => m.provider))
    for (const p of ['OpenAI', 'Anthropic', 'Google', 'Meta'] as const) {
      expect(providers, `missing ${p}`).toContain(p)
    }
  })

  it('includes the current flagship models that were requested', () => {
    for (const id of [
      'gpt-5',
      'gpt-4o',
      'claude-opus-4-7',
      'claude-sonnet-4-6',
      'gemini-3.5-flash',
      'gemini-2.5-pro',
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

  it('treats OpenAI and Meta models as EXACT (not estimated)', () => {
    for (const m of MODEL_PRICES.filter(
      (m) => m.provider === 'OpenAI' || m.provider === 'Meta',
    )) {
      expect(m.estimated ?? false, `${m.id} should be exact`).toBe(false)
    }
  })

  it('current OpenAI models use o200k_base', () => {
    for (const m of MODEL_PRICES.filter((m) => m.provider === 'OpenAI')) {
      expect(m.encoding, `${m.id}`).toBe('o200k')
    }
  })

  it('has positive input and output prices and unique ids', () => {
    const ids = MODEL_PRICES.map((m) => m.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const m of MODEL_PRICES as ModelPrice[]) {
      expect(m.inputPerM, m.id).toBeGreaterThan(0)
      expect(m.outputPerM, m.id).toBeGreaterThan(0)
    }
  })
})
