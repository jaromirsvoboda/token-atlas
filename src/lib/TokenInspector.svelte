<script lang="ts">
  import type { Token } from './tokenize'

  // Specimen-label strip for the chip rows: a one-line caption slot that is
  // ALWAYS part of the layout (min-height reserves it), so hovering never
  // shifts the page and never covers the prose below. Idle, it shows a
  // muted hint.
  let { token }: { token: Token | null } = $props()

  const toHex = (bytes: number[]) =>
    bytes.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')
</script>

<div class="inspector" aria-live="polite">
  {#if token}
    <span data-testid="token-tooltip" role="status">
      <span class="f"><span class="k">ID</span> <strong>{token.id}</strong></span>
      <span class="f"
        ><span class="k">{token.bytes.length} byte{token.bytes.length === 1 ? '' : 's'}</span>
        <code>{toHex(token.bytes)}</code></span
      >
      <span class="f"
        ><span class="k">Text</span>
        {#if token.text !== ''}<code>{JSON.stringify(token.text)}</code
          >{:else}<span class="frag">partial UTF-8 byte sequence</span>{/if}</span
      >
    </span>
  {:else}
    <span class="hint">Hover over or tap a token to inspect its ID and bytes.</span>
  {/if}
</div>

<style>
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
