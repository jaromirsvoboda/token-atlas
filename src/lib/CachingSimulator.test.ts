import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import CachingSimulator from './CachingSimulator.svelte'

describe('CachingSimulator (§7 companion)', () => {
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
    // Lede lives above the controls; cache-note lives below. The lede now
    // carries the per-provider discount range (~10% on Anthropic / newer
    // OpenAI; 50% on GPT-4o); the note explains cache mechanics. Test both
    // pieces in their actual locations, but assert the rates against the
    // whole component so a future re-shuffle doesn't break the test.
    const allText = container.textContent ?? ''
    expect(allText).toMatch(/10%|0\.1/) // ~10% on Anthropic / newer OpenAI (90% off)
    expect(allText).toMatch(/50%|0\.5/) // 50% on GPT-4o, the example rate
    const note = getByTestId('cache-note').textContent ?? ''
    expect(note).toMatch(/cache key|tokeniz/i)
  })
})
