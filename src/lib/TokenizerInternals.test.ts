import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import TokenizerInternals from './TokenizerInternals.svelte'

const count = (el: HTMLElement) => Number(el.textContent)

describe('TokenizerInternals (cl100k vs o200k deep-dive)', () => {
  it('shows the token count for both encodings, o200k fewer on the multilingual default', async () => {
    const { findByTestId } = render(TokenizerInternals)
    const cl = await findByTestId('count-cl100k')
    const o = await findByTestId('count-o200k')
    await waitFor(() => {
      expect(count(cl)).toBeGreaterThan(0)
      expect(count(o)).toBeGreaterThan(0)
      expect(count(o)).toBeLessThan(count(cl))
    })
  })

  it('states both vocabulary sizes', () => {
    const { getByTestId } = render(TokenizerInternals)
    const vocab = getByTestId('vocab-sizes').textContent ?? ''
    expect(vocab).toContain('100,277')
    expect(vocab).toContain('200,019')
  })

  it('shows more byte-fallback fragments in cl100k than o200k for the default', async () => {
    const { findByTestId } = render(TokenizerInternals)
    const clSplit = await findByTestId('split-cl100k')
    const oSplit = await findByTestId('split-o200k')
    await waitFor(() => {
      const clFrag = clSplit.querySelectorAll('.token--bytes').length
      const oFrag = oSplit.querySelectorAll('.token--bytes').length
      expect(clFrag).toBeGreaterThan(0) // cl100k falls back to raw bytes
      expect(clFrag).toBeGreaterThan(oFrag)
    })
  })

  it('re-tokenizes both sides when the text is edited', async () => {
    const { getByTestId, findByTestId } = render(TokenizerInternals)
    await findByTestId('count-o200k')
    const before = getByTestId('count-o200k').textContent
    await fireEvent.input(getByTestId('internals-input'), {
      target: { value: 'hello world' },
    })
    await waitFor(() =>
      expect(getByTestId('count-o200k').textContent).not.toBe(before),
    )
  })
})
