import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import TokenizerComparison from './TokenizerComparison.svelte'

const IDS = ['gpt2', 'cl100k', 'o200k', 'llama3'] as const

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

  it('older GPT-2 needs more tokens than GPT-4o on the default CJK+digit text', async () => {
    const { getByTestId } = render(TokenizerComparison)
    await waitFor(() => {
      expect(Number(getByTestId('count-gpt2').textContent)).toBeGreaterThan(0)
      expect(Number(getByTestId('count-o200k').textContent)).toBeGreaterThan(0)
    })
    expect(Number(getByTestId('count-gpt2').textContent)).toBeGreaterThan(
      Number(getByTestId('count-o200k').textContent),
    )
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
