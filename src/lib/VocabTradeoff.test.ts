import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import VocabTradeoff from './VocabTradeoff.svelte'

const fert = (row: Element) => Number(row.getAttribute('data-fertility'))

describe('VocabTradeoff', () => {
  it('lists the four real tokenizers with vocab + fertility', async () => {
    const { findByTestId } = render(VocabTradeoff)
    for (const e of ['gpt2', 'cl100k', 'llama3', 'o200k']) {
      const row = await findByTestId(`vrow-${e}`)
      await waitFor(() => expect(fert(row)).toBeGreaterThan(0))
    }
  })

  it('fertility falls as vocabulary grows (gpt2 worse than o200k) on the default sample', async () => {
    const { findByTestId, getByTestId } = render(VocabTradeoff)
    await findByTestId('vrow-o200k')
    await waitFor(() =>
      expect(fert(getByTestId('vrow-gpt2'))).toBeGreaterThan(fert(getByTestId('vrow-o200k'))),
    )
  })

  it('changing d_model rescales the embedding-matrix cost', async () => {
    const { getByTestId, findByTestId } = render(VocabTradeoff)
    const cell = await findByTestId('params-o200k')
    const before = cell.textContent
    await fireEvent.input(getByTestId('dmodel-slider'), { target: { value: '8192' } })
    await waitFor(() => expect(getByTestId('params-o200k').textContent).not.toBe(before))
  })

  it('states the trade-off for the current sample in one computed line', async () => {
    const { findByTestId } = render(VocabTradeoff)
    const line = await findByTestId('vocab-payoff')
    expect(line).toHaveTextContent(
      'On the Russian sample, GPT-4o (o200k) needs 1.64 tokens per word and GPT-2 (r50k) needs 6.73. The bigger vocabulary costs about 4 times as many vocabulary parameters.',
    )
  })

  it('cites the vocabulary scaling law and the glitch-token link', () => {
    const { getByTestId } = render(VocabTradeoff)
    const note = getByTestId('vocab-note').textContent ?? ''
    expect(note).toMatch(/arXiv|scaling/i)
    expect(note).toMatch(/glitch|undertrained|rare/i)
  })

  // a11y P3-12: a stable slider name; the value is spoken once, as its value.
  it('names the d_model slider without its value and speaks the value', async () => {
    const { getByRole } = render(VocabTradeoff)
    const slider = getByRole('slider', { name: 'Model width (d_model)' })
    expect(slider).toHaveAttribute('aria-valuetext', '4,096')
    await fireEvent.input(slider, { target: { value: '8192' } })
    await waitFor(() => expect(slider).toHaveAttribute('aria-valuetext', '8,192'))
    expect(getByRole('slider', { name: 'Model width (d_model)' })).toBe(slider)
  })

  // a11y P2-7 / P3-2 / P3-10: the table scrolls in its own focusable region
  // instead of widening the page at 320 px, has a caption, and the sample
  // buttons are a named group.
  it('wraps the table in a named, focusable scroll region with a caption', () => {
    const { getByRole } = render(VocabTradeoff)
    const region = getByRole('region', { name: 'Vocabulary size trade-off' })
    expect(region).toHaveAttribute('tabindex', '0')
    const table = region.querySelector('table')!
    expect(table.querySelector('caption')?.textContent).toMatch(/vocabulary/i)
    expect(getByRole('group', { name: 'Sample text' }).querySelectorAll('button')).toHaveLength(2)
  })
})
