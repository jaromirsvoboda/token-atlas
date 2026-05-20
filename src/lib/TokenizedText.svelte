<script lang="ts">
  import { tokenize, type EncodingName } from './tokenize'

  let {
    text,
    encoding = 'cl100k',
  }: { text: string; encoding?: EncodingName } = $props()

  // Pure local lookup — re-derives whenever text or encoding changes.
  const tokens = $derived(tokenize(text, encoding))
</script>

<span class="tokenized" data-testid="tokenized">{#each tokens as token, i (i)}<span
      class="token"
      class:token--alt={i % 2 === 1}
      data-token-id={token.id}
      title={`token id ${token.id}`}>{token.text}</span>{/each}</span>

<style>
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
  .tokenized {
    white-space: pre-wrap;
    word-break: break-word;
    font-family: ui-monospace, monospace;
    line-height: 2;
  }
  .token {
    border-radius: 3px;
    padding: 0.05em 0.1em;
    background: rgba(0, 0, 0, 0.06);
  }
  .token--alt {
    background: rgba(0, 0, 0, 0.13);
  }
</style>
