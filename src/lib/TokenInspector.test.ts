import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/svelte'
import TokenInspector from './TokenInspector.svelte'

const token = { id: 73700, text: ' strawberry', bytes: [32, 115] }

describe('TokenInspector', () => {
  it('keeps the idle hint out of the live region (a11y P3-3)', () => {
    const { container, getByText } = render(TokenInspector, { token: null })
    const hint = getByText(/arrow keys/)
    expect(hint.closest('[aria-live]')).toBeNull()
    expect(container.querySelector('[role="status"]')).toBeNull()
  })

  it('announces the readout once, from one live region', async () => {
    const { container, getByTestId, rerender } = render(TokenInspector, { token: null })
    await rerender({ token })
    const tip = getByTestId('token-tooltip')
    expect(tip.closest('[aria-live="polite"]')).not.toBeNull()
    expect(container.querySelectorAll('[aria-live], [role="status"]')).toHaveLength(1)
    expect(tip).toHaveTextContent('73700')
  })

  it('marks the strip while a token is shown, so phones can pin it in view (design P2-3)', async () => {
    const { container, rerender } = render(TokenInspector, { token: null })
    const strip = container.querySelector('.inspector') as HTMLElement
    expect(strip).not.toHaveClass('has-token')
    await rerender({ token })
    expect(strip).toHaveClass('has-token')
  })
})
