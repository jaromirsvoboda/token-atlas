<script lang="ts">
  // Reusable figure component for shipped imagery. Three modes:
  //   - "hero":     full-column-width section opener with caption + credit
  //   - "inline":   in-text figure (default); honours intrinsic width
  //   - "ornament": small decorative element, no caption or credit shown
  // All modes lazy-load and decode async so they don't block the LCP.
  //
  // Verbatim license + provenance for every src live in data/credits.ts and
  // are surfaced at the page foot by Credits.svelte. The `credit` prop here
  // is the short courtesy line shown beneath the image — keep it brief.

  interface Props {
    src: string
    alt: string
    caption?: string
    credit?: string
    mode?: 'hero' | 'inline' | 'ornament'
    width?: number
    height?: number
  }

  let {
    src,
    alt,
    caption,
    credit,
    mode = 'inline',
    width,
    height,
  }: Props = $props()
</script>

<figure class="plate plate--{mode}" data-testid="plate">
  <img
    {src}
    {alt}
    {width}
    {height}
    loading="lazy"
    decoding="async"
  />
  {#if mode !== 'ornament' && (caption || credit)}
    <figcaption>
      {#if caption}<span class="caption">{caption}</span>{/if}
      {#if credit}<span class="credit">{credit}</span>{/if}
    </figcaption>
  {/if}
</figure>

<style>
  .plate {
    margin: 1.5rem 0;
    text-align: center;
  }
  .plate img {
    max-width: 100%;
    height: auto;
    /* Tone the image to match the parchment field. Multiply blends the
     * white paper of the scan into the page's parchment tone so the image
     * sits ON the page rather than being a bright white tile. */
    mix-blend-mode: multiply;
  }
  @media (prefers-color-scheme: dark) {
    .plate img {
      /* In dark mode (lantern-light leather), invert + multiply gives the
       * "warm ink on dark surface" feel; otherwise scans look like flashlights. */
      filter: invert(0.92) sepia(0.3) hue-rotate(-10deg);
      mix-blend-mode: screen;
    }
  }

  .plate--hero img {
    width: 100%;
    max-width: 100%;
    /* Hairline frame referencing the cartouche treatment, but without the
     * inset double-rule (that competes with the image content). */
    border: 1px solid var(--line);
    padding: 0.4rem;
    background: var(--parchment-light);
  }

  .plate--ornament {
    margin: 1rem 0;
  }
  .plate--ornament img {
    max-width: 240px;
  }

  figcaption {
    display: block;
    margin-top: 0.55rem;
    font-size: 0.85rem;
    line-height: 1.45;
    color: var(--ink-soft);
  }
  .caption {
    font-family: var(--hand, serif);
    font-style: italic;
  }
  .credit {
    font-size: 0.75rem;
    letter-spacing: 0.04em;
    display: block;
    margin-top: 0.2rem;
    color: var(--ink-soft);
    opacity: 0.85;
  }
</style>
