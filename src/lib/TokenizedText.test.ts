import { describe, it, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/svelte'
import TokenizedText from './TokenizedText.svelte'
import { tokenize } from './tokenize'

describe('TokenizedText', () => {
  it('renders one .token span per token', () => {
    const input = 'The quick brown fox jumps over the lazy dog.'
    const { container } = render(TokenizedText, { text: input, encoding: 'cl100k' })
    expect(container.querySelectorAll('.token').length).toBe(
      tokenize(input, 'cl100k').length,
    )
  })

  it('preserves the original text verbatim across the spans', () => {
    const input = 'Hello, world! café 🍓'
    const { getByTestId } = render(TokenizedText, { text: input, encoding: 'cl100k' })
    expect(getByTestId('tokenized').textContent).toBe(input)
  })

  it('tags each span with its vocabulary id', () => {
    const { container } = render(TokenizedText, { text: ' strawberry', encoding: 'cl100k' })
    const span = container.querySelector('.token')!
    expect(span.getAttribute('data-token-id')).toBe('73700')
  })

  it('alternates a class on adjacent tokens so boundaries are visible', () => {
    const { container } = render(TokenizedText, { text: 'a b c d', encoding: 'cl100k' })
    const spans = [...container.querySelectorAll('.token')]
    expect(spans.length).toBeGreaterThan(1)
    expect(spans[0].classList.contains('token--alt')).toBe(false)
    expect(spans[1].classList.contains('token--alt')).toBe(true)
  })

  it('re-tokenizes reactively when props change', async () => {
    const { container, rerender } = render(TokenizedText, { text: 'hello', encoding: 'cl100k' })
    const before = container.querySelectorAll('.token').length
    await rerender({ text: 'hello world, this is longer', encoding: 'cl100k' })
    const after = container.querySelectorAll('.token').length
    expect(after).toBeGreaterThan(before)
  })

  it('shows no tooltip until a token is hovered', () => {
    const { queryByTestId } = render(TokenizedText, { text: 'hello', encoding: 'cl100k' })
    expect(queryByTestId('token-tooltip')).toBeNull()
  })

  it('shows a tooltip with the token id and hex bytes on hover', async () => {
    const { container, findByTestId } = render(TokenizedText, {
      text: ' strawberry',
      encoding: 'cl100k',
    })
    await fireEvent.mouseEnter(container.querySelector('.token')!)
    const tip = await findByTestId('token-tooltip')
    expect(tip).toHaveTextContent('73700') // the verified single-token id
    expect(tip).toHaveTextContent('20') // leading-space byte (0x20) in hex
  })

  it('reveals the tooltip on keyboard focus too (a11y)', async () => {
    const { container, findByTestId } = render(TokenizedText, {
      text: ' strawberry',
      encoding: 'cl100k',
    })
    const span = container.querySelector('.token')!
    expect(span.getAttribute('tabindex')).toBe('0') // reachable by keyboard
    await fireEvent.focus(span)
    expect(await findByTestId('token-tooltip')).toHaveTextContent('73700')
  })

  it('hides the tooltip again on mouse leave', async () => {
    const { container, findByTestId, queryByTestId } = render(TokenizedText, {
      text: 'hello',
      encoding: 'cl100k',
    })
    const span = container.querySelector('.token')!
    await fireEvent.mouseEnter(span)
    await findByTestId('token-tooltip')
    await fireEvent.mouseLeave(span)
    expect(queryByTestId('token-tooltip')).toBeNull()
  })
})
