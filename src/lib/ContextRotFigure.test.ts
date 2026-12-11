import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/svelte'
import ContextRot from './ContextRot.svelte'
import { MRCR_SERIES, GRAPHWALKS } from './data/longContext'
import snapshot from '../../research/editorial/contextarena-mrcr8-2026-12-11.json'

describe('ContextRot figure', () => {
  it('renders both panels and every line and slope', () => {
    const { getByTestId } = render(ContextRot)
    expect(getByTestId('context-rot')).toBeTruthy()
    expect(getByTestId('rot-panel-a').getAttribute('role')).toBe('img')
    expect(getByTestId('rot-panel-b').getAttribute('role')).toBe('img')
    for (const id of ['opus5', 'gpt56', 'gpt55', 'gemini37']) expect(getByTestId(`rot-line-${id}`)).toBeTruthy()
    for (const id of ['argon', 'astra', 'opus55']) expect(getByTestId(`rot-slope-${id}`)).toBeTruthy()
    expect(getByTestId('context-rot-caption').textContent).toContain('Context Arena')
  })

  it('lists every value in the aria-labels', () => {
    const { getByTestId } = render(ContextRot)
    const a = getByTestId('rot-panel-a').getAttribute('aria-label')!
    const b = getByTestId('rot-panel-b').getAttribute('aria-label')!
    expect(a).toContain('512K 42.5')
    for (const s of MRCR_SERIES) for (const p of s.points) expect(a).toContain(String(p.score))
    expect(b).toContain('66.8')
    for (const g of GRAPHWALKS) {
      expect(b).toContain(String(g.short))
      expect(b).toContain(String(g.long))
    }
  })

  it('panel A data matches the Context Arena snapshot', () => {
    for (const s of MRCR_SERIES) {
      const m = snapshot.models.find((x) => x.slug === s.slug)!
      expect(m).toBeTruthy()
      expect(s.effort).toBe(m.reasoning)
      const bins = m.bins as Record<string, { avg_score: number }>
      expect(s.points.length).toBe(Object.keys(bins).length)
      for (const p of s.points) expect(p.score).toBe(Math.round(bins[String(p.tokens)].avg_score * 1000) / 10)
    }
  })

  it('ends lines where the bins were not run', () => {
    const { getByTestId } = render(ContextRot)
    const pts = (id: string) => getByTestId(`rot-line-${id}`).getAttribute('points')!.split(' ').length
    expect(pts('opus5')).toBe(7)
    expect(pts('gemini37')).toBe(8)
  })
})

describe('ContextRot label spacing', () => {
  it('keeps the slope-chart end labels at least 13 px apart on both sides', () => {
    const { getByTestId } = render(ContextRot)
    const texts = [...getByTestId('rot-panel-b').querySelectorAll('text.lab')]
    const ys = (anchorEnd: boolean) =>
      texts
        .filter((t) => (t.getAttribute('text-anchor') === 'end') === anchorEnd)
        .map((t) => Number(t.getAttribute('y')))
        .sort((a, b) => a - b)
    for (const side of [true, false]) {
      const y = ys(side)
      expect(y).toHaveLength(3)
      for (let i = 1; i < y.length; i++) expect(y[i] - y[i - 1]).toBeGreaterThanOrEqual(13)
    }
  })
})

describe('ContextRot prose', () => {
  it('states the drop with numbers for current models and the counterexample', () => {
    const { getByTestId } = render(ContextRot)
    expect(getByTestId('rot-intro').textContent).toContain('42.5%')
    const cur = getByTestId('rot-current').textContent ?? ''
    expect(cur).toContain('90.6% up to 128,000 tokens and 66.8%')
    expect(cur).toContain('98.7% to 71.8%')
    expect(cur).toContain('96.3%')
  })
})
