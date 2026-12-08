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
    a.unmount()
    mode.value = 'fail'
    const b = render(RequestLedger)
    await waitFor(() => expect(b.getByTestId('ledger-user-tokens').textContent).toBe('?'))
  })

  it('SpellItOut says so instead of an empty box', async () => {
    mode.value = 'fail'
    const { findByTestId } = render(SpellItOut)
    expect((await findByTestId('spell-failed')).textContent).toMatch(/could not be loaded/)
  })
})
