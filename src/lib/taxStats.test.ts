import { describe, it, expect } from 'vitest'
import { tokenStats, allStats } from './taxStats'
import { countTokens } from './tokenize'
import { UDHR_ARTICLE1 } from './data/udhr'

describe('taxStats', () => {
  it('English is the baseline with ratio exactly 1', async () => {
    expect((await tokenStats('en', 'cl100k')).ratioVsEnglish).toBe(1)
  })

  it('token count matches the core tokenizer for that language text', async () => {
    const ko = UDHR_ARTICLE1.find((l) => l.code === 'ko')!
    expect((await tokenStats('ko', 'cl100k')).tokens).toBe(
      await countTokens(ko.text, 'cl100k'),
    )
  })

  it('counts characters by code point, not UTF-16 units', async () => {
    // Chinese is far fewer characters than English for the same meaning.
    const stats = await tokenStats('zh-Hans', 'cl100k')
    const zh = UDHR_ARTICLE1.find((l) => l.code === 'zh-Hans')!
    expect(stats.chars).toBe([...zh.text].length)
  })

  it('non-English languages cost more tokens than English (ratio > 1)', async () => {
    for (const code of ['ko', 'zh-Hans', 'ar', 'ru', 'uk', 'ja']) {
      expect((await tokenStats(code, 'cl100k')).ratioVsEnglish).toBeGreaterThan(1)
    }
  })

  it('o200k (GPT-4o) tokenizes CJK more efficiently than cl100k — the headline improvement', async () => {
    const zh = UDHR_ARTICLE1.find((l) => l.code === 'zh-Hans')!
    expect(await countTokens(zh.text, 'o200k')).toBeLessThan(
      await countTokens(zh.text, 'cl100k'),
    )
  })

  it('allStats returns every language, English first', async () => {
    const stats = await allStats('cl100k')
    expect(stats).toHaveLength(UDHR_ARTICLE1.length)
    expect(stats[0].code).toBe('en')
  })

  it('rejects on an unknown language code', async () => {
    await expect(tokenStats('xx', 'cl100k')).rejects.toThrow()
  })

  it('reports fertility (tokens/word) for space-delimited languages', async () => {
    const en = await tokenStats('en', 'cl100k')
    expect(en.words).toBeGreaterThan(0)
    expect(en.fertility).toBeCloseTo(en.tokens / en.words, 10)
  })

  it('leaves fertility null for non-segmented scripts (Chinese, Japanese, Thai)', async () => {
    for (const code of ['zh-Hans', 'ja', 'th']) {
      expect((await tokenStats(code, 'cl100k')).fertility).toBeNull()
    }
  })
})
