import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import MultilingualTax from './MultilingualTax.svelte'
import { countTokens } from './tokenize'
import { UDHR_ARTICLE1 } from './data/udhr'

const zhText = UDHR_ARTICLE1.find((l) => l.code === 'zh-Hans')!.text

describe('MultilingualTax (§7)', () => {
  it('renders the passage tokenized and shows a token count', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    expect(getByTestId('tokenized')).toBeInTheDocument()
    const tokensEl = await findByTestId('tax-tokens')
    expect(Number(tokensEl.textContent)).toBeGreaterThan(0)
  })

  it('writes the default language multiplier as "N times" in its sentence', async () => {
    const { findByTestId } = render(MultilingualTax)
    expect((await findByTestId('tax-ratio')).textContent).toMatch(/^[\d.]+ times$/)
  })

  it('updates the stats when the language changes', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    const before = (await findByTestId('tax-tokens')).textContent
    await fireEvent.click(getByTestId('lang-zh-Hans'))
    await fireEvent.click(getByTestId('enc-cl100k'))
    await waitFor(() =>
      expect(getByTestId('tax-tokens').textContent).not.toBe(before),
    )
  })

  it('orders the language buttons by token cost vs English (cheapest first)', async () => {
    const { container } = render(MultilingualTax)
    // Wait until the ranking has been computed (buttons gain a data-ratio).
    await waitFor(() => {
      const rated = container.querySelectorAll('button[data-testid^="lang-"][data-ratio]')
      expect(rated.length).toBeGreaterThanOrEqual(40)
    })
    const ratios = [...container.querySelectorAll('button[data-testid^="lang-"]')].map(
      (b) => Number(b.getAttribute('data-ratio')),
    )
    const sorted = [...ratios].sort((a, b) => a - b)
    expect(ratios).toEqual(sorted) // already in ascending cost order
  })

  it('lets you pick one of the newly-added languages (Czech)', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    const before = (await findByTestId('tax-tokens')).textContent
    await fireEvent.click(getByTestId('lang-cs'))
    await waitFor(() =>
      expect(getByTestId('tax-tokens').textContent).not.toBe(before),
    )
  })

  it('shows a context-window readout for a non-English language', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    await findByTestId('tax-tokens')
    await fireEvent.click(getByTestId('lang-cs')) // Czech (space-delimited)
    const win = await findByTestId('tax-window')
    expect(win.textContent).toMatch(/%/)
    expect(getByTestId('tax-fertility').textContent).toMatch(/tokens\/word/)
  })

  // Re-grade 6 P3-3/P3-4: "only" is dropped near parity, and the token
  // counts behind the percentage are shown so 61% beside "1.6 times" checks.
  it('words the context-window share by its size and shows the counts behind it', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    await findByTestId('tax-tokens')
    await fireEvent.click(getByTestId('lang-zh-Hans'))
    await waitFor(() => expect(getByTestId('tax-window').textContent).toMatch(/hold about 9\d%/))
    await fireEvent.click(getByTestId('lang-hi'))
    await waitFor(() => {
      const text = getByTestId('tax-window').textContent!.replace(/\s+/g, ' ')
      expect(text).toContain('(54 tokens here for every 33 in English)')
      expect(text).toContain('hold only about 61%')
    })
  })

  it('shows English at the 1.0× baseline (no tax)', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    await findByTestId('tax-ratio')
    await fireEvent.click(getByTestId('lang-en'))
    await waitFor(() =>
      expect(getByTestId('tax-ratio').textContent).toContain('1.0×'),
    )
  })

  it('switching to GPT-4o (o200k) lowers the Chinese token cost — the headline improvement', async () => {
    const cl100kCount = await countTokens(zhText, 'cl100k')
    const o200kCount = await countTokens(zhText, 'o200k')
    expect(o200kCount).toBeLessThan(cl100kCount) // sanity: the improvement is real

    const { getByTestId, findByTestId } = render(MultilingualTax)
    await findByTestId('tax-tokens')
    await fireEvent.click(getByTestId('lang-zh-Hans'))
    await fireEvent.click(getByTestId('enc-cl100k'))
    await waitFor(() =>
      expect(getByTestId('tax-tokens').textContent).toBe(String(cl100kCount)),
    )
    await fireEvent.click(getByTestId('enc-o200k'))
    await waitFor(() =>
      expect(getByTestId('tax-tokens').textContent).toBe(String(o200kCount)),
    )
  })

  it('sets the passage direction from the selected script', async () => {
    const { container, getByTestId } = render(MultilingualTax)
    const passage = container.querySelector('.passage')!
    for (const code of ['ar', 'he', 'fa', 'ur']) {
      await fireEvent.click(getByTestId(`lang-${code}`))
      expect(passage).toHaveAttribute('dir', 'rtl')
    }
    await fireEvent.click(getByTestId('lang-en'))
    expect(passage).toHaveAttribute('dir', 'ltr')
  })

  // The intro quotes Hindi on all three tokenizers and tells the reader that
  // GPT-4o is the one selected (pass-11: the old text sent readers "forward"
  // to GPT-4 from a GPT-4o default). Each quoted figure must equal the
  // widget's own readout for that tokenizer.
  it('intro figures for Hindi match the widget on every tokenizer', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    expect(getByTestId('enc-o200k')).toHaveAttribute('aria-pressed', 'true')
    expect(getByTestId('lang-hi')).toHaveAttribute('aria-checked', 'true')
    await findByTestId('tax-ratio')
    const intro = getByTestId('tax-intro').textContent!.replace(/\s+/g, ' ')
    const quoted: [string, RegExp][] = [
      ['o200k', /costs ([\d.]+) times the English on GPT-4o/],
      ['cl100k', /([\d.]+) times on GPT-4 \(2023\)/],
      ['gpt2', /([\d.]+) times on GPT-2 \(2019\)/],
    ]
    for (const [enc, re] of quoted) {
      const m = intro.match(re)
      expect(m, `intro does not quote Hindi on ${enc}`).not.toBeNull()
      await fireEvent.click(getByTestId(`enc-${enc}`))
      await waitFor(() =>
        expect(getByTestId('tax-ratio').textContent).toBe(`${m![1]} times`),
      )
    }
  })

  // a11y P1-2: the passage carries its language so a screen reader switches
  // voice; the English inspector readout must sit outside it.
  it('tags the passage with the language code and keeps the inspector outside it', async () => {
    const { container, getByTestId } = render(MultilingualTax)
    const passage = container.querySelector('.passage')!
    expect(passage).toHaveAttribute('lang', 'hi')
    for (const code of ['ar', 'zh-Hans', 'am']) {
      await fireEvent.click(getByTestId(`lang-${code}`))
      expect(passage).toHaveAttribute('lang', code)
    }
    expect(passage.querySelector('[data-testid="tokenized"]')).not.toBeNull()
    expect(passage.querySelector('.inspector')).toBeNull()
    expect(container.querySelector('.inspector')).not.toBeNull()
  })

  // a11y P3-2 / design P3-15: the 40 languages are one radio group with a
  // single tab stop; arrows move the choice. The tokenizers are a named group.
  it('offers the languages as one radio group with a single tab stop', async () => {
    const { getByRole, getByTestId } = render(MultilingualTax)
    const group = getByRole('radiogroup', { name: 'Language' })
    const radios = [...group.querySelectorAll<HTMLElement>('[role="radio"]')]
    expect(radios.length).toBe(UDHR_ARTICLE1.length)
    expect(radios.filter((r) => r.tabIndex === 0)).toHaveLength(1)
    expect(getByTestId('lang-hi')).toHaveAttribute('tabindex', '0')
    expect(getByRole('group', { name: 'Tokenizer' })).toContainElement(getByTestId('enc-gpt2'))
    getByTestId('lang-hi').focus()
    await fireEvent.keyDown(getByTestId('lang-hi'), { key: 'Home' })
    const first = group.querySelector<HTMLElement>('[role="radio"]')!
    await waitFor(() => expect(first).toHaveAttribute('aria-checked', 'true'))
    expect(document.activeElement).toBe(first)
    await fireEvent.keyDown(first, { key: 'ArrowRight' })
    const checked = group.querySelectorAll('[aria-checked="true"]')
    expect(checked).toHaveLength(1)
    expect(checked[0]).not.toBe(first)
    expect(checked[0]).toHaveAttribute('tabindex', '0')
  })

  // a11y P2-4: the result is announced politely after a change.
  it('announces the new ratio after the language changes', async () => {
    const { getByRole, getByTestId, findByTestId } = render(MultilingualTax)
    await findByTestId('tax-ratio')
    await fireEvent.click(getByTestId('lang-cs'))
    await waitFor(
      () => expect(getByRole('status').textContent).toMatch(/^Czech, GPT-4o \(2024\): \d+ tokens, [\d.]+ times as many as English$/),
      { timeout: 4000 },
    )
  })

  // a11y P2-2: the chip row is named with language, tokenizer and count, in
  // an English group outside the passage's own language.
  it('names the passage group with language, tokenizer and token count', async () => {
    const { getByRole, getByTestId, container } = render(MultilingualTax)
    await fireEvent.click(getByTestId('lang-cs'))
    await waitFor(() => {
      const n = getByTestId('tax-tokens').textContent
      expect(getByRole('group', { name: `Czech, GPT-4o (2024): ${n} tokens` })).toContainElement(
        container.querySelector('.passage') as HTMLElement,
      )
    })
    expect(getByRole('group', { name: /^Czech/ }).hasAttribute('lang')).toBe(false)
  })
})
