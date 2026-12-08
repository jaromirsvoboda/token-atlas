<script module lang="ts">
  /** Most chips one row draws. Counts elsewhere stay exact; past this a
   *  pasted book would become hundreds of thousands of DOM nodes. */
  export const MAX_DRAWN = 2_000
</script>

<script lang="ts">
  import { isEncodingLoaded, tokenize, type EncodingName, type Token } from './tokenize'
  import TokenChips from './TokenChips.svelte'
  import TokenInspector from './TokenInspector.svelte'

  // Text in, inspectable chip row out: tokenizes the text and composes the
  // site-wide TokenChips row with its TokenInspector strip. Components that
  // already hold Token[] (or share one inspector across several rows) use
  // the two pieces directly instead.
  // `inspector={false}` + `onhover` lets a parent with several side-by-side
  // instances (comparison columns, before/after splits) share ONE inspector
  // strip instead of stacking an idle hint under every row.
  let {
    text,
    encoding = 'cl100k',
    inspector = true,
    label,
    onhover,
  }: {
    text: string
    encoding?: EncodingName
    inspector?: boolean
    /** Names the chip row for screen readers (forwarded to TokenChips). */
    label?: string
    onhover?: (token: Token | null) => void
  } = $props()

  // Tokenizing is now async (encodings lazy-load on first use). Recompute
  // whenever text/encoding change; ignore stale results if they change again
  // before the promise resolves. While a tokenizer's tables are on their way
  // the row says so. If they never arrive (a redeploy renamed the chunk, the
  // connection dropped) it says that and drops the old chips, so the row
  // never shows the tokens of a text that is no longer in the box.
  let tokens = $state<Token[]>([])
  let status = $state<'loading' | 'ready' | 'failed'>('loading')
  $effect(() => {
    const currentText = text
    const currentEncoding = encoding
    let cancelled = false
    if (!isEncodingLoaded(currentEncoding)) {
      tokens = []
      status = 'loading'
    }
    tokenize(currentText, currentEncoding).then(
      (result) => {
        if (cancelled) return
        tokens = result
        status = 'ready'
      },
      () => {
        if (cancelled) return
        tokens = []
        status = 'failed'
      },
    )
    return () => {
      cancelled = true
    }
  })

  const drawn = $derived(tokens.length > MAX_DRAWN ? tokens.slice(0, MAX_DRAWN) : tokens)

  let active = $state<Token | null>(null)
</script>

<div class="wrap">
  {#if status !== 'ready'}
    <p class="note" data-testid="tokenizer-status" role="status">
      {status === 'loading'
        ? 'Loading the tokenizer…'
        : 'The tokenizer could not be loaded. Reload the page to try again.'}
    </p>
  {/if}
  <TokenChips
    tokens={drawn}
    {label}
    onhover={(t) => {
      active = t
      onhover?.(t)
    }}
  />
  {#if tokens.length > drawn.length}
    <p class="note" data-testid="chips-capped">
      {`Showing the first ${drawn.length.toLocaleString('en-US')} of ${tokens.length.toLocaleString('en-US')} tokens.`}
    </p>
  {/if}
  {#if inspector}
    <TokenInspector token={active} />
  {/if}
</div>

<style>
  .wrap {
    display: block;
  }
  .note {
    margin: 0.35rem 0;
    font-size: 0.85rem;
    font-style: italic;
    color: var(--ink-soft);
  }
</style>
