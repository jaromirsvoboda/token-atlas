import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/svelte'
import CentroidChart from './CentroidChart.svelte'
import type { FigureToken } from './cloudFigures'

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })

const specimen: FigureToken = {
  id: 43453,
  token: ' SolidGoldMagikarp',
  embedding: [],
  pca50: [],
  xy: [0, 0],
  dist_to_centroid: 3.1754,
  centroid_rank: 14357,
}
const props = {
  hist: { edges: [3.0123, 3.25, 3.5], counts: [15_257, 35_000] },
  specimens: [specimen],
  selectedId: specimen.id,
  vocabSize: 50_257,
}

describe('CentroidChart (§6)', () => {
  it('shows and pins a bin’s distance range and token count', async () => {
    const { getByTestId, queryByTestId } = render(CentroidChart, props)
    const bin = getByTestId('centroid-hit-bin-0')
    const figure = getByTestId('centroid-chart')

    await fireEvent.pointerEnter(bin)
    const tip = getByTestId('centroid-tip')
    expect(tip).toHaveTextContent('Distance 3.0123–3.25')
    expect(tip).toHaveTextContent('15,257 tokens')
    await fireEvent.pointerLeave(figure)
    expect(queryByTestId('centroid-tip')).toBeNull()

    await fireEvent.click(bin)
    await fireEvent.pointerLeave(figure)
    expect(getByTestId('centroid-tip')).toHaveTextContent('15,257 tokens')
    await fireEvent.click(bin)
    expect(queryByTestId('centroid-tip')).toBeNull()
  })

  it('shows and pins a specimen’s distance and share of tokens that are closer', async () => {
    const { getByTestId, queryByTestId } = render(CentroidChart, props)
    const mark = getByTestId('centroid-hit-specimen-43453')
    const figure = getByTestId('centroid-chart')

    await fireEvent.pointerEnter(mark)
    const tip = getByTestId('centroid-tip')
    expect(tip).toHaveTextContent('␣SolidGoldMagikarp')
    expect(tip).toHaveTextContent('Distance: 3.1754')
    expect(tip).toHaveTextContent('28.565% of tokens are closer')
    await fireEvent.pointerLeave(figure)
    expect(queryByTestId('centroid-tip')).toBeNull()

    await fireEvent.click(mark)
    await fireEvent.pointerLeave(figure)
    expect(getByTestId('centroid-tip')).toHaveTextContent('␣SolidGoldMagikarp')
    await fireEvent.click(mark)
    expect(queryByTestId('centroid-tip')).toBeNull()
  })
})
