import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import RequestLedger from './RequestLedger.svelte'

describe('RequestLedger', () => {
  it('prices the complete editable request and follows calculator text', async () => {
    const { getByTestId } = render(RequestLedger)
    await waitFor(() => expect(Number(getByTestId('ledger-user-tokens').textContent)).toBeGreaterThan(0))
    const before = getByTestId('ledger-total-tokens').textContent
    await fireEvent.input(getByTestId('ledger-tools'), { target: { value: '2200' } })
    await waitFor(() => expect(getByTestId('ledger-total-tokens').textContent).not.toBe(before))
    window.dispatchEvent(new CustomEvent('atlas-cost-text', { detail: 'hello' }))
    await waitFor(() => expect(getByTestId('ledger-user-tokens')).toHaveTextContent('1'))
  })

  it('uses verified Sonnet tool prompt counts only while tools are supplied', async () => {
    const { getByTestId, container } = render(RequestLedger)
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: 'claude-sonnet-4-6' } })
    await waitFor(() => expect(container.querySelector('.slice-2')?.getAttribute('title')).toContain('497 tokens'))
    await fireEvent.change(getByTestId('ledger-tool-choice'), { target: { value: 'any' } })
    await waitFor(() => expect(container.querySelector('.slice-2')?.getAttribute('title')).toContain('589 tokens'))
    await fireEvent.input(getByTestId('ledger-tools'), { target: { value: '0' } })
    await waitFor(() => expect(container.querySelector('.slice-2')?.getAttribute('title')).toContain('0 tokens'))
  })
})
