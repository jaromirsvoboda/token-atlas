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

  it('draws the pre-tokenizer pattern with the chunks the real regex cuts', async () => {
    const { findByTestId } = render(TokenizerInternals)
    const fig = await findByTestId('pattern-chunks')
    const chunks = [...fig.querySelectorAll('.chunk')]
    expect(chunks.length).toBeGreaterThan(8)
    expect(new Set(chunks.map((c) => c.getAttribute('data-kind')))).toEqual(
      new Set(['contraction', 'letters', 'digits', 'punctuation', 'whitespace']),
    )
  })

  // Pass 12 editor feedback: the legend names each rule in plain words (no
  // raw regex), and the caption's examples are chunks the figure really cuts.
  it('captions the pattern figure with chunks it really draws', async () => {
    const { findByTestId } = render(TokenizerInternals)
    const fig = await findByTestId('pattern-figure')
    expect(fig.querySelector('.legend code')).toBeNull()
    const vis = (c: Element) => (c.firstChild?.textContent ?? '').replaceAll('␣', ' ')
    const drawn = [...fig.querySelectorAll('.chunk')].map(vis)
    const cap = (fig.querySelector('figcaption')!.textContent ?? '').replace(/\s+/g, ' ')
    expect(cap).toMatch(/^How cl100k cuts/)
    expect(cap).toContain('2024 becomes 202|4')
    expect(cap).toContain('12345 becomes 123|45')
    for (const c of ['202', '4', '123', '45', ' don']) expect(drawn).toContain(c)
  })

  it('names Спасибо’s cl100k split in pieces and says why both changes blur a comparison', () => {
    const { container } = render(TokenizerInternals)
    const text = (container.textContent ?? '').replace(/\s+/g, ' ')
    expect(text).toContain('Without a token for the whole word or character')
    expect(text).toContain('Спасибо takes six pieces')
    expect(text).toContain('Because the two differ in vocabulary, merges and regex at once, comparing them cannot show which one caused a difference.')
    expect(text).not.toMatch(/combining mark/)
  })

  it('shows the same text counted whole and in pieces with different totals', async () => {
    const { getByTestId } = render(TokenizerInternals)
    await waitFor(() => {
      expect(getByTestId('wvp-whole').textContent).toBe('2 tokens')
      expect(getByTestId('wvp-sum').textContent).toBe('3 tokens')
    })
    // cl100k: whole, the line break joins the tilde; cut apart, it cannot.
    const chips = (el: Element) => [...el.querySelectorAll('.token')].map((c) => c.textContent)
    const rows = [...getByTestId('whole-vs-pieces').querySelectorAll('.line')]
    expect(chips(rows[0])).toEqual(['~⏎', '//'])
    expect(chips(rows[1])).toEqual(['~'])
    expect(chips(rows[2])).toEqual(['⏎', '//'])
  })

  it('shows the missing-token samples as chips instead of pointing at a box above', async () => {
    const { getByTestId, container } = render(TokenizerInternals)
    await waitFor(() => {
      expect(getByTestId('miss-Спасибо-o200k').querySelectorAll('.token').length).toBe(1)
      expect(getByTestId('miss-Спасибо-cl100k').querySelectorAll('.token').length).toBe(6)
      // six whole letters, not byte fragments
      expect(getByTestId('miss-Спасибо-cl100k').querySelectorAll('.token--bytes').length).toBe(0)
      expect(getByTestId('miss-約-o200k').querySelectorAll('.token').length).toBe(1)
      expect(getByTestId('miss-約-cl100k').querySelectorAll('.token--bytes').length).toBe(2)
      expect(getByTestId('miss-🙏-o200k').querySelectorAll('.token').length).toBe(1)
      expect(getByTestId('miss-␣🙏-o200k').querySelectorAll('.token--bytes').length).toBe(2)
    })
    const text = container.textContent ?? ''
    expect(text).not.toMatch(/box (at the top|above)/)
    expect(text).not.toMatch(/token IDs?\b|\bID 3914/i)
  })
})
