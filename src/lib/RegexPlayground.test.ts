import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import RegexPlayground from './RegexPlayground.svelte'

describe('RegexPlayground', () => {
  it('renders pre-token chunks for all three regexes', async () => {
    const { getByTestId } = render(RegexPlayground)
    for (const e of ['gpt2', 'cl100k', 'o200k']) {
      expect(getByTestId(`chunks-${e}`).querySelectorAll('.pchunk').length).toBeGreaterThan(0)
    }
  })

  it('shows GPT-2 chunking the default differently from o200k', () => {
    const { getByTestId } = render(RegexPlayground)
    const join = (e: string) =>
      [...getByTestId(`chunks-${e}`).querySelectorAll('.pchunk')]
        .map((c) => c.getAttribute('data-chunk'))
        .join('|')
    expect(join('gpt2')).not.toBe(join('o200k'))
  })

  it('re-splits when the text changes', async () => {
    const { getByTestId } = render(RegexPlayground)
    const before = getByTestId('chunks-o200k').querySelectorAll('.pchunk').length
    await fireEvent.input(getByTestId('regex-input'), { target: { value: 'a' } })
    await waitFor(() =>
      expect(getByTestId('chunks-o200k').querySelectorAll('.pchunk').length).not.toBe(before),
    )
  })

  // facts-delta P2-3: GPT-2 and cl100k split off 't while o200k keeps the
  // contraction whole; a reader who types it must see exactly that.
  it('splits a straight-apostrophe contraction per pattern', async () => {
    const { getByTestId } = render(RegexPlayground)
    await fireEvent.input(getByTestId('regex-input'), { target: { value: "isn't that" } })
    const chunks = (e: string) =>
      [...getByTestId(`chunks-${e}`).querySelectorAll('.pchunk')].map((c) => c.getAttribute('data-chunk'))
    await waitFor(() => expect(chunks('o200k')).toEqual(["isn't", ' that']))
    expect(chunks('gpt2')).toEqual(['isn', "'t", ' that'])
    expect(chunks('cl100k')).toEqual(['isn', "'t", ' that'])
  })

  it('keeps the note to its three points: digit cap, CamelCase, chunk count as a floor', () => {
    const { getByTestId } = render(RegexPlayground)
    const note = getByTestId('regex-note').textContent ?? ''
    expect(note).toMatch(/cap digits at three/)
    expect(note).toMatch(/LotOfMoney/)
    expect(note).toMatch(/floor/)
    expect(note.split(/[.?!]\s/).length).toBeLessThanOrEqual(3)
  })

  it('explains that merges never cross these boundaries', () => {
    const { getByTestId } = render(RegexPlayground)
    expect(getByTestId('regex-note').textContent ?? '').toMatch(/never\s+cross|boundary|before/i)
  })
})
