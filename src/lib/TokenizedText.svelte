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

<div class="inspector" aria-live="polite">
  {#if active}
    <span data-testid="token-tooltip" role="status">
      <span class="f"><span class="k">id</span> <strong>{active.id}</strong></span>
      <span class="f"
        ><span class="k">{active.bytes.length} byte{active.bytes.length === 1 ? '' : 's'}</span>
        <code>{toHex(active.bytes)}</code></span
      >
      <span class="f"
        ><span class="k">text</span>
        {#if active.text !== ''}<code>{JSON.stringify(active.text)}</code
          >{:else}<span class="frag">partial UTF-8 byte sequence</span>{/if}</span
      >
    </span>
  {:else}
    <span class="hint">hover a token to inspect its id and bytes</span>
  {/if}
</div>
</div>

<style>
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
  .wrap {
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
  /* Specimen-label strip: a one-line caption slot that is ALWAYS part of the
     layout (min-height reserves it), so hovering never shifts the page and
     never covers the prose below. Idle, it shows a muted hint. */
  .inspector {
    min-height: 1.5em;
    margin-top: 0.35rem;
    font-size: 0.85rem;
    line-height: 1.5;
    color: var(--ink, #3a3226);
    overflow-wrap: anywhere;
  }
  .inspector .hint {
    color: var(--ink-faded, #8a7d68);
    font-style: italic;
  }
  /* Map-legend structure: each field gets a small-caps label, fields are
     separated by thin vertical rules so id / bytes / text read as three
     distinct columns rather than one run-on line. */
  .inspector .f {
    white-space: nowrap;
  }
  .inspector .f + .f {
    margin-left: 0.9em;
    padding-left: 0.9em;
    border-left: 1px solid var(--line, rgba(0, 0, 0, 0.2));
  }
  .inspector .k {
    font-family: var(--display, serif);
    font-size: 0.72rem;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--ink-faded, #8a7d68);
  }
  .inspector .frag {
    font-style: italic;
    color: var(--ink-faded, #8a7d68);
  }
  /* The monospace/bold inline boxes have taller font metrics than the idle
     hint line; cap them so swapping hint <-> details never changes the line
     box height (even 1px of drift reads as a hover wobble). */
  .inspector code,
  .inspector strong,
  .inspector .k {
    line-height: 1;
  }
  code {
    font-family: ui-monospace, monospace;
  }
</style>
