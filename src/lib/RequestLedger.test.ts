import { describe, it, expect, afterEach } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import RequestLedger from './RequestLedger.svelte'
import CostCalculator from './CostCalculator.svelte'
import StructuredTax from './StructuredTax.svelte'
import CachingSimulator from './CachingSimulator.svelte'
import CostReference from './CostReference.svelte'
import { liveOverlay } from './data/livePrices.svelte'
import { MODEL_PRICES } from './data/pricing'

describe('RequestLedger', () => {
  afterEach(() => {
    liveOverlay.prices = null
  })

  it('prices the complete editable request and follows calculator text', async () => {
    const { getByTestId } = render(RequestLedger)
    await waitFor(() => expect(Number(getByTestId('ledger-user-tokens').textContent)).toBeGreaterThan(0))
    const before = getByTestId('ledger-total-tokens').textContent
    await fireEvent.input(getByTestId('ledger-tools'), { target: { value: '2200' } })
    await waitFor(() => expect(getByTestId('ledger-total-tokens').textContent).not.toBe(before))
    window.dispatchEvent(new CustomEvent('atlas-cost-text', { detail: 'hello' }))
    await waitFor(() => expect(getByTestId('ledger-user-tokens')).toHaveTextContent('1'))
  })

  it('uses verified Sonnet tool prompt counts only while tools are supplied', async () => {
    const { getByTestId, container } = render(RequestLedger)
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: 'claude-sonnet-4-6' } })
    await waitFor(() => expect(container.querySelector('.slice-2')?.getAttribute('title')).toContain('497 tokens'))
    await fireEvent.change(getByTestId('ledger-tool-choice'), { target: { value: 'any' } })
    await waitFor(() => expect(container.querySelector('.slice-2')?.getAttribute('title')).toContain('589 tokens'))
    await fireEvent.input(getByTestId('ledger-tools'), { target: { value: '0' } })
    await waitFor(() => expect(container.querySelector('.slice-2')?.getAttribute('title')).toContain('0 tokens'))
  })

  // Technical review P2-2: the ledger agreed with the table for o200k models only.
  it('counts the message with the selected model’s own tokenizer', async () => {
    const { getByTestId, container } = render(RequestLedger)
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: 'gpt-3.5-turbo' } })
    // Default text: 30 cl100k tokens against 20 o200k (facts.md #52; technical P2-2).
    await waitFor(() => expect(getByTestId('ledger-user-tokens')).toHaveTextContent('30'))
    expect(container.textContent).toContain('User message (cl100k_base)')
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: 'claude-opus-5-5' } })
    await waitFor(() => expect(getByTestId('ledger-user-tokens')).toHaveTextContent('20'))
    expect(container.textContent).toContain('User message (o200k estimate)')
  })

  // Technical review P1-3: the ledger priced from the snapshot while the
  // table above used the live rates.
  it('prices through the same live overlay as the table', async () => {
    const opus = MODEL_PRICES.find((m) => m.id === 'claude-opus-5-5')!
    liveOverlay.prices = { [opus.id]: { inputPerM: opus.inputPerM * 2, outputPerM: opus.outputPerM * 2 } }
    const { getByTestId } = render(RequestLedger)
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: opus.id } })
    await waitFor(() => expect(Number(getByTestId('ledger-user-tokens').textContent)).toBeGreaterThan(0))
    const input = Number(getByTestId('ledger-total-usd').getAttribute('data-input-tokens'))
    // Defaults: 1,500 reserved output tokens.
    expect(Number(getByTestId('ledger-total-usd').getAttribute('data-usd'))).toBeCloseTo(
      (input * opus.inputPerM * 2 + 1500 * opus.outputPerM * 2) / 1e6,
    )
  })

  it('gives an exact count route for each provider, OpenAI included', () => {
    const text = render(CostReference).container.textContent ?? ''
    expect(text).toContain('POST /v1/responses/input_tokens')
    expect(text).toContain('POST /v1/messages/count_tokens')
    expect(text).toContain('count_tokens call')
    // Editor-in-chief P2-2: say whether the ~30% is applied to the Claude rows.
    expect(text).toMatch(/approximately 30%[^.]*\.[^.]*not apply it/)
  })
})

// Pass 11 decision 1: §8 states each of these once, in "How to count exactly"
// (since wave 3 a table in the reference panel, CostReference).
// Rendered text only; tooltips may repeat a short form.
describe('§8 states each counting caveat once', () => {
  it('across the calculator, ledger, formatting and caching widgets and the reference panel', async () => {
    const text = [CostCalculator, RequestLedger, StructuredTax, CachingSimulator]
      .map((c) => render(c).container.textContent ?? '')
      .concat(render(CostReference).container.textContent ?? '')
      .join('\n')
    const count = (re: RegExp) => text.match(re)?.length ?? 0
    expect(count(/30%/g)).toBe(1)
    expect(count(/Gemma/g)).toBe(1)
    expect(count(/\/v1\/messages\/count_tokens/g)).toBe(1)
    expect(count(/\/v1\/responses\/input_tokens/g)).toBe(1)
    // Let the calculator's debounced URL sync (300 ms) fire before teardown.
    await new Promise((resolve) => setTimeout(resolve, 400))
  })

  // a11y P2-10 / design P2-10: the bar is decoration; the table below is the
  // chart's key, one swatch per part, and the thin bar is named and spoken.
  it('keys the bar to the table and hides the bar itself from screen readers', () => {
    const { container, getByRole, getAllByRole } = render(RequestLedger)
    const stack = container.querySelector('.stack')!
    expect(stack).toHaveAttribute('aria-hidden', 'true')
    expect(stack).not.toHaveAttribute('role')
    const slices = stack.querySelectorAll('.slice')
    const table = getByRole('table')
    expect(table.querySelector('caption')?.textContent).toMatch(/request/i)
    const heads = getAllByRole('rowheader')
    expect(heads).toHaveLength(slices.length)
    heads.forEach((th, i) => {
      const swatch = th.querySelector('.swatch')
      expect(swatch, `row ${i} has no swatch`).not.toBeNull()
      expect(swatch).toHaveClass(`slice-${i}`)
      expect(swatch).toHaveAttribute('aria-hidden', 'true')
      expect(slices[i]).toHaveClass(`slice-${i}`)
    })
  })

  it('names the context-window bar and speaks its value in tokens', async () => {
    const { getByRole, getByTestId } = render(RequestLedger)
    const bar = getByRole('progressbar', { name: 'Share of the context window' })
    await fireEvent.change(getByTestId('ledger-window'), { target: { value: '200000' } })
    await waitFor(() => expect(bar.getAttribute('aria-valuetext')).toMatch(/^[\d,]+ of 200,000 tokens$/))
  })
})
