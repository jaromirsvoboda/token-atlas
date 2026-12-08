import { describe, it, expect, afterEach } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import TokenizerComparison from './TokenizerComparison.svelte'

const IDS = ['gpt2', 'cl100k', 'o200k', 'llama3'] as const
const PRESETS = ['Three languages', 'Python code', 'IDs and Base64', 'Emoji sequences', 'Strawberry', 'JSON']

afterEach(() => window.history.replaceState({}, '', '/'))

describe('TokenizerComparison (§4)', () => {
  // The §4 lede (App.svelte) makes two claims from the presets: GPT-2 needs
  // more than twice GPT-4o's count on the default text (the readout gives
  // 2.3), and almost twice (1.8 times) each other tokenizer's on the Python
  // preset.
  it('backs the figures the §4 lede quotes', async () => {
    const { getByTestId } = render(TokenizerComparison)
    await waitFor(() =>
      expect(getByTestId('compare-summary').textContent).toMatch(/^GPT-2 needs \d+ tokens for this text, 2\.3 times as many as GPT-4o \(/),
    )
    await fireEvent.click(getByTestId('preset-Python code'))
    const count = (id: string) => Number(getByTestId(`count-${id}`).textContent)
    // Counts update per column; retry until all four belong to the preset.
    await waitFor(() => {
      for (const e of ['cl100k', 'o200k', 'llama3']) {
        const r = count('gpt2') / count(e)
        expect(r).toBeGreaterThanOrEqual(1.7)
        expect(r).toBeLessThan(2)
      }
    })
  })

  it('renders a column for each of the four tokenizers', () => {
    const { getByTestId } = render(TokenizerComparison)
    for (const id of IDS) expect(getByTestId(`col-${id}`)).toBeInTheDocument()
  })

  it('shows a positive token count for every tokenizer', async () => {
    const { getByTestId } = render(TokenizerComparison)
    await waitFor(() => {
      for (const id of IDS) {
        expect(Number(getByTestId(`count-${id}`).textContent)).toBeGreaterThan(0)
      }
    })
  })

  it('uses a mixed default that strongly separates the four counts', async () => {
    const { getByTestId } = render(TokenizerComparison)
    await waitFor(() => {
      expect(getByTestId('count-gpt2')).toHaveTextContent('52')
      expect(getByTestId('count-cl100k')).toHaveTextContent('29')
      expect(getByTestId('count-o200k')).toHaveTextContent('23')
      expect(getByTestId('count-llama3')).toHaveTextContent('27')
    })
    expect(getByTestId('preset-Three languages')).toHaveAttribute('aria-pressed', 'true')
  })

  it('offers six presets and updates the input and pressed state', async () => {
    const { getByTestId } = render(TokenizerComparison)
    for (const name of PRESETS) expect(getByTestId(`preset-${name}`)).toBeInTheDocument()
    await fireEvent.click(getByTestId('preset-Python code'))
    expect(getByTestId('compare-input')).toHaveValue('def normalize(name):\n    if name == "":\n        return None\n    return name.strip().lower()')
    expect(getByTestId('preset-Python code')).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() => expect(getByTestId('count-gpt2')).toHaveTextContent('36'))
  })

  it('states the spread in one computed sentence under the columns', async () => {
    const { getByTestId } = render(TokenizerComparison)
    await waitFor(() =>
      expect(getByTestId('compare-summary')).toHaveTextContent(
        'GPT-2 needs 52 tokens for this text, 2.3 times as many as GPT-4o (23).',
      ),
    )
    await fireEvent.click(getByTestId('preset-Python code'))
    await waitFor(() =>
      expect(getByTestId('compare-summary')).toHaveTextContent(
        'GPT-2 needs 36 tokens for this text, 1.8 times as many as GPT-4, GPT-4o and Llama 3 (20).',
      ),
    )
    await fireEvent.click(getByTestId('preset-Strawberry'))
    await waitFor(() =>
      expect(getByTestId('compare-summary')).toHaveTextContent('All four tokenizers need 10 tokens for this text.'),
    )
  })

  it('lets a text query parameter override the default preset', () => {
    window.history.replaceState({}, '', '/?text=custom%20sample')
    const { getByTestId } = render(TokenizerComparison)
    expect(getByTestId('compare-input')).toHaveValue('custom sample')
    expect(getByTestId('preset-Three languages')).toHaveAttribute('aria-pressed', 'false')
  })

  it('re-tokenizes every column when the input changes', async () => {
    const { getByTestId, findByTestId } = render(TokenizerComparison)
    await findByTestId('count-cl100k')
    const before = getByTestId('count-cl100k').textContent
    await fireEvent.input(getByTestId('compare-input'), { target: { value: 'hi' } })
    await waitFor(() =>
      expect(getByTestId('count-cl100k').textContent).not.toBe(before),
    )
  })

  // a11y P2-2: each chip row is named after its tokenizer and count, so the
  // four rows are no longer four anonymous "Tokens" lists.
  it('names each chip row with its tokenizer and token count', async () => {
    const { getByTestId, getByRole } = render(TokenizerComparison)
    await fireEvent.input(getByTestId('compare-input'), { target: { value: 'hi' } })
    await waitFor(() => {
      for (const label of ['GPT-2', 'GPT-4', 'GPT-4o', 'Llama 3']) {
        expect(getByRole('listbox', { name: `${label}: 1 token` })).toBeInTheDocument()
      }
    })
  })

  // a11y P2-4: the four counts are announced after typing stops.
  it('announces the four counts after an edit', async () => {
    const { getByTestId, getByRole } = render(TokenizerComparison)
    await waitFor(() => expect(Number(getByTestId('count-llama3').textContent)).toBeGreaterThan(0))
    await fireEvent.input(getByTestId('compare-input'), { target: { value: 'hi there' } })
    await waitFor(
      () => expect(getByRole('status').textContent).toBe('GPT-2 2, GPT-4 2, GPT-4o 2, Llama 3 2 tokens'),
      { timeout: 4000 },
    )
  })
})
