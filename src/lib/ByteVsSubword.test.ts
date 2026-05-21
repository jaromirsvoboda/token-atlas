import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import ByteVsSubword from './ByteVsSubword.svelte'

const n = (el: HTMLElement) => Number(el.textContent)

describe('ByteVsSubword', () => {
  it('shows characters, tokens and UTF-8 bytes', async () => {
    const { getByTestId, findByTestId } = render(ByteVsSubword)
    await findByTestId('bvs-tokens')
    await waitFor(() => {
      expect(n(getByTestId('bvs-chars'))).toBeGreaterThan(0)
      expect(n(getByTestId('bvs-tokens'))).toBeGreaterThan(0)
      expect(n(getByTestId('bvs-bytes'))).toBeGreaterThan(0)
    })
  })

  it('a byte model processes more units than a subword model (multiplier > 1)', async () => {
    const { getByTestId, findByTestId } = render(ByteVsSubword)
    await findByTestId('bvs-tokens')
    await waitFor(() => {
      expect(n(getByTestId('bvs-bytes'))).toBeGreaterThan(n(getByTestId('bvs-tokens')))
      expect(getByTestId('bvs-multiplier').textContent).toMatch(/×/)
    })
  })

  it('explains why tokenization persists, citing byte-level models', () => {
    const { getByTestId } = render(ByteVsSubword)
    expect(getByTestId('bvs-note').textContent ?? '').toMatch(/BLT|ByT5|byte/i)
  })

  it('recomputes when the text changes', async () => {
    const { getByTestId, findByTestId } = render(ByteVsSubword)
    await findByTestId('bvs-tokens')
    const before = getByTestId('bvs-bytes').textContent
    await fireEvent.input(getByTestId('bvs-input'), { target: { value: 'hi' } })
    await waitFor(() => expect(getByTestId('bvs-bytes').textContent).not.toBe(before))
  })
})
