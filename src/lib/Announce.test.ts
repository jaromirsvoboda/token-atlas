import { describe, it, expect, vi, afterEach } from 'vitest'
import { render } from '@testing-library/svelte'
import Announce from './Announce.svelte'

afterEach(() => vi.useRealTimers())

describe('Announce (polite live summary)', () => {
  it('is a polite, atomic status region that stays mounted and starts empty', () => {
    vi.useFakeTimers()
    const { getByRole } = render(Announce, { text: '10 tokens' })
    const region = getByRole('status')
    expect(region).toHaveAttribute('aria-live', 'polite')
    expect(region).toHaveAttribute('aria-atomic', 'true')
    expect(region.textContent).toBe('')
  })

  it('does not speak the first value, even when it arrives after a load', async () => {
    vi.useFakeTimers()
    const { getByRole, rerender } = render(Announce, { text: '' })
    await rerender({ text: '10 tokens' })
    await vi.advanceTimersByTimeAsync(2000)
    expect(getByRole('status').textContent).toBe('')
  })

  it('speaks only the last value, about 700 ms after the last change', async () => {
    vi.useFakeTimers()
    const { getByRole, rerender } = render(Announce, { text: '1 token' })
    const region = getByRole('status')
    await rerender({ text: '2 tokens' })
    await vi.advanceTimersByTimeAsync(400)
    await rerender({ text: '3 tokens' })
    await vi.advanceTimersByTimeAsync(400)
    // 800 ms since the first change, 400 ms since the last: still silent.
    expect(region.textContent).toBe('')
    await vi.advanceTimersByTimeAsync(400)
    expect(region.textContent).toBe('3 tokens')
  })

  it('never speaks an empty value', async () => {
    vi.useFakeTimers()
    const { getByRole, rerender } = render(Announce, { text: '1 token' })
    await rerender({ text: '2 tokens' })
    await vi.advanceTimersByTimeAsync(800)
    await rerender({ text: '' })
    await vi.advanceTimersByTimeAsync(800)
    expect(getByRole('status').textContent).toBe('2 tokens')
  })
})
