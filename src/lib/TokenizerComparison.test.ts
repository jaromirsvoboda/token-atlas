import { describe, it, expect, afterEach } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import TokenizerComparison from './TokenizerComparison.svelte'

const IDS = ['gpt2', 'cl100k', 'o200k', 'llama3'] as const
const PRESETS = ['Mixed default', 'Python code', 'UUID and Base64', 'Emoji with ZWJ', 'Strawberry', 'JSON']

afterEach(() => window.history.replaceState({}, '', '/'))

describe('TokenizerComparison (§4)', () => {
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
    expect(getByTestId('preset-Mixed default')).toHaveAttribute('aria-pressed', 'true')
  })

  it('offers six presets and updates the input and pressed state', async () => {
    const { getByTestId } = render(TokenizerComparison)
    for (const name of PRESETS) expect(getByTestId(`preset-${name}`)).toBeInTheDocument()
    await fireEvent.click(getByTestId('preset-Python code'))
    expect(getByTestId('compare-input')).toHaveValue('def normalize(name):\n    if name == "":\n        return None\n    return name.strip().lower()')
    expect(getByTestId('preset-Python code')).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() => expect(getByTestId('count-gpt2')).toHaveTextContent('36'))
  })

  it('lets a text query parameter override the default preset', () => {
    window.history.replaceState({}, '', '/?text=custom%20sample')
    const { getByTestId } = render(TokenizerComparison)
    expect(getByTestId('compare-input')).toHaveValue('custom sample')
    expect(getByTestId('preset-Mixed default')).toHaveAttribute('aria-pressed', 'false')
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
})
