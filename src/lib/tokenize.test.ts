import { describe, it, expect } from 'vitest'
import { tokenize, countTokens, type EncodingName } from './tokenize'

const ENCODINGS: EncodingName[] = ['gpt2', 'cl100k', 'o200k']

describe('countTokens', () => {
  it('returns a positive integer for non-empty text', () => {
    for (const enc of ENCODINGS) {
      const n = countTokens('The quick brown fox jumps over the lazy dog.', enc)
      expect(n).toBeGreaterThan(0)
      expect(Number.isInteger(n)).toBe(true)
    }
  })

  it('returns 0 for empty text', () => {
    for (const enc of ENCODINGS) {
      expect(countTokens('', enc)).toBe(0)
    }
  })
})

describe('tokenize', () => {
  it('round-trips: joined token text equals the input (ASCII)', () => {
    const input = 'The quick brown fox jumps over the lazy dog.'
    for (const enc of ENCODINGS) {
      const tokens = tokenize(input, enc)
      expect(tokens.map((t) => t.text).join('')).toBe(input)
    }
  })

  it('round-trips text with multibyte unicode (emoji + combining marks)', () => {
    const input = 'café 🍓 こんにちは'
    for (const enc of ENCODINGS) {
      const tokens = tokenize(input, enc)
      expect(tokens.map((t) => t.text).join('')).toBe(input)
    }
  })

  it('attaches exact UTF-8 bytes to each token (ASCII)', () => {
    const [t] = tokenize('hello', 'cl100k')
    expect(t.bytes).toEqual([104, 101, 108, 108, 111])
  })

  it('gives every token of a split multibyte char its REAL bytes (not 0)', () => {
    // 🍓 is one grapheme spread across 3 cl100k tokens. The naive
    // "bytes of the decoded text" approach would wrongly assign 0 bytes
    // to the leading partial tokens. Exact bytes must be non-empty.
    const tokens = tokenize('🍓', 'cl100k')
    expect(tokens.length).toBeGreaterThan(1)
    for (const t of tokens) expect(t.bytes.length).toBeGreaterThan(0)
    expect(tokens.flatMap((t) => t.bytes)).toEqual([240, 159, 141, 147])
  })

  it('per-token bytes concatenate to the input UTF-8 bytes (all encodings)', () => {
    const input = 'café 🍓 世界 — test'
    const expected = [...new TextEncoder().encode(input)]
    for (const enc of ENCODINGS) {
      const bytes = tokenize(input, enc).flatMap((t) => t.bytes)
      expect(bytes).toEqual(expected)
    }
  })

  it('produces one token per id, each with a numeric id', () => {
    const tokens = tokenize('hello world', 'cl100k')
    expect(tokens.length).toBe(countTokens('hello world', 'cl100k'))
    for (const t of tokens) {
      expect(typeof t.id).toBe('number')
      expect(Number.isInteger(t.id)).toBe(true)
    }
  })

  it('returns an empty array for empty input', () => {
    expect(tokenize('', 'o200k')).toEqual([])
  })
})

// Characterization tests pinning the §1 "strawberry" hook to VERIFIED reality
// (gpt-tokenizer 3.4.0, checked 2026-05-20). The hook only holds for the
// in-sentence form " strawberry" (leading space), NOT the bare word.
describe('strawberry hook (§1) — verified token boundaries', () => {
  it('bare "strawberry" is THREE tokens in every encoding (not one)', () => {
    expect(countTokens('strawberry', 'gpt2')).toBe(3)
    expect(countTokens('strawberry', 'cl100k')).toBe(3)
    expect(countTokens('strawberry', 'o200k')).toBe(3)
  })

  it('in-sentence " strawberry" (leading space) is a SINGLE token', () => {
    expect(countTokens(' strawberry', 'gpt2')).toBe(1)
    expect(countTokens(' strawberry', 'cl100k')).toBe(1)
    expect(countTokens(' strawberry', 'o200k')).toBe(1)
  })

  it('the single " strawberry" token has the expected verified ids', () => {
    expect(tokenize(' strawberry', 'gpt2')[0].id).toBe(41236)
    expect(tokenize(' strawberry', 'cl100k')[0].id).toBe(73700)
    expect(tokenize(' strawberry', 'o200k')[0].id).toBe(101830)
  })

  it('GPT-4 (cl100k) sees "strawberry" as one indivisible token in the demo prompt', () => {
    const prompt = 'How many R’s are in the word strawberry?'
    const tokens = tokenize(prompt, 'cl100k')
    // exactly one token whose text is the whole word (with its leading space)
    expect(tokens.filter((t) => t.text === ' strawberry')).toHaveLength(1)
  })
})
