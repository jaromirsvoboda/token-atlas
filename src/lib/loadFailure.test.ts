import { describe, it, expect, vi } from 'vitest'
import { render, waitFor } from '@testing-library/svelte'

// Pass 11 technical P2-1.3: when a tokenizer chunk never arrives, counters
// say "?" (and "…" while waiting), never a made-up 0.
const mode = vi.hoisted(() => ({ value: 'fail' as 'fail' | 'pending' }))

vi.mock('./tokenize', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./tokenize')>()
  const settle = () =>
    mode.value === 'fail' ? Promise.reject(new Error('chunk 404')) : new Promise<never>(() => {})
  return {
    ...actual,
    countTokens: () => settle(),
    tokenize: () => settle(),
    isEncodingLoaded: () => false,
  }
})
vi.mock('./inView', () => ({ whenSectionNear: (_id: string, reveal: () => void) => reveal() }))

import ByteVsSubword from './ByteVsSubword.svelte'
import StructuredTax from './StructuredTax.svelte'
import RequestLedger from './RequestLedger.svelte'
import SpellItOut from './SpellItOut.svelte'
import CostCalculator from './CostCalculator.svelte'
import TokenizerComparison from './TokenizerComparison.svelte'
import MultilingualTax from './MultilingualTax.svelte'
import NumberTokens from './NumberTokens.svelte'
import VocabTradeoff from './VocabTradeoff.svelte'
import TokenizerInternals from './TokenizerInternals.svelte'

describe('tokenizer load failure', () => {
  it('ByteVsSubword shows … while loading', () => {
    mode.value = 'pending'
    const { getByTestId } = render(ByteVsSubword)
    expect(getByTestId('bvs-tokens').textContent).toBe('…')
    expect(getByTestId('bvs-multiplier').textContent).toBe('…')
  })

  it('ByteVsSubword shows ? on failure', async () => {
    mode.value = 'fail'
    const { getByTestId } = render(ByteVsSubword)
    await waitFor(() => expect(getByTestId('bvs-tokens').textContent).toBe('?'))
    expect(getByTestId('bvs-multiplier').textContent).toBe('?')
  })

  it('StructuredTax shows … then ?', async () => {
    mode.value = 'pending'
    const a = render(StructuredTax)
    expect(a.getByTestId('struct-tokens').textContent).toBe('…')
    a.unmount()
    mode.value = 'fail'
    const b = render(StructuredTax)
    await waitFor(() => expect(b.getByTestId('struct-tokens').textContent).toBe('?'))
  })

  it('RequestLedger shows … then ? for the user message', async () => {
    mode.value = 'pending'
    const a = render(RequestLedger)
    expect(a.getByTestId('ledger-user-tokens').textContent).toBe('…')
    // Pass 11 code review P3-4: the totals do not leave the message out.
    expect(a.getByTestId('ledger-total-tokens').textContent).toBe('…')
    expect(a.getByTestId('ledger-total-usd').textContent).toBe('…')
    a.unmount()
    mode.value = 'fail'
    const b = render(RequestLedger)
    await waitFor(() => expect(b.getByTestId('ledger-user-tokens').textContent).toBe('?'))
    expect(b.getByTestId('ledger-total-tokens').textContent).toBe('?')
    expect(b.getByTestId('ledger-total-usd').textContent).toBe('?')
  })

  it('SpellItOut says so instead of an empty box', async () => {
    mode.value = 'fail'
    const { findByTestId } = render(SpellItOut)
    expect((await findByTestId('spell-failed')).textContent).toMatch(/could not be loaded/)
  })

  // Pass 11 code review P2-2: the widgets below had no rejection handler, so
  // a failed chunk left "…" forever and raised unhandled rejections (which
  // vitest reports as errors, failing the run).
  it('CostCalculator shows … then ? per row', async () => {
    mode.value = 'pending'
    const a = render(CostCalculator)
    expect(a.getByTestId('tokens-gpt-5.5').textContent?.trim()).toBe('…')
    expect(a.getByTestId('cost-gpt-5.5').textContent?.trim()).toBe('…')
    a.unmount()
    mode.value = 'fail'
    const b = render(CostCalculator)
    await waitFor(() => expect(b.getByTestId('tokens-gpt-5.5').textContent?.trim()).toBe('?'))
    expect(b.getByTestId('cost-gpt-5.5').textContent?.trim()).toBe('?')
    expect(b.getByTestId('tokens-claude-opus-5-5').textContent?.trim()).toBe('?')
  })

  it('TokenizerComparison column counts show … then ?', async () => {
    mode.value = 'pending'
    const a = render(TokenizerComparison)
    expect(a.getByTestId('count-gpt2').textContent).toBe('…')
    a.unmount()
    mode.value = 'fail'
    const b = render(TokenizerComparison)
    await waitFor(() => {
      for (const id of ['gpt2', 'cl100k', 'o200k', 'llama3']) {
        expect(b.getByTestId(`count-${id}`).textContent).toBe('?')
      }
    })
    expect(b.queryByTestId('compare-summary')).toBeNull()
  })

  it('MultilingualTax drops its read-out and says the tokenizer failed', async () => {
    mode.value = 'fail'
    const { findByTestId, queryByTestId } = render(MultilingualTax)
    expect((await findByTestId('tokenizer-status')).textContent).toMatch(/could not be loaded/)
    expect(queryByTestId('tax-tokens')).toBeNull()
  })

  it('NumberTokens row counts show … then ?', async () => {
    mode.value = 'pending'
    const a = render(NumberTokens)
    expect(a.getByTestId('groups-count-gpt2').textContent).toMatch(/^…/)
    a.unmount()
    mode.value = 'fail'
    const b = render(NumberTokens)
    await waitFor(() => expect(b.getByTestId('groups-count-gpt2').textContent).toMatch(/^\?/))
  })

  it('VocabTradeoff fertility shows … then ?, never 0.00', async () => {
    mode.value = 'pending'
    const a = render(VocabTradeoff)
    expect(a.getByTestId('fertility-gpt2').textContent).toMatch(/^…/)
    a.unmount()
    mode.value = 'fail'
    const b = render(VocabTradeoff)
    await waitFor(() => expect(b.getByTestId('fertility-gpt2').textContent).toMatch(/^\?/))
    expect(b.container.textContent).not.toContain('0.00')
  })

  it('TokenizerInternals counts show … then ?, never 0', async () => {
    mode.value = 'pending'
    const a = render(TokenizerInternals)
    expect(a.getByTestId('count-cl100k').textContent).toBe('…')
    a.unmount()
    mode.value = 'fail'
    const b = render(TokenizerInternals)
    await waitFor(() => expect(b.getByTestId('count-cl100k').textContent).toBe('?'))
    expect(b.getByTestId('count-o200k').textContent).toBe('?')
  })
})
