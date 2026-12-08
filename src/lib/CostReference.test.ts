import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/svelte'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import CostReference from './CostReference.svelte'
import { PRICE_SNAPSHOT } from './data/pricing'

const HERE = dirname(fileURLToPath(import.meta.url))

// Pass 11 wave 3 (re-grade: §8 reaches A only with its reference blocks set
// apart): the counting and caching rules live in one cartouche after the
// essay text of §8, as two tables.
describe('CostReference (§8 reference panel)', () => {
  it('is one cartouche with a counting table and a caching table, each captioned', () => {
    const { getByTestId } = render(CostReference)
    const panel = getByTestId('cost-reference')
    expect(panel.classList.contains('cartouche')).toBe(true)
    expect(getByTestId('count-reference').querySelector('caption')?.textContent).toBe('How to count exactly')
    expect(getByTestId('cache-reference').querySelector('caption')?.textContent).toBe('Prompt caching rules')
    // One row header per provider (OpenAI has two caching rows).
    const rows = (id: string) =>
      [...getByTestId(id).querySelectorAll('tbody th[scope="row"]')].map((th) => th.textContent)
    expect(rows('count-reference')).toEqual(['OpenAI', 'Anthropic', 'Google'])
    expect(rows('cache-reference')).toHaveLength(4)
  })

  it('sits after the essay text of §8, last in the section', () => {
    const app = readFileSync(join(HERE, '../App.svelte'), 'utf8')
    const section = app.slice(app.indexOf('id="cost"'), app.indexOf('</section>', app.indexOf('id="cost"')))
    expect(section.indexOf('<CostReference />')).toBeGreaterThan(section.indexOf('<CachingSimulator />'))
    expect(section.trim().endsWith('<CostReference />')).toBe(true)
  })

  // Moved from CachingSimulator.test.ts with the provider paragraphs.
  it('names the current models and both OpenAI cache lifetimes', () => {
    const text = render(CostReference).getByTestId('cache-reference').textContent ?? ''
    expect(text).toContain('512 tokens on Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5; 1,024 on Sonnet 4.6')
    expect(text).toContain('4,096 tokens on the Gemini 4 models and 3.8 Flash')
    expect(text).toContain('The Gemini 4 models support implicit caching only')
    expect(text).toContain('At least 30 minutes')
    expect(text).toContain('12-hour')
    expect(text).toContain('we assume 1,024 tokens')
    expect(text).not.toMatch(/Argon|Fable 5\.1/)
  })

  // The read percentages are typed into the table; the price data is the
  // authority. A price refresh that changes a cache-read rate fails here.
  it('states cache-read percentages that match the price data', () => {
    const text = render(CostReference).getByTestId('cache-reference').textContent ?? ''
    const pct = (id: string) => {
      const m = PRICE_SNAPSHOT.find((r) => r.id === id)!
      return Math.round((m.cachedInputPerM! / m.inputPerM) * 1000) / 10
    }
    expect([pct('gpt-6.2-astra'), pct('gpt-6.2-sol'), pct('gpt-6-luna')]).toEqual([5, 5, 10])
    expect(text).toContain('5% of input on GPT-6.2 Astra and Sol, 10% on GPT-6 Luna')
    expect([pct('gpt-5.5'), pct('gpt-5.4-mini'), pct('gpt-4o')]).toEqual([10, 10, 50])
    expect(text).toContain('10% of input; 50% on GPT-4o (legacy)')
    expect([pct('claude-haiku-5-5'), pct('claude-sonnet-4-6')]).toEqual([10, 10])
    expect([pct('claude-opus-5-5'), pct('claude-sonnet-5-5'), pct('claude-fable-5-2')]).toEqual([5, 5, 2.5])
    expect(text).toContain('10% of input; 5% on Opus 5.5 and Sonnet 5.5; 2.5% on Fable 5.2')
    const gemini4 = PRICE_SNAPSHOT.filter((r) => r.name.startsWith('Gemini 4')).map((r) => pct(r.id))
    expect(gemini4.length).toBeGreaterThan(0)
    expect(new Set(gemini4)).toEqual(new Set([5]))
    expect([pct('gemini-3.8-flash'), pct('gemini-3.5-flash-lite')]).toEqual([10, 10])
    expect(text).toContain('5% of input on the Gemini 4 models, 10% on 3.8 Flash and 3.5 Flash-Lite')
  })

  it('keeps every source link of the paragraphs it replaced', () => {
    const hrefs = [...render(CostReference).container.querySelectorAll('a')].map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual([
      'https://developers.openai.com/api/docs/guides/token-counting',
      'https://developers.openai.com/api/reference/resources/responses',
      'https://platform.claude.com/docs/en/build-with-claude/token-counting',
      'https://aistudio.google.com/docs/tokens',
      'https://github.com/googleapis/python-genai/blob/main/google/genai/_local_tokenizer_loader.py',
      'https://developers.openai.com/api/docs/guides/prompt-caching',
      'https://platform.claude.com/docs/en/build-with-claude/prompt-caching',
      'https://aistudio.google.com/docs/caching',
      'https://aistudio.google.com/docs/pricing',
    ])
  })
})
