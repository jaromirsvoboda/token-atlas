import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import FourAlgorithms from './FourAlgorithms.svelte'

describe('FourAlgorithms', () => {
  it('renders BPE, WordPiece and Unigram segmentations', () => {
    const { getByTestId } = render(FourAlgorithms)
    for (const a of ['bpe', 'wordpiece', 'unigram']) {
      expect(getByTestId(`algo-${a}`).querySelectorAll('.piece').length).toBeGreaterThan(0)
    }
  })

  it('the three algorithms differ on the default word', () => {
    const { getByTestId } = render(FourAlgorithms)
    const txt = (a: string) => getByTestId(`algo-${a}`).textContent
    // tokenization: BPE to|ken|i|z|ation, WP adds ##, Unigram to|ke|n|i|z|ation
    expect(new Set([txt('bpe'), txt('wordpiece'), txt('unigram')]).size).toBeGreaterThan(1)
  })

  it('changing the word re-segments', async () => {
    const { getByTestId } = render(FourAlgorithms)
    const before = getByTestId('algo-unigram').textContent
    await fireEvent.click(getByTestId('word-lowering'))
    await waitFor(() =>
      expect(getByTestId('algo-unigram').textContent).not.toBe(before),
    )
  })

  it('names each algorithm’s decision rule', () => {
    const { container } = render(FourAlgorithms)
    const text = container.textContent ?? ''
    expect(text).toMatch(/merge/i)
    expect(text).toMatch(/longest/i)
    expect(text).toMatch(/Viterbi/i)
  })

  it('shows the boundary-marker decoder ring (␣, Ġ, ▁, ##)', () => {
    const { getByTestId } = render(FourAlgorithms)
    const ring = getByTestId('decoder-ring').textContent ?? ''
    for (const mark of ['␣', 'Ġ', '▁', '##']) expect(ring).toContain(mark)
  })
})
