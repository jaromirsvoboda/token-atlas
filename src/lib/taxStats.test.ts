import { describe, it, expect } from 'vitest'
import { tokenStats, allStats, O200K_BAND } from './taxStats'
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

  // Amharic separates words with the Ethiopic wordspace (U+1361), not spaces.
  // Splitting on whitespace alone counted the passage as one word and showed
  // 206 tokens/word.
  it('counts Amharic words at the Ethiopic wordspace', async () => {
    const am = await tokenStats('am', 'o200k')
    expect(am.words).toBe(20)
    expect(am.fertility).toBeCloseTo(am.tokens / 20, 10)
  })

  it('leaves fertility null for non-segmented scripts (Chinese, Japanese, Thai)', async () => {
    for (const code of ['zh-Hans', 'ja', 'th']) {
      expect((await tokenStats(code, 'cl100k')).fertility).toBeNull()
    }
  })
})

// The §7 prose (App.svelte lede, MultilingualTax.svelte) quotes these figures as
// literals. If the data or a tokenizer changes, this fails: update the prose
// and the claims ledger (C-103, C-104, C-102, C-133) together with the numbers here.
describe('figures quoted in the §7 prose', () => {
  const ratio = async (code: string, enc: 'gpt2' | 'cl100k' | 'o200k') =>
    (await tokenStats(code, enc)).ratioVsEnglish.toFixed(1)

  it('GPT-4o: all 39 translations cost more than English; O200K_BAND of them 1.2 to 1.9 times, as displayed', async () => {
    const all = await allStats('o200k')
    const english = all.find((s) => s.code === 'en')!
    const others = all.filter((s) => s.code !== 'en')
    expect(others).toHaveLength(39)
    expect(others.every((s) => s.tokens > english.tokens)).toBe(true)
    // Same rounding as the button labels (toFixed(1)); taxBand.test.ts checks
    // the rendered labels themselves.
    const shown = (s: { ratioVsEnglish: number }) => Number(s.ratioVsEnglish.toFixed(1))
    const band = others.filter((s) => shown(s) >= O200K_BAND.low && shown(s) <= O200K_BAND.high)
    expect(band).toHaveLength(O200K_BAND.count)
    expect(O200K_BAND.count).toBe(31)
    const high = others.filter((s) => s.ratioVsEnglish >= 2).map((s) => s.name).sort()
    expect(high).toEqual(['Amharic', 'Greek', 'Japanese', 'Khmer', 'Tamil'])
  })

  it('Khmer 3.5 and Amharic 6.2 times English on GPT-4o', async () => {
    expect(await ratio('km', 'o200k')).toBe('3.5')
    expect(await ratio('am', 'o200k')).toBe('6.2')
  })

  // The §8 lede (App.svelte) hands off from §7 with "Amharic, the most
  // expensive language in §7" on GPT-4o's tokenizer.
  it('Amharic is the most expensive language on GPT-4o', async () => {
    const others = (await allStats('o200k')).filter((s) => s.code !== 'en')
    const top = others.reduce((a, b) => (b.ratioVsEnglish > a.ratioVsEnglish ? b : a))
    expect(top.name).toBe('Amharic')
  })

  it('Hindi: 9.0 on GPT-2, 5.5 on GPT-4, 1.6 on GPT-4o', async () => {
    expect(await ratio('hi', 'gpt2')).toBe('9.0')
    expect(await ratio('hi', 'cl100k')).toBe('5.5')
    expect(await ratio('hi', 'o200k')).toBe('1.6')
  })

  it('Vietnamese: 112 GPT-4o tokens with tone marks apart, 50 in NFC', async () => {
    const vi = UDHR_ARTICLE1.find((l) => l.code === 'vi')!.text
    // The Unicode project's file keeps circumflex, breve and horn on the letter
    // but stores the five tone marks as combining characters; this rebuilds
    // that form from the NFC text (verified byte-identical to the source).
    const TONES = /[\u0300\u0301\u0303\u0309\u0323]/g
    const tonesApart = vi.normalize('NFD').replace(/(\p{L})(\p{M}*)/gu, (_, b, marks) =>
      (b + marks.replace(TONES, '')).normalize('NFC') + (marks.match(TONES) ?? []).join(''),
    )
    expect(await countTokens(vi, 'o200k')).toBe(50)
    expect(await countTokens(tonesApart, 'o200k')).toBe(112)
  })
})
