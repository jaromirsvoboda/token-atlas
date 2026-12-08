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

  it('cards state what happened, without significance glosses', async () => {
    // Style rule 12 (pass 11): a card ends on the event or the number.
    const GLOSSES = /strongest signs|becomes the template|becomes something|evidence that|solving its/i
    const { getByTestId, getAllByTestId } = render(FrontierTimeline)
    const count = getAllByTestId(/^milestone-\d+$/).length
    for (let i = 0; i < count; i++) {
      await fireEvent.click(getByTestId(`milestone-${i}`))
      expect(getByTestId('milestone-detail').textContent).not.toMatch(GLOSSES)
    }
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

  // a11y P2-8: two milestones share the year 2025; the tab names must differ.
  it('gives every tab a unique name made of its year and title', () => {
    const { getAllByRole, getByRole } = render(FrontierTimeline)
    const names = getAllByRole('tab').map((t) => t.textContent!.replace(/\s+/g, ' ').trim())
    expect(new Set(names).size).toBe(names.length)
    expect(getByRole('tab', { name: '2025: H-Net: learned chunking' })).toBeInTheDocument()
    expect(getByRole('tabpanel', { name: '1994: BPE as data compression' })).toBeInTheDocument()
  })

  it('jumps to the first and last milestone with Home and End', async () => {
    const { getAllByRole } = render(FrontierTimeline)
    const tabs = getAllByRole('tab')
    tabs[0].focus()
    await fireEvent.keyDown(tabs[0], { key: 'End' })
    expect(tabs.at(-1)).toHaveFocus()
    expect(tabs.at(-1)).toHaveAttribute('aria-selected', 'true')
    await fireEvent.keyDown(tabs.at(-1)!, { key: 'Home' })
    expect(tabs[0]).toHaveFocus()
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
  })

  // design P2-9: one row of time; the track has as many columns as milestones.
  it('sizes the track to the number of milestones', () => {
    const { getByRole, getAllByRole } = render(FrontierTimeline)
    const n = getAllByRole('tab').length
    expect(getByRole('tablist').getAttribute('style')).toContain(`--n: ${n}`)
  })

  // a11y P3-6: a link that opens a new tab says so.
  it('tells screen readers that the source link opens a new tab', () => {
    const { getByTestId } = render(FrontierTimeline)
    const link = getByTestId('milestone-detail').querySelector('a[target="_blank"]')!
    expect(link.textContent).toContain('(opens in a new tab)')
  })
})
