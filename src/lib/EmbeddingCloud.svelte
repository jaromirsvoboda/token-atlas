<script lang="ts">
  import { whenSectionNear } from './inView'
  // §7 companion: the precomputed GPT-2 token-embedding cloud (50,257 points,
  // UMAP 768D → 2D, baked offline — see precompute/build_embedding_cloud.py).
  // The browser only plays back coordinates on Canvas2D; there is no live
  // model and no live UMAP here.
  //
  // Scoping caveat carried from the research (embedding-pipeline.md): the
  // near-centroid glitch claim holds for GPT-2 SMALL and reverses for XL —
  // the prose below must keep saying "GPT-2 small".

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
  // Selection is a primitive id; the object is derived. (Storing one $state
  // proxy inside another $state slot broke change-notification in practice.)
  let selectedId = $state<number | null>(null)
  const selected = $derived(meta?.glitch_tokens.find((g) => g.id === selectedId) ?? null)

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
      selectedId = m.glitch_tokens[0]?.id ?? null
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

  function toPx(i: number): [number, number] {
    const b = meta!.bounds
    const x = PAD + ((xy![2 * i] - b.xmin) / (b.xmax - b.xmin)) * (W - 2 * PAD)
    const y = PAD + ((xy![2 * i + 1] - b.ymin) / (b.ymax - b.ymin)) * (H - 2 * PAD)
    return [x, y]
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
      Every dot below is one of GPT-2 small’s 50,257 token embeddings,
      flattened from 768 dimensions to two (UMAP, precomputed offline). The
      circled specimens are the glitch tokens from the cabinet above. Select
      one to see its ten nearest neighbors in the original 768-dimensional
      space:
    </p>

    <div class="specimens" role="group" aria-label="Glitch tokens">
      {#each meta?.glitch_tokens ?? [] as g (g.id)}
        <button
          type="button"
          class:active={selectedId === g.id}
          data-testid={`cloud-specimen-${g.id}`}
          onclick={() => (selectedId = g.id)}
        >{g.token.trim()}</button>
      {/each}
    </div>

    <div role="img" aria-label="GPT-2 token embedding plot with glitch tokens and nearest neighbors">
      <canvas bind:this={canvas} width={Math.round(W * pixelRatio)} height={Math.round(H * pixelRatio)} data-testid="cloud-canvas"></canvas>
    </div>

    {#if selected}
      <p class="reading" data-testid="cloud-reading">
        <strong>{selected.token.trim()}</strong> (token #{selected.id}):
        <strong>{pct(selected.centroid_percentile)}%</strong> of all 50,257
        tokens sit closer to the centroid of the cloud than this specimen. The
        legend says glitch tokens crowd the dead center; in our own
        measurement on GPT-2 small that holds for ␣externalToEVA and
        ␣RandomRedditor, while ␣SolidGoldMagikarp drifts mid-cloud and
        rawdownloadcloneembedreportprint is nearly the farthest point on the
        whole map. What the specimens share is the missing gradient, not one
        hiding place. (Even the tidy version is checkpoint-specific: it
        reverses for GPT-2 XL.)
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
  .specimens {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0.6rem 0;
  }
  .specimens button {
    font: inherit;
    font-size: 0.82rem;
    font-family: var(--mono, monospace);
    padding: 0.15rem 0.55rem;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: transparent;
    color: var(--ink-soft);
    cursor: pointer;
  }
  .specimens button.active {
    border-color: var(--rust);
    color: var(--rust);
    font-weight: 700;
  }
  .reading {
    font-size: 0.92rem;
    line-height: 1.55;
    border-left: 2px solid var(--rust);
    padding-left: 0.8rem;
  }
  .muted {
    color: var(--ink-soft);
  }
</style>
