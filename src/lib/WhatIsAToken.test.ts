import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import WhatIsAToken from './WhatIsAToken.svelte'

const n = (el: HTMLElement) => Number(el.textContent)

describe('WhatIsAToken (§2)', () => {
  it('counts characters, UTF-8 bytes and tokens — bytes exceed chars on multibyte text', async () => {
    const { getByTestId, findByTestId } = render(WhatIsAToken)
    await findByTestId('tokens-count')
    await waitFor(() => {
      expect(n(getByTestId('chars-count'))).toBeGreaterThan(0)
      expect(n(getByTestId('bytes-count'))).toBeGreaterThan(n(getByTestId('chars-count')))
      expect(n(getByTestId('tokens-count'))).toBeGreaterThan(0)
    })
  })

  it('shows byte-fallback fragments for characters the tokenizer never learned', async () => {
    const { findByTestId } = render(WhatIsAToken)
    const split = await findByTestId('token-split')
    await waitFor(() =>
      expect(split.querySelectorAll('.token--bytes').length).toBeGreaterThan(0),
    )
  })

  it('explains the 256-byte floor', () => {
    const { getByTestId } = render(WhatIsAToken)
    expect(getByTestId('byte-floor').textContent).toMatch(/256/)
  })

  it('shows the boundary-marker decoder ring (Ġ, ▁, ##)', () => {
    const { getByTestId } = render(WhatIsAToken)
    const ring = getByTestId('decoder-ring').textContent ?? ''
    expect(ring).toContain('Ġ')
    expect(ring).toContain('▁')
    expect(ring).toContain('##')
  })

  it('re-counts when the text changes', async () => {
    const { getByTestId, findByTestId } = render(WhatIsAToken)
    await findByTestId('tokens-count')
    const before = getByTestId('bytes-count').textContent
    await fireEvent.input(getByTestId('what-input'), { target: { value: 'hi' } })
    await waitFor(() =>
      expect(getByTestId('bytes-count').textContent).not.toBe(before),
    )
  })
})
