import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/svelte'
import TokenChips from './TokenChips.svelte'
import type { Token } from './tokenize'

const tokens: Token[] = [
  { id: 1, text: 'a', bytes: [97] },
  { id: 2, text: '', bytes: [240] },
  { id: 3, text: 'b', bytes: [98] },
]

describe('TokenChips', () => {
  it('has one tab stop and roves with arrows, Home and End', async () => {
    const { getByRole, getAllByRole } = render(TokenChips, { tokens })
    expect(getByRole('listbox', { name: 'Tokens' })).toBeInTheDocument()
    const chips = getAllByRole('option') as HTMLElement[]
    expect(chips.map((chip) => chip.tabIndex)).toEqual([0, -1, -1])
    chips[0].focus()
    await fireEvent.keyDown(chips[0], { key: 'ArrowRight' })
    expect(document.activeElement).toBe(chips[1])
    expect(chips.map((chip) => chip.tabIndex)).toEqual([-1, 0, -1])
    await fireEvent.keyDown(chips[1], { key: 'End' })
    expect(document.activeElement).toBe(chips[2])
    await fireEvent.keyDown(chips[2], { key: 'Home' })
    expect(document.activeElement).toBe(chips[0])
    await fireEvent.keyDown(chips[0], { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(chips[0])
  })

  it('toggles a pinned token on tap and marks partial bytes', async () => {
    const onhover = vi.fn()
    const { getAllByRole } = render(TokenChips, { tokens, onhover })
    const chips = getAllByRole('option') as HTMLElement[]
    expect(chips[1]).toHaveClass('token--bytes')
    await fireEvent.click(chips[1])
    expect(onhover).toHaveBeenLastCalledWith(tokens[1])
    expect(chips[1]).toHaveAttribute('aria-selected', 'true')
    await fireEvent.click(chips[1])
    expect(onhover).toHaveBeenLastCalledWith(null)
    await fireEvent.keyDown(chips[2], { key: 'Enter' })
    expect(onhover).toHaveBeenLastCalledWith(tokens[2])
  })
})
