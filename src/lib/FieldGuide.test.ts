import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/svelte'
import FieldGuide from './FieldGuide.svelte'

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
    for (const lever of ['cache', 'Compact', 'non-English', 'output', 'count_tokens']) {
      expect(text).toContain(lever)
    }
  })

  it('every rule carries a section cross-reference', () => {
    const { getByTestId } = render(FieldGuide)
    const rules = [...getByTestId('field-guide-list').querySelectorAll('[data-testid^="rule-"]')]
    for (const rule of rules) {
      expect(rule.textContent).toMatch(/§\d+/)
    }
  })
})
