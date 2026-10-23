<script lang="ts">
  import type { Token } from './tokenize'

  // The site-wide token chip row: flush chips (no inter-chip gap),
  // alternating parchment fills marking the boundaries. The parent supplies
  // the tokens and feeds the inspected one into a TokenInspector strip.
  let {
    tokens,
    onhover,
  }: { tokens: Token[]; onhover?: (token: Token | null) => void } = $props()

  let hovered = $state<number | null>(null)
  let pinned = $state<number | null>(null)
  let focusIndex = $state(0)
  const inspected = $derived(hovered ?? pinned)
  function setHovered(i: number | null) {
    hovered = i
    onhover?.(inspected === null ? null : (tokens[inspected] ?? null))
  }
  function togglePin(i: number) {
    pinned = pinned === i ? null : i
    hovered = null
    onhover?.(pinned === null ? null : (tokens[pinned] ?? null))
  }
  function moveFocus(event: KeyboardEvent, i: number) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      togglePin(i)
      return
    }
    let next = i
    switch (event.key) {
      case 'ArrowRight': next = Math.min(i + 1, tokens.length - 1); break
      case 'ArrowLeft': next = Math.max(i - 1, 0); break
      case 'Home': next = 0; break
      case 'End': next = tokens.length - 1; break
      default: return
    }
    event.preventDefault()
    focusIndex = next
    const row = (event.currentTarget as HTMLElement).parentElement
    row?.querySelectorAll<HTMLElement>('[role="option"]')[next]?.focus()
  }

  // Show whitespace as glyphs so each token reads as one chip (a bordered box
  // around a bare space looks empty, and pre-wrap would break lines mid-token).
  const vis = (t: string) => t.replaceAll(' ', '␣').replaceAll('\n', '⏎')
</script>

<span class="tokenized" data-testid="tokenized" role="listbox" aria-label="Tokens">{#each tokens as token, i (i)}<span
      class="token"
      class:token--alt={i % 2 === 1}
      class:token--hover={inspected === i}
      class:token--bytes={token.text === ''}
      data-token-id={token.id}
      role="option"
      aria-selected={inspected === i}
      tabindex={i === focusIndex ? 0 : -1}
      aria-label={`Token ${token.id}: ${token.text === '' ? 'partial UTF-8 byte sequence' : token.text}`}
      onkeydown={(event) => moveFocus(event, i)}
      onclick={() => togglePin(i)}
      onmouseenter={() => setHovered(i)}
      onmouseleave={() => {
        if (hovered === i) setHovered(null)
      }}
      onfocus={() => { focusIndex = i; setHovered(i) }}
      onblur={() => {
        if (hovered === i) setHovered(null)
      }}>{vis(token.text)}</span>{#if token.text.includes('\n')}<br />{/if}{/each}</span>

<style>
  .tokenized {
    display: inline;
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
    cursor: pointer;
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
</style>
