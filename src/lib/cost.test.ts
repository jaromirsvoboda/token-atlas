import { describe, it, expect } from 'vitest'
import { estimateCost, formatUsd, cacheEstimate, minimumCacheTokens } from './cost'
import { countTokens } from './tokenize'
import { MODEL_PRICES } from './data/pricing'

const gpt4o = MODEL_PRICES.find((m) => m.id === 'gpt-4o')!
const luna = MODEL_PRICES.find((m) => m.id === 'gpt-6-luna')!
const claude = MODEL_PRICES.find((m) => m.id === 'claude-opus-5-5')!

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
    const cheap = await estimateCost(text, luna)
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

describe('full request and cache math', () => {
  it('adds output at the model output rate', async () => {
    const est = await estimateCost('hello', gpt4o, 4000)
    expect(est.outputUsd).toBeCloseTo(4000 / 1e6 * gpt4o.outputPerM)
    expect(est.totalUsd).toBeCloseTo(est.inputUsd + est.outputUsd)
  })

  it('mixes priced writes, hits, and misses', () => {
    const row = { ...gpt4o, cachedInputPerM: 1, cacheWritePerM: 3 }
    const e = cacheEstimate(row, 2000, 100, 3, 0.5)
    const expected = (2000 * 3 + 100 * 2.5 + 2 * (100 * 2.5 + 2000 * (0.5 * 1 + 0.5 * 3))) / 1e6
    expect(e.cachedUsd).toBeCloseTo(expected)
    expect(cacheEstimate(row, 1023, 100, 3, 1).cachedUsd).toBe(cacheEstimate(row, 1023, 100, 3, 1).naiveUsd)
  })

  it('applies the 512 token minimum to the listed Claude models', () => {
    const fable = MODEL_PRICES.find((m) => m.id === 'claude-fable-5-1')!
    expect(minimumCacheTokens(fable)).toBe(512)
    expect(cacheEstimate(fable, 512, 0, 2, 1).eligible).toBe(true)
    expect(cacheEstimate(fable, 511, 0, 2, 1).eligible).toBe(false)
  })

  // Gemini context caching page (2026-10-13): 4,096-token minimum for Argon
  // and 3.8 Flash; Flash-Lite lists none.
  it('gates Gemini 4 Argon at 4,096 tokens and leaves Flash-Lite ungated', () => {
    const argon = MODEL_PRICES.find((m) => m.id === 'gemini-4-argon')!
    const lite = MODEL_PRICES.find((m) => m.id === 'gemini-3.5-flash-lite')!
    expect(minimumCacheTokens(argon)).toBe(4096)
    expect(cacheEstimate(argon, 1500, 120, 200, 0.8).eligible).toBe(false)
    expect(cacheEstimate(argon, 1500, 120, 200, 0.8).cachedUsd).toBe(cacheEstimate(argon, 1500, 120, 200, 0.8).naiveUsd)
    expect(minimumCacheTokens(lite)).toBe(0)
  })
})
