import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import StructuredTax from './StructuredTax.svelte'

const n = (el: HTMLElement) => Number(el.textContent)

describe('StructuredTax', () => {
  it('shows a token count for the default pretty JSON', async () => {
    const { findByTestId } = render(StructuredTax)
    const c = await findByTestId('struct-tokens')
    await waitFor(() => expect(n(c)).toBeGreaterThan(0))
  })

  it('minifying reduces the token count', async () => {
    const { getByTestId, findByTestId } = render(StructuredTax)
    const c = await findByTestId('struct-tokens')
    await waitFor(() => expect(n(c)).toBeGreaterThan(0))
    const before = n(getByTestId('struct-tokens'))
    await fireEvent.click(getByTestId('minify-btn'))
    await waitFor(() => expect(n(getByTestId('struct-tokens'))).toBeLessThan(before))
  })

  it('reports the savings once minified', async () => {
    const { getByTestId, findByTestId } = render(StructuredTax)
    await findByTestId('struct-tokens')
    await fireEvent.click(getByTestId('minify-btn'))
    await waitFor(() =>
      expect(getByTestId('struct-savings').textContent).toMatch(/\d/),
    )
  })

  it('explains the whitespace/indentation tax', () => {
    const { getByTestId } = render(StructuredTax)
    expect(getByTestId('struct-note').textContent ?? '').toMatch(/whitespace|indentation|minif/i)
  })
})
