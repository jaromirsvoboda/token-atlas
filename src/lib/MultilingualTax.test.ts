import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import MultilingualTax from './MultilingualTax.svelte'
import { countTokens } from './tokenize'
import { UDHR_ARTICLE1 } from './data/udhr'

const zhText = UDHR_ARTICLE1.find((l) => l.code === 'zh-Hans')!.text

describe('MultilingualTax (§5)', () => {
  it('renders the passage tokenized and shows a token count', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    expect(getByTestId('tokenized')).toBeInTheDocument()
    const tokensEl = await findByTestId('tax-tokens')
    expect(Number(tokensEl.textContent)).toBeGreaterThan(0)
  })

  it('shows a cost multiplier formatted with × for the default language', async () => {
    const { findByTestId } = render(MultilingualTax)
    expect((await findByTestId('tax-ratio')).textContent).toMatch(/[\d.]+×/)
  })

  it('updates the stats when the language changes', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    const before = (await findByTestId('tax-tokens')).textContent
    await fireEvent.click(getByTestId('lang-zh-Hans'))
    await fireEvent.click(getByTestId('enc-cl100k'))
    await waitFor(() =>
      expect(getByTestId('tax-tokens').textContent).not.toBe(before),
    )
  })

  it('orders the language buttons by token cost vs English (cheapest first)', async () => {
    const { container } = render(MultilingualTax)
    // Wait until the ranking has been computed (buttons gain a data-ratio).
    await waitFor(() => {
      const rated = container.querySelectorAll('button[data-testid^="lang-"][data-ratio]')
      expect(rated.length).toBeGreaterThanOrEqual(40)
    })
    const ratios = [...container.querySelectorAll('button[data-testid^="lang-"]')].map(
      (b) => Number(b.getAttribute('data-ratio')),
    )
    const sorted = [...ratios].sort((a, b) => a - b)
    expect(ratios).toEqual(sorted) // already in ascending cost order
  })

  it('lets you pick one of the newly-added languages (Czech)', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    const before = (await findByTestId('tax-tokens')).textContent
    await fireEvent.click(getByTestId('lang-cs'))
    await waitFor(() =>
      expect(getByTestId('tax-tokens').textContent).not.toBe(before),
    )
  })

  it('shows a context-window readout for a non-English language', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    await findByTestId('tax-tokens')
    await fireEvent.click(getByTestId('lang-cs')) // Czech (space-delimited)
    const win = await findByTestId('tax-window')
    expect(win.textContent).toMatch(/%/)
    expect(getByTestId('tax-fertility').textContent).toMatch(/tokens\/word/)
  })

  it('shows English at the 1.0× baseline (no tax)', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    await findByTestId('tax-ratio')
    await fireEvent.click(getByTestId('lang-en'))
    await waitFor(() =>
      expect(getByTestId('tax-ratio').textContent).toContain('1.0×'),
    )
  })

  it('switching to GPT-4o (o200k) lowers the Chinese token cost — the headline improvement', async () => {
    const cl100kCount = await countTokens(zhText, 'cl100k')
    const o200kCount = await countTokens(zhText, 'o200k')
    expect(o200kCount).toBeLessThan(cl100kCount) // sanity: the improvement is real

    const { getByTestId, findByTestId } = render(MultilingualTax)
    await findByTestId('tax-tokens')
    await fireEvent.click(getByTestId('lang-zh-Hans'))
    await fireEvent.click(getByTestId('enc-cl100k'))
    await waitFor(() =>
      expect(getByTestId('tax-tokens').textContent).toBe(String(cl100kCount)),
    )
    await fireEvent.click(getByTestId('enc-o200k'))
    await waitFor(() =>
      expect(getByTestId('tax-tokens').textContent).toBe(String(o200kCount)),
    )
  })

  it('sets the passage direction from the selected script', async () => {
    const { container, getByTestId } = render(MultilingualTax)
    const passage = container.querySelector('.passage')!
    for (const code of ['ar', 'he', 'fa', 'ur']) {
      await fireEvent.click(getByTestId(`lang-${code}`))
      expect(passage).toHaveAttribute('dir', 'rtl')
    }
    await fireEvent.click(getByTestId('lang-en'))
    expect(passage).toHaveAttribute('dir', 'ltr')
  })
})
