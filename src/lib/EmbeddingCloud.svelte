<script lang="ts">
  import { whenSectionNear } from './inView'
  import { loadEncoding } from './tokenize'
  import { glitchSelection } from './glitchSelection.svelte'
  // §6 companion: the precomputed GPT-2 token-embedding cloud (50,257 points,
  // PCA 768D to 50D, then UMAP to 2D, baked offline).
  // The browser only plays back coordinates on Canvas2D; there is no live
  // model and no live UMAP here.

  interface GlitchOverlay {
    id: number
    token: string
    l2norm: number
    dist_to_centroid: number
    centroid_percentile: number
    neighbors_768d: number[]
  }
  interface CloudMeta {
    vocab_size: number
    bounds: { xmin: number; xmax: number; ymin: number; ymax: number }
    glitch_tokens: GlitchOverlay[]
  }

  let canvas = $state<HTMLCanvasElement | null>(null)
  let meta = $state<CloudMeta | null>(null)
  let xy = $state<Float32Array | null>(null)
  let failed = $state(false)
  let visible = $state(false)
  let pixelRatio = $state(1)
  let paletteVersion = $state(0)
  $effect(() => whenSectionNear('anomalous', () => (visible = true)))
  $effect(() => {
    const updateRatio = () => {
      const next = window.devicePixelRatio || 1
      if (next !== pixelRatio) {
        pixelRatio = next
        base = null
      }
    }
    updateRatio()
    window.addEventListener('resize', updateRatio)
    const colorScheme = window.matchMedia?.('(prefers-color-scheme: dark)')
    const recolor = () => { base = null; paletteVersion += 1 }
    colorScheme?.addEventListener('change', recolor)
    return () => {
      window.removeEventListener('resize', updateRatio)
      colorScheme?.removeEventListener('change', recolor)
    }
  })
  const selected = $derived(meta?.glitch_tokens.find((g) => g.id === glitchSelection.id) ?? null)
  let neighborLabels = $state<{ id: number; label: string }[]>([])

  const W = 680
  const H = 520
  const PAD = 14

  async function load(signal: AbortSignal) {
    try {
      const prefix = import.meta.env.BASE_URL
      const [metaRes, xyRes] = await Promise.all([
        fetch(`${prefix}cloud/cloud.meta.json`, { signal }),
        fetch(`${prefix}cloud/cloud.f32.bin`, { signal }),
      ])
      if (!metaRes.ok || !xyRes.ok) throw new Error('cloud artifacts missing')
      // Assign via locals: reading the freshly-written `meta` $state proxy
      // back inside this effect-spawned async fn kills the component's
      // reactivity (empirically — clicks stop propagating afterwards).
      const m = (await metaRes.json()) as CloudMeta
      const buf = await xyRes.arrayBuffer()
      if (signal.aborted) return
      meta = m
      xy = new Float32Array(buf)
    } catch {
      if (!signal.aborted) failed = true
    }
  }
  $effect(() => {
    if (!visible) return
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  })

  // Decode ids only once the cloud is loaded and a specimen is selected.
  $effect(() => {
    const ids = selected?.neighbors_768d ?? []
    let cancelled = false
    neighborLabels = []
    if (ids.length) {
      loadEncoding('gpt2')
        .then(() => import('gpt-tokenizer/encoding/r50k_base'))
        .then(({ default: encoder }) => {
          if (!cancelled) neighborLabels = ids.map((id) => {
            // A lone byte of a multi-byte character decodes to U+FFFD; say so plainly.
            const text = encoder.decode([id])
            return { id, label: text.includes('\uFFFD') ? '◌ byte fragment' : visibleWhitespace(text) }
          })
        })
        .catch(() => { /* The reading stays usable if labels fail. */ })
    }
    return () => { cancelled = true }
  })

  function toPx(i: number): [number, number] {
    const b = meta!.bounds
    const x = PAD + ((xy![2 * i] - b.xmin) / (b.xmax - b.xmin)) * (W - 2 * PAD)
    const y = PAD + ((xy![2 * i + 1] - b.ymin) / (b.ymax - b.ymin)) * (H - 2 * PAD)
    return [x, y]
  }

  function selectFromCanvas(event: MouseEvent) {
    if (!canvas || !meta || !xy) return
    const rect = canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const x = ((event.clientX - rect.left) / rect.width) * W
    const y = ((event.clientY - rect.top) / rect.height) * H
    let nearest: number | null = null
    let best = 10 * 10
    for (const g of meta.glitch_tokens) {
      const [gx, gy] = toPx(g.id)
      const distance = (gx - x) ** 2 + (gy - y) ** 2
      if (distance <= best) {
        best = distance
        nearest = g.id
      }
    }
    if (nearest !== null) glitchSelection.id = nearest
  }

  // getContext can THROW (jsdom does; some headless browsers too), and an
  // exception inside an $effect during Svelte's flush kills the component's
  // reactivity from then on. Never let it escape.
  function ctx2d(c: HTMLCanvasElement): CanvasRenderingContext2D | null {
    try {
      return c.getContext('2d')
    } catch {
      return null
    }
  }

  // Base layer (all 50K points) cached offscreen; selection redraws are cheap.
  let base: HTMLCanvasElement | null = null
  function drawBase(): HTMLCanvasElement | null {
    if (!meta || !xy) return null
    const off = document.createElement('canvas')
    off.width = Math.round(W * pixelRatio)
    off.height = Math.round(H * pixelRatio)
    const ctx = ctx2d(off)
    if (!ctx) return null
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink-soft') || '#6b6354'
    ctx.fillStyle = ink
    ctx.globalAlpha = 0.18
    const n = Math.floor(xy.length / 2)
    for (let i = 0; i < n; i++) {
      const [x, y] = toPx(i)
      ctx.fillRect(x, y, 1, 1)
    }
    return off
  }

  $effect(() => {
    // Re-runs when data, selection, scale or palette changes.
    if (!canvas || !meta || !xy) return
    void paletteVersion
    const sel = selected
    const ctx = ctx2d(canvas)
    if (!ctx) return
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    if (!base) base = drawBase()
    ctx.clearRect(0, 0, W, H)
    if (base) ctx.drawImage(base, 0, 0, W, H)

    const rust = getComputedStyle(document.documentElement).getPropertyValue('--rust') || '#9e391a'

    // Neighbor links + dots for the selected specimen.
    if (sel) {
      const [sx, sy] = toPx(sel.id)
      ctx.globalAlpha = 0.5
      ctx.strokeStyle = rust
      ctx.lineWidth = 0.6
      for (const nid of sel.neighbors_768d) {
        const [nx, ny] = toPx(nid)
        ctx.beginPath()
        ctx.moveTo(sx, sy)
        ctx.lineTo(nx, ny)
        ctx.stroke()
        ctx.fillStyle = rust
        ctx.fillRect(nx - 1.5, ny - 1.5, 3, 3)
      }
      ctx.globalAlpha = 1
    }

    // All glitch tokens get a ring; the selected one a filled marker.
    for (const g of meta.glitch_tokens) {
      const [x, y] = toPx(g.id)
      ctx.beginPath()
      ctx.arc(x, y, g.id === sel?.id ? 5 : 3.5, 0, Math.PI * 2)
      ctx.strokeStyle = rust
      ctx.lineWidth = g.id === sel?.id ? 2 : 1
      ctx.stroke()
      if (g.id === sel?.id) {
        ctx.beginPath()
        ctx.arc(x, y, 2, 0, Math.PI * 2)
        ctx.fillStyle = rust
        ctx.fill()
      }
    }
  })

  const pct = (p: number) => (p * 100).toFixed(1)
  const visibleWhitespace = (s: string) => s.replaceAll(' ', '␣').replaceAll('\n', '⏎').replaceAll('\t', '⇥').replaceAll('\r', '␍').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, (c) => `\\x${c.charCodeAt(0).toString(16).padStart(2, '0')}`)
</script>

<div class="cloud">
  {#if failed}
    <p class="muted" data-testid="cloud-missing">
      The embedding-cloud plate could not be loaded. (The precomputed
      artifacts live in <code>public/cloud/</code>; see
      <code>precompute/build_embedding_cloud.py</code>.)
    </p>
  {:else}
    <p>
      <a href="https://www.lesswrong.com/posts/Ya9LzwEbfaAMY8ABo/solidgoldmagikarp-ii-technical-details-and-more-recent" target="_blank" rel="noreferrer">Rumbelow &amp; Watkins</a> found glitch tokens crowding the centroid of the whole embedding cloud in GPT-J and GPT-2 small (with the opposite pattern in GPT-2 XL).
      We measured the centroid claim ourselves below. Every dot is one of GPT-2 small’s 50,257 token embeddings.
      The layout uses PCA from 768 to 50 dimensions, then UMAP (cosine) to two dimensions.
      Nearest-neighbor links and centroid percentiles use the original 768-dimensional vectors,
      so distances on the drawing do not represent distances in that space. Select a card above or a circled
      specimen to draw lines to its ten nearest neighbors.
    </p>

    <div role="img" aria-label="GPT-2 token embedding plot with glitch tokens and nearest neighbors">
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <canvas bind:this={canvas} width={Math.round(W * pixelRatio)} height={Math.round(H * pixelRatio)} onclick={selectFromCanvas} data-testid="cloud-canvas"></canvas>
    </div>

    {#if selected}
      <p class="reading" data-testid="cloud-reading">
        <strong>{selected.token.trim()}</strong> (token #{selected.id}):
        In the original 768-dimensional space, <strong>{pct(selected.centroid_percentile)}%</strong>
        of tokens are closer to the centroid than this specimen is.
      </p>
      <div class="neighbors" role="group" data-testid="cloud-neighbors" aria-label="Ten nearest neighbors in the original 768-dimensional space">
        <strong>Nearest neighbors:</strong>
        {#each neighborLabels as neighbor (neighbor.id)}
          <span class="neighbor" title={`GPT-2 token ${neighbor.id}`}><small>#{neighbor.id}</small> {neighbor.label}</span>
        {/each}
      </div>
      <p class="caveat">
        In our GPT-2 small measurement, ␣externalToEVA and ␣RandomRedditor
        sit near the centroid, but rawdownloadcloneembedreportprint is among
        the farthest tokens in 768 dimensions. It is probably not undertrained
        at all. It is common in Pastebin-scraped text, and Lao Mein found it in
        4,398 of 20,610 OpenWebText files.
        Distance from the centroid is a weak proxy for undertraining.
        <a href="https://www.lesswrong.com/posts/f4vmcJo226LP7ggmr/glitch-token-catalog-almost-a-full-clear" target="_blank" rel="noreferrer">Glitch Token Catalog, Lao Mein</a>
      </p>
    {/if}
  {/if}
</div>

<style>
  canvas {
    width: 100%;
    height: auto;
    border: 1px solid var(--line);
    border-radius: 5px;
    background: var(--parchment-light, transparent);
  }
  .neighbors {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: baseline;
    margin: 0.8rem 0;
  }
  .neighbor {
    font-family: var(--mono, monospace);
    font-size: 0.82rem;
    padding: 0.15rem 0.55rem;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: var(--parchment-light);
    overflow-wrap: anywhere;
  }
  .neighbor small { color: var(--ink-soft); }
  .reading {
    font-size: 0.92rem;
    line-height: 1.55;
    border-left: 2px solid var(--rust);
    padding-left: 0.8rem;
  }
  .muted {
    color: var(--ink-soft);
  }
  a { color: var(--rust); }
</style>
