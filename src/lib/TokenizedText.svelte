<script lang="ts">
  import { tokenize, type EncodingName, type Token } from './tokenize'

  let {
    text,
    encoding = 'cl100k',
  }: { text: string; encoding?: EncodingName } = $props()

  // Tokenizing is now async (encodings lazy-load on first use). Recompute
  // whenever text/encoding change; ignore stale results if they change again
  // before the promise resolves.
  let tokens = $state<Token[]>([])
  $effect(() => {
    const currentText = text
    const currentEncoding = encoding
    let cancelled = false
    tokenize(currentText, currentEncoding).then((result) => {
      if (!cancelled) tokens = result
    })
    return () => {
      cancelled = true
    }
  })

  let hovered = $state<number | null>(null)
  const active = $derived(hovered === null ? null : (tokens[hovered] ?? null))

  const toHex = (bytes: number[]) =>
    bytes.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')

  // Show whitespace as glyphs so each token reads as one chip (a bordered box
  // around a bare space looks empty, and pre-wrap would break lines mid-token).
  const vis = (t: string) => t.replaceAll(' ', '␣').replaceAll('\n', '⏎')
</script>

<div class="wrap"><span class="tokenized" data-testid="tokenized">{#each tokens as token, i (i)}<span
      class="token"
      class:token--alt={i % 2 === 1}
      class:token--hover={hovered === i}
      class:token--bytes={token.text === ''}
      data-token-id={token.id}
      role="button"
      tabindex="0"
      aria-label={`token ${token.id}: ${token.text === '' ? 'partial byte' : token.text}`}
      onmouseenter={() => (hovered = i)}
      onmouseleave={() => {
        if (hovered === i) hovered = null
      }}
      onfocus={() => (hovered = i)}
      onblur={() => {
        if (hovered === i) hovered = null
      }}>{vis(token.text)}</span>{#if token.text.includes('\n')}<br />{/if}{/each}</span>

{#if active}
  <div class="token-tooltip" data-testid="token-tooltip" role="tooltip">
    <div class="row">id <strong>{active.id}</strong></div>
    <div class="row">
      {active.bytes.length} byte{active.bytes.length === 1 ? '' : 's'}:
      <code>{toHex(active.bytes)}</code>
    </div>
    {#if active.text !== ''}
      <div class="row">text <code>{JSON.stringify(active.text)}</code></div>
    {:else}
      <div class="row">partial UTF-8 byte sequence</div>
    {/if}
  </div>
{/if}
</div>

<style>
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
  .wrap {
    /* Anchor for the absolutely-positioned tooltip. The tooltip must NOT
       participate in layout: inserting it in-flow on hover shifted all
       content below (reported as an uncomfortable jump). */
    position: relative;
    display: block;
  }
  .tokenized {
    display: block;
    font-family: var(--mono, ui-monospace, monospace);
    line-height: 2.1;
  }
  .token {
    display: inline-block;
    white-space: pre;
    border-radius: 3px;
    padding: 0.05em 0.2em;
    /* No inter-chip gap: with margins here, the chip row read as spaced
       buttons and amplified the hover wobble. Alternating backgrounds and
       borders keep the boundaries legible. */
    margin: 0;
    background: var(--parchment-light);
    border: 1px solid var(--line);
    cursor: help;
  }
  .token--alt {
    background: var(--parchment-dark);
  }
  /* Byte-fallback fragment: a token whose bytes don't form a whole character on
   * their own (the tokenizer had no merge for this char, so it spilled to raw
   * UTF-8 bytes). Marked so the fragmentation is visible. */
  .token--bytes {
    min-width: 0.7em;
    background: repeating-linear-gradient(
      45deg,
      var(--parchment-dark),
      var(--parchment-dark) 3px,
      transparent 3px,
      transparent 6px
    );
    border-style: dashed;
    border-color: var(--rust);
  }
  .token--bytes::after {
    content: '◌';
    color: var(--rust);
    opacity: 0.7;
  }
  .token--hover {
    border-color: var(--rust);
    box-shadow: 0 0 0 1px var(--rust);
  }
  .token-tooltip {
    position: absolute;
    top: calc(100% + 0.3rem);
    left: 0;
    z-index: 20;
    max-width: 100%;
    overflow-wrap: anywhere;
    background: var(--parchment-light, #f3ead9);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
    padding: 0.5rem 0.75rem;
    border: 1px solid rgba(0, 0, 0, 0.2);
    border-radius: 4px;
    font-size: 0.85rem;
    width: fit-content;
  }
  .token-tooltip .row + .row {
    margin-top: 0.15rem;
  }
  code {
    font-family: ui-monospace, monospace;
  }
</style>
