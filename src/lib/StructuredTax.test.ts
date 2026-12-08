import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import StructuredTax from './StructuredTax.svelte'
import { countTokens } from './tokenize'

const n = (el: HTMLElement) => Number(el.textContent)

describe('StructuredTax', () => {
  // Re-grade 6 P3-8: an emptied box read "−34 tokens (100% fewer)".
  it('claims no saving when the box is emptied', async () => {
    const { getByTestId, findByTestId } = render(StructuredTax)
    await waitFor(async () => expect(n(await findByTestId('struct-tokens'))).toBeGreaterThan(0))
    await fireEvent.click(getByTestId('minify-btn'))
    await waitFor(() => expect(getByTestId('struct-savings')).toBeInTheDocument())
    await fireEvent.input(getByTestId('struct-input'), { target: { value: '' } })
    await waitFor(() => expect(n(getByTestId('struct-tokens'))).toBe(0))
    expect(document.querySelector('[data-testid="struct-savings"]')).toBeNull()
  })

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

  it('leaves invalid JSON unchanged when compacting', async () => {
    const { getByTestId, getByRole } = render(StructuredTax)
    const input = getByTestId('struct-input') as HTMLTextAreaElement
    await fireEvent.input(input, { target: { value: 'let a=1\nlet b=2' } })
    await fireEvent.click(getByRole('button', { name: 'Compact JSON' }))
    expect(input.value).toBe('let a=1\nlet b=2')
    expect(getByTestId('struct-invalid').textContent).toBe('Not valid JSON; nothing to compact.')
  })

  it('shows the measured o200k chips before and after compacting', async () => {
    const { getByTestId } = render(StructuredTax)
    await waitFor(() => expect(getByTestId('struct-chips').querySelectorAll('.token').length).toBe(34))
    await fireEvent.click(getByTestId('minify-btn'))
    await waitFor(() => expect(getByTestId('struct-chips').querySelectorAll('.token').length).toBe(20))
  })

  // Editor-in-chief P2-4: the result is the payoff under the widget, not a
  // spoiler above it.
  it('states the measured result below the widget only', () => {
    const { getByTestId, container } = render(StructuredTax)
    const note = getByTestId('struct-note').textContent ?? ''
    for (const fact of ['34', '20', '41%', '36']) expect(note).toContain(fact)
    const intro = container.querySelector('h3 + p')?.textContent ?? ''
    expect(intro).not.toMatch(/41%|\b34\b/)
  })

  // Re-grade 4 P2-1: the note splits the 14 saved tokens into indentation (6)
  // and line breaks plus separator spaces (8). Remove only the indentation
  // from the shipped payload and count it.
  it('backs the indentation share of the saving', async () => {
    const { getByTestId } = render(StructuredTax)
    const pretty = (getByTestId('struct-input') as HTMLTextAreaElement).value
    const noIndent = pretty.split('\n').map((l) => l.trimStart()).join('\n')
    expect(await countTokens(pretty, 'o200k')).toBe(34)
    expect(await countTokens(noIndent, 'o200k')).toBe(28)
    expect(getByTestId('struct-note').textContent?.replace(/\s+/g, ' ')).toContain('Stripping the indentation alone brings it to 28 and accounts for 6 of the 14 tokens saved')
  })

  // a11y P3-4: the status region is mounted before it has anything to say,
  // so screen readers announce the message when it appears.
  it('keeps an empty status region mounted until there is a message', async () => {
    const { getByRole, getByTestId } = render(StructuredTax)
    const status = getByTestId('struct-invalid')
    expect(status.getAttribute('role')).toBe('status')
    expect(status.textContent).toBe('')
    await fireEvent.input(getByTestId('struct-input'), { target: { value: 'not json' } })
    await fireEvent.click(getByRole('button', { name: 'Compact JSON' }))
    expect(getByTestId('struct-invalid')).toBe(status)
    expect(status.textContent).toBe('Not valid JSON; nothing to compact.')
  })
})
