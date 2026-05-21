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
})
