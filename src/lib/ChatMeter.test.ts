import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import ChatMeter from './ChatMeter.svelte'
import { pricesOn, todayIso } from './data/pricing'
import { liveOverlay } from './data/livePrices.svelte'

const usd = (el: HTMLElement) => Number(el.getAttribute('data-usd'))

// jsdom has no ResizeObserver; the chart binds its width with one.
vi.stubGlobal('ResizeObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
})

describe('ChatMeter (§8)', () => {
  it('renders the defaults: 41,000 chat tokens and 832,000 billed input', () => {
    const { getByTestId } = render(ChatMeter)
    expect(getByTestId('chat-length').textContent).toBe('41,000')
    expect(getByTestId('chat-billed').textContent).toBe('832,000')
  })

  it('offers the current non-legacy rows with a cache price, defaulting to Claude Opus 5.5', () => {
    const { getByTestId } = render(ChatMeter)
    const options = [...getByTestId('chat-model').querySelectorAll('option')].map((o) => o.value)
    expect(options).toEqual(
      pricesOn(todayIso())
        .filter((m) => !m.legacy && m.cachedInputPerM != null)
        .map((m) => m.id),
    )
    expect((getByTestId('chat-model') as HTMLSelectElement).value).toBe('claude-opus-5-5')
  })

  it('prices the defaults at $3.89 without caching and $0.92 with a warm cache', () => {
    const { getByTestId } = render(ChatMeter)
    expect(usd(getByTestId('chat-cost-naive'))).toBeCloseTo(3.888, 6)
    expect(usd(getByTestId('chat-cost-cached'))).toBeCloseTo(0.91984, 6)
    expect(getByTestId('chat-cost-naive').textContent).toBe('$3.89')
    expect(getByTestId('chat-cost-cached').textContent).toBe('$0.92')
  })

  it('costs less with a warm cache than without, for the default model', () => {
    const { getByTestId } = render(ChatMeter)
    expect(usd(getByTestId('chat-cost-cached'))).toBeLessThan(usd(getByTestId('chat-cost-naive')))
  })

  it('updates the figures when the turn count changes', async () => {
    const { getByTestId } = render(ChatMeter)
    await fireEvent.input(getByTestId('chat-turns'), { target: { value: '10' } })
    await waitFor(() => {
      expect(getByTestId('chat-length').textContent).toBe('11,000')
      expect(getByTestId('chat-billed').textContent).toBe('58,000')
    })
  })

  it('clamps the turns to 1 and 200, writing the clamped value back', async () => {
    const { getByTestId } = render(ChatMeter)
    const turns = getByTestId('chat-turns') as HTMLInputElement
    await fireEvent.input(turns, { target: { value: '0' } })
    expect(getByTestId('chat-length').textContent).toBe('2,000')
    await fireEvent.change(turns)
    expect(turns.value).toBe('1')

    await fireEvent.input(turns, { target: { value: '500' } })
    expect(getByTestId('chat-billed').textContent).toBe('20,160,000')
    await fireEvent.change(turns)
    expect(turns.value).toBe('200')
  })

  it('draws both curves and labels them with the end values', () => {
    const { getByTestId, container } = render(ChatMeter)
    const svg = getByTestId('chat-curve').querySelector('svg')!
    expect(svg.getAttribute('role')).toBe('img')
    expect(container.querySelectorAll('polyline')).toHaveLength(2)
    expect(svg.getAttribute('aria-label')).toContain('41,000')
    expect(svg.getAttribute('aria-label')).toContain('832,000')
    const caption = getByTestId('chat-curve').querySelector('figcaption')!.textContent!
    expect(caption).toContain('Dashed: tokens in the chat.')
    expect(caption).toContain('Solid: input tokens billed so far.')
    expect(caption).toContain('By turn 40 you have paid for 20.3× the chat’s length.')
  })

  it('shows and pins the exact token totals at a plotted turn', async () => {
    const { getByTestId, queryByTestId } = render(ChatMeter)
    const figure = getByTestId('chat-curve')
    const column = getByTestId('chatmeter-hit-10')

    await fireEvent.pointerEnter(column)
    const tip = getByTestId('chatmeter-tip')
    expect(tip).toHaveTextContent('Turn 10')
    expect(tip).toHaveTextContent('Chat length: 11,000 tokens')
    expect(tip).toHaveTextContent('Input billed so far: 58,000 tokens')
    expect(figure.querySelector('.guide')).toBeInTheDocument()
    await fireEvent.pointerLeave(figure)
    expect(queryByTestId('chatmeter-tip')).toBeNull()

    await fireEvent.pointerEnter(column, { pointerType: 'touch' })
    expect(queryByTestId('chatmeter-tip')).toBeNull()
    await fireEvent.click(column)
    await fireEvent.pointerLeave(figure)
    expect(getByTestId('chatmeter-tip')).toHaveTextContent('Turn 10')
    await fireEvent.click(column)
    expect(queryByTestId('chatmeter-tip')).toBeNull()
    expect(figure.querySelector('.guide')).toBeNull()
  })

  it('uses the sampled turns for longer chats', async () => {
    const { getByTestId, queryByTestId } = render(ChatMeter)
    await fireEvent.input(getByTestId('chat-turns'), { target: { value: '200' } })
    expect(queryByTestId('chatmeter-hit-6')).toBeNull()
    await fireEvent.pointerEnter(getByTestId('chatmeter-hit-7'))
    const tip = getByTestId('chatmeter-tip')
    expect(tip).toHaveTextContent('Turn 7')
    expect(tip).toHaveTextContent('Chat length: 8,000 tokens')
    expect(tip).toHaveTextContent('Input billed so far: 30,100 tokens')
  })

  it('scales and clamps the readout inside a narrower figure', async () => {
    const width = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(280)
    const tipWidth = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(200)
    const tipHeight = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(56)
    try {
      const { getByTestId } = render(ChatMeter)
      await fireEvent.pointerEnter(getByTestId('chatmeter-hit-40'))
      const tip = getByTestId('chatmeter-tip')
      expect(tip.style.left).toBe('79px')
      expect(tip).not.toHaveClass('above')
      // The tip goes below the lower of the two marks, in rendered pixels.
      const figure = getByTestId('chat-curve')
      const cy = Number(figure.querySelector('circle.length')!.getAttribute('cy'))
      expect(parseFloat(tip.style.top)).toBeCloseTo(cy * 280 / 300 + 4)
    } finally {
      width.mockRestore()
      tipWidth.mockRestore()
      tipHeight.mockRestore()
    }
  })

  it('shows the long-context note only when a prompt passes 200,000 tokens', async () => {
    const { getByTestId, queryByTestId } = render(ChatMeter)
    expect(queryByTestId('chat-long-note')).toBeNull()
    await fireEvent.input(getByTestId('chat-turns'), { target: { value: '200' } })
    expect(getByTestId('chat-long-note').textContent).toBe(
      'Past 200,000 tokens per request, several models charge a higher long-context rate or refuse the request; the meter prices every turn at the base rate.',
    )
    await fireEvent.input(getByTestId('chat-turns'), { target: { value: '199' } })
    expect(queryByTestId('chat-long-note')).toBeNull()
  })

  it('hides the paid-for sentence when the ratio is below 1 and labels each cost', async () => {
    const { getByTestId, container } = render(ChatMeter)
    const lbls = [...container.querySelectorAll('.lbl')].map((e) => e.textContent)
    expect(lbls).toContain('Cost, no cache')
    expect(lbls).toContain('Cost, warm cache')
    await fireEvent.input(getByTestId('chat-turns'), { target: { value: '1' } })
    expect(getByTestId('chat-curve').querySelector('figcaption')!.textContent).not.toContain('paid for')
  })

  it('labels the y axis compactly', () => {
    const { getByTestId } = render(ChatMeter)
    expect(getByTestId('chat-curve').querySelector('svg')!.textContent).toContain('832K')
  })

  it('states the last turn warm versus cold, and the first turn', () => {
    const { getByTestId } = render(ChatMeter)
    expect(getByTestId('chat-turn-line').textContent).toBe(
      'Turn 40 alone costs $0.03 with a warm cache and $0.22 after the cache has expired; turn 1 cost $0.02.',
    )
  })

  it('announces the figures after an edit', async () => {
    const { getByTestId, getByRole } = render(ChatMeter)
    await fireEvent.input(getByTestId('chat-turns'), { target: { value: '10' } })
    await waitFor(
      () =>
        expect(getByRole('status').textContent).toBe(
          'Over 10 turns the chat reaches 11,000 tokens and bills 58,000: $0.37 without caching, $0.20 with a warm cache.',
        ),
      { timeout: 4000 },
    )
  })

  it('re-prices through the same live overlay as the table', async () => {
    const { getByTestId } = render(ChatMeter)
    const before = usd(getByTestId('chat-cost-naive'))
    liveOverlay.prices = { 'claude-opus-5-5': { inputPerM: 8, outputPerM: 40 } }
    try {
      await waitFor(() => expect(usd(getByTestId('chat-cost-naive'))).toBeCloseTo(before * 2))
    } finally {
      liveOverlay.prices = null
    }
  })
})
