import { describe, it, expect, afterEach } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import CachingSimulator from './CachingSimulator.svelte'
import { MODEL_PRICES } from './data/pricing'
import { liveOverlay } from './data/livePrices.svelte'

const usd = (el: HTMLElement) => Number(el.getAttribute('data-usd'))

describe('CachingSimulator (§8 companion)', () => {
  it('shows a naive and a cached cost, with caching cheaper by default', () => {
    const { getByTestId } = render(CachingSimulator)
    const dollars = (id: string) => Number(getByTestId(id).textContent!.replace(/[^0-9.]/g, ''))
    expect(dollars('cache-cached')).toBeLessThan(dollars('cache-naive'))
    expect(getByTestId('cache-saved').textContent).toMatch(/\d+%/)
  })

  it('savings collapse toward zero when the prompt is used only once', async () => {
    const { getByTestId } = render(CachingSimulator)
    const pct = () => Number(getByTestId('cache-saved').textContent!.replace(/[^0-9]/g, ''))
    const many = pct() // default 200 requests → large savings
    await fireEvent.input(getByTestId('cache-requests'), { target: { value: '1' } })
    await waitFor(() => expect(pct()).toBeLessThan(many))
  })

  it('treats cleared numeric inputs as zero without showing an invalid cost', async () => {
    const { getByTestId, container } = render(CachingSimulator)
    const inputs = container.querySelectorAll<HTMLInputElement>('input[type="number"]')
    await fireEvent.input(inputs[0], { target: { value: '' } })
    await fireEvent.input(inputs[1], { target: { value: '' } })
    await waitFor(() => {
      expect(getByTestId('cache-naive')).toHaveTextContent('$0.00')
      expect(getByTestId('cache-cached')).toHaveTextContent('$0.00')
      expect(getByTestId('cache-saved')).toHaveTextContent('0%')
    })
  })

  it('explains the cache-read discount and the tokenization-defines-cache point', () => {
    const { container, getByTestId } = render(CachingSimulator)
    const allText = container.textContent ?? ''
    expect(allText).toContain('0.1 times input')
    expect(allText).toContain('0.05 times')
    expect(getByTestId('cache-note')).toHaveTextContent('each later miss, caused by an expired entry or a changed prefix, writes it again')
    expect(allText).toMatch(/exact token sequence/i)
  })

  it('uses explicit model rates and the default 80% hit rate', async () => {
    const { getByTestId } = render(CachingSimulator)
    expect((getByTestId('cache-hit-rate') as HTMLInputElement).value).toBe('80')
    const before = usd(getByTestId('cache-cached'))
    const claude = MODEL_PRICES.find((m) => m.id === 'claude-opus-5-5')!
    await fireEvent.change(getByTestId('cache-model'), { target: { value: claude.id } })
    await waitFor(() => expect(usd(getByTestId('cache-cached'))).not.toBe(before))
  })

  it('loses the discount below the model minimum', async () => {
    const { getByTestId } = render(CachingSimulator)
    await fireEvent.input(getByTestId('cache-prefix'), { target: { value: '100' } })
    await waitFor(() => expect(usd(getByTestId('cache-cached'))).toBe(usd(getByTestId('cache-naive'))))
    expect(getByTestId('cache-eligibility')).toHaveTextContent('no cache discount')
  })

  // Pass 11: rules follow the 2026-12-08 lineup (pricing.md P2-4, P3-1; facts F4).
  it('names the current models and both OpenAI cache lifetimes', () => {
    const text = render(CachingSimulator).container.textContent ?? ''
    expect(text).toContain('0.025 times on Fable 5.2')
    expect(text).toContain('512 tokens on Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5')
    expect(text).toContain('The Gemini 4 models support implicit caching only; they and 3.8 Flash have a 4,096-token minimum.')
    expect(text).toContain('at least 30 minutes')
    expect(text).toContain('12-hour')
    expect(text).not.toMatch(/Argon|Fable 5\.1/)
  })

  it('offers every row with a cache price, the new Gemini rows included', () => {
    const { getByTestId } = render(CachingSimulator)
    const options = [...getByTestId('cache-model').querySelectorAll('option')].map((o) => o.value)
    expect(options).toEqual(MODEL_PRICES.filter((m) => m.cachedInputPerM != null).map((m) => m.id))
    expect(options).toContain('gemini-4-hydrogen')
  })

  // Technical review P1-3: the simulator ignored the live rates.
  it('prices through the same live overlay as the table', async () => {
    const { getByTestId } = render(CachingSimulator)
    await fireEvent.change(getByTestId('cache-model'), { target: { value: 'gpt-4o' } })
    const snapshotNaive = usd(getByTestId('cache-naive'))
    liveOverlay.prices = { 'gpt-4o': { inputPerM: 5, outputPerM: 20 } }
    try {
      await waitFor(() => expect(usd(getByTestId('cache-naive'))).toBeCloseTo(snapshotNaive * 2))
    } finally {
      liveOverlay.prices = null
    }
  })

  // technical P3-4: when caching costs more, the result says so instead of
  // "Saved -25%" (Sonnet 4.6: writes cost 1.25x input and nothing is reused).
  it('says "Costs more" rather than a negative saving', async () => {
    const { getByTestId } = render(CachingSimulator)
    await fireEvent.change(getByTestId('cache-model'), { target: { value: 'claude-sonnet-4-6' } })
    await fireEvent.input(getByTestId('cache-prefix'), { target: { value: '10000' } })
    await fireEvent.input(getByTestId('cache-unique'), { target: { value: '100' } })
    await fireEvent.input(getByTestId('cache-requests'), { target: { value: '2' } })
    await fireEvent.input(getByTestId('cache-hit-rate'), { target: { value: '0' } })
    await waitFor(() => expect(usd(getByTestId('cache-cached'))).toBeGreaterThan(usd(getByTestId('cache-naive'))))
    expect(getByTestId('cache-saved-label')).toHaveTextContent('Costs more')
    expect(getByTestId('cache-saved').textContent).toMatch(/^\d+%$/)
  })

  // a11y P2-4: the result is announced after an edit.
  it('announces both costs and the saving after an edit', async () => {
    const { getByTestId, getByRole } = render(CachingSimulator)
    await fireEvent.input(getByTestId('cache-requests'), { target: { value: '50' } })
    await waitFor(
      () => expect(getByRole('status').textContent).toMatch(/^Without caching \$[\d.,]+, with caching \$[\d.,]+, saved \d+%$/),
      { timeout: 4000 },
    )
  })
})
