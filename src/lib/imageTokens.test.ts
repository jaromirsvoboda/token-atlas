import { describe, expect, it } from 'vitest'
import { GEMINI_DEFAULT_TOKENS, claudeTokens, openaiTokens } from './imageTokens'

describe('claudeTokens', () => {
  it.each([
    [1920, 1080, 'standard', 1560],
    [1920, 1080, 'high', 2691],
    [3840, 2160, 'high', 4784],
    [200, 200, 'standard', 64],
    [1000, 1000, 'standard', 1296],
    [1092, 1092, 'standard', 1521],
    [2000, 1500, 'standard', 1564],
    [2000, 1500, 'high', 3888],
    [4032, 3024, 'high', 4740],
    [1240, 1754, 'high', 2835],
    [512, 512, 'high', 361],
  ] as const)('%i x %i %s -> %i', (w, h, tier, tokens) => {
    expect(claudeTokens(w, h, tier).tokens).toBe(tokens)
  })
  it('reports the resized dimensions', () => {
    const s = claudeTokens(1920, 1080, 'standard')
    expect([s.width, s.height]).toEqual([1456, 819])
    const h = claudeTokens(3840, 2160, 'high')
    expect([h.width, h.height]).toEqual([2576, 1449])
    const a4 = claudeTokens(1075, 1520, 'standard')
    expect([a4.width, a4.height]).toEqual([924, 1307])
  })
})

describe('openaiTokens', () => {
  it.each([
    [1024, 1024, 'high', 1229],
    [2048, 2048, 'high', 3000],
    [4096, 512, 'high', 2458],
    [4032, 3024, 'original', 14364],
    [4032, 3024, 'high', 2942],
    [1920, 1080, 'original', 2448],
    [1240, 1754, 'original', 2574],
    [512, 512, 'original', 308],
  ] as const)('%i x %i %s -> %i', (w, h, d, tokens) => {
    expect(openaiTokens(w, h, d)).toBe(tokens)
  })
  it('refuses original above 30,000 patches', () => {
    expect(openaiTokens(20000, 20000, 'original')).toBeNull()
  })
  it('low fits within 512 x 512', () => {
    expect(openaiTokens(4032, 3024, 'low')).toBe(Math.ceil(16 * 12 * 1.2))
  })
})

describe('gemini', () => {
  it('is flat', () => expect(GEMINI_DEFAULT_TOKENS).toBe(1120))
})
