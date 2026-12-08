import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import NumberTokens from './NumberTokens.svelte'

describe('NumberTokens (§ arithmetic)', () => {
  const boundaries = (row: Element) =>
    [...row.querySelectorAll('.token')].map((c) => c.textContent).join('|')

  it('renders a digit-grouping row for all four tokenizers', async () => {
    const { findByTestId } = render(NumberTokens)
    for (const e of ['gpt2', 'cl100k', 'o200k', 'llama3']) {
      const row = await findByTestId(`groups-${e}`)
      await waitFor(() => expect(row.querySelectorAll('.token').length).toBeGreaterThan(0))
    }
  })

  it('shows GPT-2 grouping the default number differently from o200k', async () => {
    const { findByTestId, getByTestId } = render(NumberTokens)
    await findByTestId('groups-o200k')
    await waitFor(() => {
      // same digits, different boundaries: 123|45|67 vs 123|456|7
      expect(boundaries(getByTestId('groups-gpt2'))).not.toBe(
        boundaries(getByTestId('groups-o200k')),
      )
    })
  })

  it('adding thousands separators re-groups the number (place-value alignment)', async () => {
    const { getByTestId, findByTestId } = render(NumberTokens)
    const o = await findByTestId('groups-o200k')
    await waitFor(() => expect(o.querySelectorAll('.token').length).toBeGreaterThan(0))
    const before = getByTestId('groups-o200k').querySelectorAll('.token').length
    await fireEvent.click(getByTestId('commas-toggle'))
    await waitFor(() =>
      expect(getByTestId('groups-o200k').querySelectorAll('.token').length).toBeGreaterThan(
        before,
      ),
    )
  })

  it('corrects the Llama per-digit myth and cites the arithmetic work', () => {
    const { getByTestId } = render(NumberTokens)
    const note = getByTestId('number-note').textContent ?? ''
    expect(note).toMatch(/Llama 1|Mixtral|Gemma/)
    expect(note).toMatch(/arXiv/i)
  })

  it('labels the input and shows discarded non-digits', async () => {
    const { getByRole, getByTestId } = render(NumberTokens)
    const input = getByRole('textbox', { name: 'Digits to tokenize' }) as HTMLInputElement
    expect(input.placeholder).toBe('Type digits (0-9)')
    await fireEvent.input(input, { target: { value: '-1.5' } })
    expect(getByTestId('number-ignored').textContent).toContain('-, .')
    expect(input.value).toBe('-1.5')
  })

  // a11y P3-10: the table says what it compares.
  it('gives the token table a caption and a row header per tokenizer', () => {
    const { getByRole, getAllByRole } = render(NumberTokens)
    expect(getByRole('table').querySelector('caption')?.textContent).toMatch(/tokenizer/)
    expect(getAllByRole('rowheader').length).toBeGreaterThanOrEqual(3)
  })

  // a11y P2-2: each chip row is named after its tokenizer and count.
  it('names each chip row with its tokenizer', async () => {
    const { getAllByRole } = render(NumberTokens)
    await waitFor(() => {
      const names = getAllByRole('listbox').map((l) => l.getAttribute('aria-label'))
      expect(names.length).toBeGreaterThanOrEqual(3)
      for (const n of names) expect(n).toMatch(/^.+: \d+ tokens?$/)
    })
  })
})
