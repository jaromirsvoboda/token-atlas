import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, waitFor, fireEvent } from '@testing-library/svelte'
import EmbeddingCloud from './EmbeddingCloud.svelte'

// Tiny synthetic stand-in for the precomputed artifacts: 50,257 interleaved
// x,y float32 pairs (all zero except the ids we exercise), plus a meta file
// with two glitch specimens. jsdom has no real canvas 2D context, so the
// drawing path no-ops; we assert the data/interaction layer.
const VOCAB = 50_257

function fixtureMeta() {
  return {
    vocab_size: VOCAB,
    bounds: { xmin: -10, xmax: 10, ymin: -10, ymax: 10 },
    glitch_tokens: [
      {
        id: 43453,
        token: ' SolidGoldMagikarp',
        l2norm: 1.0,
        dist_to_centroid: 0.5,
        centroid_percentile: 0.0042,
        neighbors_768d: [37444, 42090],
      },
      {
        id: 37444,
        token: ' petertodd',
        l2norm: 1.1,
        dist_to_centroid: 0.6,
        centroid_percentile: 0.0107,
        neighbors_768d: [43453],
      },
    ],
  }
}

beforeEach(() => {
  const xy = new Float32Array(VOCAB * 2)
  xy[2 * 43453] = 1
  xy[2 * 43453 + 1] = 2
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (String(url).endsWith('cloud.meta.json')) {
        return new Response(JSON.stringify(fixtureMeta()), { status: 200 })
      }
      if (String(url).endsWith('cloud.f32.bin')) {
        return new Response(xy.buffer.slice(0), { status: 200 })
      }
      return new Response('not found', { status: 404 })
    }),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('EmbeddingCloud (§7)', () => {
  it('loads the artifacts and lists the glitch specimens', async () => {
    const { findByTestId } = render(EmbeddingCloud)
    expect(await findByTestId('cloud-specimen-43453')).toBeInTheDocument()
    expect(await findByTestId('cloud-specimen-37444')).toBeInTheDocument()
  })

  it('selects the first specimen by default and shows its centroid percentile', async () => {
    const { findByTestId } = render(EmbeddingCloud)
    const reading = await findByTestId('cloud-reading')
    expect(reading.textContent).toContain('SolidGoldMagikarp')
    expect(reading.textContent).toContain('0.4%') // 0.0042 → "0.4"
  })

  it('switches the reading when another specimen is clicked', async () => {
    const { findByTestId, getByTestId } = render(EmbeddingCloud)
    const button = await findByTestId('cloud-specimen-37444')
    await fireEvent.click(button)
    await waitFor(() => {
      const reading = getByTestId('cloud-reading')
      expect(reading.textContent).toContain('petertodd')
      expect(reading.textContent).toContain('1.1%')
    })
  })

  it('scopes the centroid claim to GPT-2 small', async () => {
    const { findByTestId } = render(EmbeddingCloud)
    const reading = await findByTestId('cloud-reading')
    expect(reading.textContent).toContain('GPT-2 small')
    expect(reading.textContent).toContain('GPT-2 XL')
  })

  it('degrades to an explanatory note when artifacts are missing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('nope', { status: 404 })),
    )
    const { findByTestId } = render(EmbeddingCloud)
    expect(await findByTestId('cloud-missing')).toBeInTheDocument()
  })
})
