import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/svelte'
import FieldGuide from './FieldGuide.svelte'
import { MODEL_PRICES } from './data/pricing'

describe('FieldGuide (§10)', () => {
  it('renders a substantive checklist', () => {
    const { getByTestId } = render(FieldGuide)
    const list = getByTestId('field-guide-list')
    const rules = list.querySelectorAll('[data-testid^="rule-"]')
    expect(rules.length).toBeGreaterThanOrEqual(5)
  })

  it('covers the essay’s main practical levers', () => {
    const { getByTestId } = render(FieldGuide)
    const text = getByTestId('field-guide-list').textContent ?? ''
    for (const lever of ['cache', 'Compact', 'non-English', 'output', 'token-count endpoint']) {
      expect(text).toContain(lever)
    }
  })

  it('ends on the last rule, not on a closing aphorism', () => {
    const { getByTestId } = render(FieldGuide)
    const list = getByTestId('field-guide-list')
    const rules = list.querySelectorAll('[data-testid^="rule-"]')
    expect(list.lastElementChild?.lastElementChild).toBe(rules[rules.length - 1])
    expect(list.textContent).not.toMatch(/map is not the territory|Read the map/)
  })

  it('names Khmer and Amharic, not Vietnamese, as the high-multiplier languages', () => {
    // Vietnamese read 3.4x only because the shipped passage was not NFC
    // (pass-11 facts F1); in NFC it is about 1.5x on o200k.
    const { getByTestId } = render(FieldGuide)
    const text = getByTestId('field-guide-list').textContent ?? ''
    expect(text).toMatch(/Khmer/)
    expect(text).toMatch(/Amharic/)
    expect(text).not.toMatch(/Vietnamese/)
  })

  it('names a counting route for every provider, OpenAI included', () => {
    const { getByTestId } = render(FieldGuide)
    const first = getByTestId('rule-0').textContent ?? ''
    expect(first).toMatch(/OpenAI/)
    expect(first).toMatch(/Anthropic/)
    expect(first).toMatch(/Google/)
  })

  it('quotes the §8 input-price spread from the pricing data', () => {
    const rates = MODEL_PRICES.map((m) => m.inputPerM)
    const spread = Math.round(Math.max(...rates) / Math.min(...rates))
    const { getByTestId } = render(FieldGuide)
    expect(getByTestId('rule-2').textContent).toContain(`span ${spread}×`)
  })

  it('every rule carries a section cross-reference', () => {
    const { getByTestId } = render(FieldGuide)
    const rules = [...getByTestId('field-guide-list').querySelectorAll('[data-testid^="rule-"]')]
    for (const rule of rules) {
      expect(rule.textContent).toMatch(/§\d+/)
    }
  })
})
