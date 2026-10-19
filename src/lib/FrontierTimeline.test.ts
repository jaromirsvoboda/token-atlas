import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import FrontierTimeline from './FrontierTimeline.svelte'

describe('FrontierTimeline', () => {
  it('renders the milestone track (at least 8 nodes)', () => {
    const { getAllByTestId } = render(FrontierTimeline)
    expect(getAllByTestId(/^milestone-\d+$/).length).toBeGreaterThanOrEqual(8)
  })

  it('shows a sourced detail card and switches when a node is clicked', async () => {
    const { getByTestId } = render(FrontierTimeline)
    const detail = getByTestId('milestone-detail')
    const before = detail.textContent
    await fireEvent.click(getByTestId('milestone-7')) // H-Net (2025)
    await waitFor(() => expect(detail.textContent).not.toBe(before))
    expect(detail.textContent).toMatch(/arXiv|2507\.07955/)
  })

  it('opens on the origin of BPE', () => {
    const { getByTestId } = render(FrontierTimeline)
    expect(getByTestId('milestone-detail').textContent).toMatch(/1994/)
  })

  it('moves focus and panel selection with the arrow keys', async () => {
    const { getByTestId } = render(FrontierTimeline)
    const first = getByTestId('milestone-0')
    const second = getByTestId('milestone-1')
    first.focus()
    await fireEvent.keyDown(first, { key: 'ArrowRight' })
    expect(second).toHaveFocus()
    expect(second).toHaveAttribute('aria-selected', 'true')
    expect(getByTestId('milestone-detail')).toHaveAttribute('aria-labelledby', second.id)
    await fireEvent.keyDown(second, { key: 'ArrowLeft' })
    expect(first).toHaveFocus()
    expect(first).toHaveAttribute('aria-selected', 'true')
  })
})
