import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import CostCalculator from './CostCalculator.svelte'
import { MODEL_PRICES } from './data/pricing'

const totalUsd = (el: HTMLElement) => Number(el.getAttribute('data-total-usd'))

describe('CostCalculator (§7)', () => {
  it('renders a row with a cost for every priced model', async () => {
    const { getByTestId } = render(CostCalculator)
    await waitFor(() => {
      for (const m of MODEL_PRICES) {
        expect(getByTestId(`cost-${m.id}`)).toBeInTheDocument()
        expect(totalUsd(getByTestId(`cost-${m.id}`))).toBeGreaterThan(0)
      }
    })
  })

  it('a cheaper model shows a lower total than a pricier one', async () => {
    const { getByTestId } = render(CostCalculator)
    await waitFor(() => {
      expect(totalUsd(getByTestId('cost-gpt-4o'))).toBeGreaterThan(0)
      expect(totalUsd(getByTestId('cost-llama-3.1-8b-groq'))).toBeGreaterThan(0)
    })
    expect(totalUsd(getByTestId('cost-llama-3.1-8b-groq'))).toBeLessThan(
      totalUsd(getByTestId('cost-gpt-4o')),
    )
  })

  it('recomputes when the input text changes', async () => {
    const { getByTestId, findByTestId } = render(CostCalculator)
    await findByTestId('cost-gpt-4o')
    const before = totalUsd(getByTestId('cost-gpt-4o'))
    await fireEvent.input(getByTestId('cost-input'), { target: { value: 'hi' } })
    await waitFor(() => expect(totalUsd(getByTestId('cost-gpt-4o'))).not.toBe(before))
  })

  it('scales the cost by the number of requests', async () => {
    const { getByTestId, findByTestId } = render(CostCalculator)
    await findByTestId('cost-gpt-4o')
    const before = totalUsd(getByTestId('cost-gpt-4o'))
    await fireEvent.change(getByTestId('requests-select'), {
      target: { value: '1000000' },
    })
    await waitFor(() =>
      expect(totalUsd(getByTestId('cost-gpt-4o'))).toBeGreaterThan(before),
    )
  })

  it('shows a dated price disclaimer', () => {
    const { getByTestId } = render(CostCalculator)
    expect(getByTestId('price-disclaimer')).toHaveTextContent('2026-05-20')
  })

  it('flags from-memory (unverified) prices but not confirmed ones', () => {
    const { getByTestId, queryByTestId } = render(CostCalculator)
    expect(getByTestId('unverified-gpt-4-turbo')).toBeInTheDocument()
    expect(queryByTestId('unverified-gpt-4o')).toBeNull()
  })
})
