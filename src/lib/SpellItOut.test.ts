import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import SpellItOut from './SpellItOut.svelte'

describe('SpellItOut (§1 companion)', () => {
  it('counts the target letter across the phrase (3 strawberries → 9 r’s)', async () => {
    const { findByTestId } = render(SpellItOut)
    await waitFor(() => expect(findByTestId('letter-count')).resolves.toBeTruthy())
    const c = await findByTestId('letter-count')
    expect(c.textContent).toContain('9')
  })

  it('renders the word as tokens, with R-bearing tokens highlighted', async () => {
    const { findByTestId } = render(SpellItOut)
    const split = await findByTestId('spell-split')
    await waitFor(() => {
      expect(split.querySelectorAll('.chip').length).toBeGreaterThan(1)
      expect(split.querySelectorAll('.chip--hit').length).toBeGreaterThan(0)
    })
  })

  it('spelling it out makes each character its own token (more tokens)', async () => {
    const { getByTestId, findByTestId } = render(SpellItOut)
    const split = await findByTestId('spell-split')
    await waitFor(() =>
      expect(split.querySelectorAll('.chip').length).toBeGreaterThan(1),
    )
    const before = split.querySelectorAll('.chip').length
    await fireEvent.click(getByTestId('spell-toggle'))
    await waitFor(() =>
      expect(split.querySelectorAll('.chip').length).toBeGreaterThan(before),
    )
  })

  it('reconciles the one-token hook with the multi-token split (leading space, #73700)', () => {
    const { container } = render(SpellItOut)
    const txt = container.textContent ?? ''
    expect(txt).toMatch(/leading space/i)
    expect(txt).toContain('73700')
  })

  it('frames the cause honestly (representation + counting, with a citation)', () => {
    const { getByTestId } = render(SpellItOut)
    const note = getByTestId('spell-note').textContent ?? ''
    expect(note).toMatch(/arXiv/i)
  })
})
