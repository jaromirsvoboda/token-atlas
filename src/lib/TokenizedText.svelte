<script lang="ts">
  import { tokenize, type EncodingName, type Token } from './tokenize'
  import TokenChips from './TokenChips.svelte'
  import TokenInspector from './TokenInspector.svelte'

  // Text in, inspectable chip row out: tokenizes the text and composes the
  // site-wide TokenChips row with its TokenInspector strip. Components that
  // already hold Token[] (or share one inspector across several rows) use
  // the two pieces directly instead.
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

  let active = $state<Token | null>(null)
</script>

<div class="wrap">
  <TokenChips {tokens} onhover={(t) => (active = t)} />
  <TokenInspector token={active} />
</div>

<style>
  .wrap {
    display: block;
  }
</style>
