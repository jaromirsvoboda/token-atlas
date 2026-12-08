import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'

// A failed cl100k load must not leave the callout describing the previous
// prompt (pass 11, technical P2-1).
vi.mock('./tokenize', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./tokenize')>()
  return {
    ...actual,
    tokenize: (text: string, encoding: Parameters<typeof actual.tokenize>[1]) =>
      text.includes('FAIL')
        ? Promise.reject(new TypeError('Failed to fetch dynamically imported module'))
        : actual.tokenize(text, encoding),
  }
})

const { default: StrawberryHook } = await import('./StrawberryHook.svelte')

describe('StrawberryHook when the tokenizer cannot be loaded', () => {
  it('drops the single-token callout and shows the failure', async () => {
    const { getByTestId, queryByTestId } = render(StrawberryHook)
    await waitFor(() => expect(getByTestId('hook-callout')).toBeInTheDocument())
    await fireEvent.input(getByTestId('prompt-input'), {
      target: { value: 'FAIL: the word strawberry' },
    })
    await waitFor(() => expect(getByTestId('tokenizer-status').textContent).toMatch(/could not be loaded/))
    expect(queryByTestId('hook-callout')).toBeNull()
    expect(queryByTestId('hook-callout-split')).toBeNull()
  })
})
