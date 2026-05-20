import { describe, it, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/svelte'
import MultilingualTax from './MultilingualTax.svelte'

describe('MultilingualTax (§5)', () => {
  it('renders the passage tokenized and shows a token count', () => {
    const { getByTestId } = render(MultilingualTax)
    expect(getByTestId('tokenized')).toBeInTheDocument()
    expect(Number(getByTestId('tax-tokens').textContent)).toBeGreaterThan(0)
  })

  it('shows a cost multiplier formatted with × for the default language', () => {
    const { getByTestId } = render(MultilingualTax)
    expect(getByTestId('tax-ratio').textContent).toMatch(/[\d.]+×/)
  })

  it('updates the stats when the language changes', async () => {
    const { getByTestId } = render(MultilingualTax)
    const before = getByTestId('tax-tokens').textContent
    await fireEvent.click(getByTestId('lang-zh-Hans'))
    expect(getByTestId('tax-tokens').textContent).not.toBe(before)
  })

  it('shows English at the 1.0× baseline (no tax)', async () => {
    const { getByTestId } = render(MultilingualTax)
    await fireEvent.click(getByTestId('lang-en'))
    expect(getByTestId('tax-ratio').textContent).toContain('1.0×')
  })

  it('switching to GPT-4o (o200k) lowers the Chinese token cost — the headline improvement', async () => {
    const { getByTestId } = render(MultilingualTax)
    await fireEvent.click(getByTestId('lang-zh-Hans'))
    const cl100k = Number(getByTestId('tax-tokens').textContent)
    await fireEvent.click(getByTestId('enc-o200k'))
    expect(Number(getByTestId('tax-tokens').textContent)).toBeLessThan(cl100k)
  })
})
