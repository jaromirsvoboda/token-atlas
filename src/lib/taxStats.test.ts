import { describe, it, expect } from 'vitest'
import { tokenStats, allStats } from './taxStats'
import { countTokens } from './tokenize'
import { UDHR_ARTICLE1 } from './data/udhr'

describe('taxStats', () => {
  it('English is the baseline with ratio exactly 1', () => {
    expect(tokenStats('en', 'cl100k').ratioVsEnglish).toBe(1)
  })

  it('token count matches the core tokenizer for that language text', () => {
    const ko = UDHR_ARTICLE1.find((l) => l.code === 'ko')!
    expect(tokenStats('ko', 'cl100k').tokens).toBe(countTokens(ko.text, 'cl100k'))
  })

  it('counts characters by code point, not UTF-16 units', () => {
    // Chinese is far fewer characters than English for the same meaning.
    const stats = tokenStats('zh-Hans', 'cl100k')
    const zh = UDHR_ARTICLE1.find((l) => l.code === 'zh-Hans')!
    expect(stats.chars).toBe([...zh.text].length)
  })

  it('non-English languages cost more tokens than English (ratio > 1)', () => {
    for (const code of ['ko', 'zh-Hans', 'ar', 'ru', 'uk', 'ja']) {
      expect(tokenStats(code, 'cl100k').ratioVsEnglish).toBeGreaterThan(1)
    }
  })

  it('o200k (GPT-4o) tokenizes CJK more efficiently than cl100k — the headline improvement', () => {
    const zh = UDHR_ARTICLE1.find((l) => l.code === 'zh-Hans')!
    expect(countTokens(zh.text, 'o200k')).toBeLessThan(countTokens(zh.text, 'cl100k'))
  })

  it('allStats returns every language, English first', () => {
    const stats = allStats('cl100k')
    expect(stats).toHaveLength(UDHR_ARTICLE1.length)
    expect(stats[0].code).toBe('en')
  })

  it('throws on an unknown language code', () => {
    expect(() => tokenStats('xx', 'cl100k')).toThrow()
  })
})
