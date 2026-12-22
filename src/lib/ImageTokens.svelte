<script lang="ts">
  import { GEMINI_DEFAULT_TOKENS, claudeTokens, openaiTokens } from './imageTokens'
  import { formatUsd } from './cost'
  import { FEATURED, PRICE_SNAPSHOT } from './data/pricing'
  import { livePriceRows } from './data/livePrices.svelte'

  // The prose prices the phone photo on OpenAI’s flagship at the snapshot rate
  // (images are input tokens; ledger C-179), at the live rate once the §8
  // refresh lands, like the rest of §8.
  const astraRate = $derived(
    livePriceRows().find((m) => m.id === FEATURED.openai)?.inputPerM ??
      PRICE_SNAPSHOT.find((m) => m.id === FEATURED.openai)?.inputPerM ??
      0,
  )
  const perThousand = (tokens: number) => formatUsd((tokens * astraRate * 1000) / 1e6)
  const phoneDefault = openaiTokens(4032, 3024, 'original') ?? 0
  const phoneHigh = openaiTokens(4032, 3024, 'high') ?? 0
  const phoneClaude = claudeTokens(4032, 3024, 'high').tokens
  const phoneClaudeSmall = claudeTokens(1024, 768, 'high').tokens

  const nameOf = (id: string) => PRICE_SNAPSHOT.find((m) => m.id === id)!.name
  const openaiName = nameOf(FEATURED.openai)
  const claudeName = nameOf(FEATURED.opus)

  const IMAGES = [
    { id: 'phone', label: 'Phone photo, 4032 × 3024', w: 4032, h: 3024 },
    { id: 'screenshot', label: 'Full-HD screenshot, 1920 × 1080', w: 1920, h: 1080 },
    { id: 'a4', label: 'A4 page scanned at 150 dpi, 1240 × 1754', w: 1240, h: 1754 },
    { id: 'thumb', label: 'Thumbnail, 512 × 512', w: 512, h: 512 },
  ]
  const MODELS = [
    { id: 'claude', label: claudeName, cls: 'm-claude' },
    { id: 'astra', label: `${openaiName}, default`, cls: 'm-astra' },
    { id: 'astrahigh', label: `${openaiName}, detail high`, cls: 'm-astrahigh' },
    { id: 'gemini', label: 'Gemini 4, default', cls: 'm-gemini' },
  ]

  // OpenAI's default `auto` behaves as `original` for this family.
  const rows = IMAGES.map((img) => ({
    ...img,
    values: {
      claude: claudeTokens(img.w, img.h, 'high').tokens,
      astra: openaiTokens(img.w, img.h, 'original') ?? 0,
      astrahigh: openaiTokens(img.w, img.h, 'high') ?? 0,
      gemini: GEMINI_DEFAULT_TOKENS,
    } as Record<string, number>,
  }))
  const fmt = (n: number) => n.toLocaleString('en-US')
  const maxTokens = Math.max(...rows.flatMap((r) => Object.values(r.values)))
  // One scale for all outlines: the widest image is 90 px.
  const SCALE = 90 / Math.max(...IMAGES.map((i) => i.w))
  const label = `Input tokens per image. ${rows
    .map((r) => `${r.label}: ${MODELS.map((m) => `${m.label} ${fmt(r.values[m.id])}`).join(', ')}`)
    .join('. ')}.`

  // Guarded like CachingSimulator: where ResizeObserver is missing (jsdom) the width is read once.
  let width = $state(0)
  let figure = $state<HTMLElement>()
  $effect(() => {
    const el = figure
    if (!el) return
    width = el.clientWidth
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => (width = el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  })
  // Bars take what is left of the row after the outline column (stacked below 520 px).
  const narrow = $derived(width > 0 && width < 520)
  const barMax = $derived(Math.max(120, Math.round(width) - (narrow ? 90 : 90 + 24 + 140)))
</script>

<div class="imgtok">
  <h3>A picture is tokens too</h3>
  <p data-testid="image-intro">Anthropic and OpenAI shrink an image that exceeds their size cap, cut it into squares (28 pixels a side for Claude, 32 for OpenAI) and charge for each square; {openaiName}’s default cap is so large that a phone photo goes through whole. Gemini 4 charges a flat {GEMINI_DEFAULT_TOKENS.toLocaleString('en-US')} tokens per image at its default setting, so a thumbnail costs more there than anywhere else.</p>

  <figure data-testid="image-tokens" role="img" aria-label={label} bind:this={figure}>
    <ul class="legend" aria-hidden="true">
      {#each MODELS as m}<li><span class={`sw ${m.cls}`}></span>{m.label}</li>{/each}
    </ul>
    {#each rows as r}
      <div class="row" class:narrow data-testid={`image-row-${r.id}`} aria-hidden="true">
        <div class="pic">
          <svg width="90" height={r.h * SCALE + 2} viewBox={`0 0 90 ${r.h * SCALE + 2}`}>
            <rect class="outline" x="0.5" y="0.5" width={r.w * SCALE} height={r.h * SCALE} />
          </svg>
          <div class="cap">{r.label}</div>
        </div>
        <div class="bars">
          {#each MODELS as m}
            <div class="bar">
              <div class={`fill ${m.cls}`} style:width={`${Math.max(2, (r.values[m.id] / maxTokens) * barMax)}px`}></div>
              <span class="num" data-testid={`image-count-${r.id}-${m.id}`}>{fmt(r.values[m.id])}</span>
            </div>
          {/each}
        </div>
      </div>
    {/each}
    <figcaption data-testid="image-caption">Input tokens per image; outlines drawn to scale.</figcaption>
  </figure>
  <p data-testid="image-phone">The phone photo is the trap. At {openaiName}’s default setting one photo costs {phoneDefault.toLocaleString('en-US')} tokens, or {perThousand(phoneDefault)} per thousand photos; asking for <code>detail: "high"</code> caps it at {phoneHigh.toLocaleString('en-US')} tokens, {perThousand(phoneHigh)} per thousand. On {claudeName} the same photo costs {phoneClaude.toLocaleString('en-US')} tokens, and {phoneClaudeSmall.toLocaleString('en-US')} if you shrink it to 1024 × 768 pixels before sending.</p>
  <p data-testid="image-pdf">A PDF sent to Claude is billed twice over: the text of each page, typically 1,500 to 3,000 tokens, and a picture of the page, up to 1,568 more.</p>
  <p class="sources">Sources: <a href="https://platform.claude.com/docs/en/build-with-claude/vision">Anthropic vision</a>, <a href="https://platform.claude.com/docs/en/build-with-claude/pdf-support">Anthropic PDF support</a>, <a href="https://developers.openai.com/api/docs/guides/images-vision">OpenAI images and vision</a>, <a href="https://aistudio.google.com/docs/media-resolution">Gemini media resolution</a>.</p>
</div>

<style>
  .imgtok p { line-height: 1.6; }
  figure { margin: 1rem 0; }
  .legend { display: flex; flex-wrap: wrap; gap: 0.3rem 1rem; list-style: none; padding: 0.4rem 0; margin: 0 0 0.5rem; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); font-size: 0.8rem; color: var(--ink-soft); }
  .sw { display: inline-block; width: 0.9rem; height: 0.6rem; margin-right: 0.35rem; }
  .m-claude { background: var(--rust); }
  .m-astra { background: var(--ink); }
  .m-astrahigh { background: var(--rust-soft); }
  .m-gemini { background: repeating-linear-gradient(135deg, var(--ink-soft) 0 2px, var(--parchment-light) 2px 4px); outline: 1px solid var(--ink-soft); outline-offset: -1px; }
  .row { display: flex; gap: 1.5rem; align-items: flex-start; padding: 0.6rem 0; border-bottom: 1px solid var(--line); }
  .row.narrow { flex-direction: column; gap: 0.5rem; }
  .pic { flex: 0 0 auto; }
  .row:not(.narrow) .pic { width: 140px; flex-basis: 140px; }
  .outline { fill: var(--parchment-light); stroke: var(--ink); stroke-width: 1; }
  .cap { font-size: 0.7rem; line-height: 1.3; color: var(--ink-soft); margin-top: 0.2rem; }
  .bars { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 0.25rem; }
  .bar { display: flex; align-items: center; gap: 0.4rem; }
  .fill { height: 0.9rem; flex: none; }
  .num { font-size: 0.8rem; font-variant-numeric: tabular-nums; color: var(--ink); white-space: nowrap; }
  .sources { font-size: 0.8rem; color: var(--ink-soft); }
  .imgtok p { line-height: 1.6; }
  figcaption { font-size: 0.8rem; color: var(--ink-soft); line-height: 1.5; margin-top: 0.5rem; }
</style>
