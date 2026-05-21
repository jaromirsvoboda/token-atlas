import { describe, it, expect } from 'vitest'
import { bpeEncode, wordpieceEncode, unigramEncode } from './miniTokenizers'
import data from './data/mini-tokenizers.json'

// The whole point: our JS encoders must reproduce HuggingFace's output exactly,
// so the comparator shows real algorithm differences, not our bugs.
describe('miniTokenizers vs HuggingFace ground truth', () => {
  for (const word of data.demoWords as string[]) {
    const gt = (data.groundTruth as Record<string, Record<string, string[]>>)[word]

    it(`BPE reproduces HF for "${word}"`, () => {
      expect(bpeEncode(word)).toEqual(gt.bpe)
    })
    it(`WordPiece reproduces HF for "${word}"`, () => {
      expect(wordpieceEncode(word)).toEqual(gt.wordpiece)
    })
    it(`Unigram reproduces HF for "${word}"`, () => {
      expect(unigramEncode(word)).toEqual(gt.unigram)
    })
  }

  it('the three algorithms genuinely disagree on at least one word', () => {
    const disagree = (data.demoWords as string[]).some((w) => {
      const g = (data.groundTruth as Record<string, Record<string, string[]>>)[w]
      const join = (a: string[]) => a.join('|')
      return new Set([join(g.bpe), join(g.wordpiece), join(g.unigram)]).size > 1
    })
    expect(disagree).toBe(true)
  })
})
