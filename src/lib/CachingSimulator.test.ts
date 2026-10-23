import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import CachingSimulator from './CachingSimulator.svelte'
import { MODEL_PRICES } from './data/pricing'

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
    expect(getByTestId('cache-note')).toHaveTextContent('Each later miss, caused by an expired entry or a changed prefix, writes it again')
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
})
