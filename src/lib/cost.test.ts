import { describe, it, expect } from 'vitest'
import { estimateCost, formatUsd } from './cost'
import { countTokens } from './tokenize'
import { MODEL_PRICES } from './data/pricing'

const gpt4o = MODEL_PRICES.find((m) => m.id === 'gpt-4o')!
const llama8b = MODEL_PRICES.find((m) => m.id === 'llama-3.1-8b-groq')!
const claude = MODEL_PRICES.find((m) => m.id === 'claude-opus-4-8')!

describe('estimateCost', () => {
  it('tokens match the model encoding and input cost = tokens/1e6 × rate', async () => {
    const text = 'The quick brown fox jumps over the lazy dog.'
    const est = await estimateCost(text, gpt4o)
    const tokens = await countTokens(text, 'o200k')
    expect(est.tokens).toBe(tokens)
    expect(est.inputUsd).toBeCloseTo((tokens / 1e6) * gpt4o.inputPerM, 12)
  })

  it('is zero cost for empty text', async () => {
    const est = await estimateCost('', gpt4o)
    expect(est.tokens).toBe(0)
    expect(est.inputUsd).toBe(0)
  })

  it('estimated models (Claude) still compute via their o200k proxy encoding', async () => {
    const text = 'All human beings are born free and equal in dignity and rights.'
    expect(claude.estimated).toBe(true)
    const est = await estimateCost(text, claude)
    expect(est.tokens).toBe(await countTokens(text, 'o200k'))
    expect(est.inputUsd).toBeCloseTo((est.tokens / 1e6) * claude.inputPerM, 12)
  })

  it('a cheaper model costs less than a pricier one for the same text', async () => {
    const text = 'All human beings are born free and equal in dignity and rights.'
    const cheap = await estimateCost(text, llama8b)
    const dear = await estimateCost(text, gpt4o)
    expect(cheap.inputUsd).toBeLessThan(dear.inputUsd)
  })
})

describe('formatUsd', () => {
  it('shows sub-cent costs with enough precision, not $0.00', () => {
    expect(formatUsd(0.0000123)).not.toBe('$0.00')
    expect(formatUsd(0)).toBe('$0.00')
  })

  it('formats dollar amounts with two decimals', () => {
    expect(formatUsd(2.5)).toBe('$2.50')
    expect(formatUsd(12.3456)).toBe('$12.35')
  })

  it('never falls back to exponential notation for very small costs', () => {
    const s = formatUsd(0.00000012)
    expect(s).not.toContain('e')
    expect(s).toContain('12')
  })
})
