<script lang="ts">
  import TokenizedText from './TokenizedText.svelte'
  import { countTokens } from './tokenize'

  // §2: build the core intuition — a token is neither a letter nor a word; it
  // is a chunk a tokenizer learned, and underneath everything is bytes.
  let text = $state('café 🍓 𠜎')

  const EXAMPLES = ['café 🍓 𠜎', 'the', 'strawberry', '価格', '🇺🇦', '\t  if x:']

  const chars = $derived([...text].length)
  const bytes = $derived(new TextEncoder().encode(text).length)

  let tokens = $state(0)
  $effect(() => {
    const t = text
    let cancelled = false
    countTokens(t, 'o200k').then((n) => {
      if (!cancelled) tokens = n
    })
    return () => {
      cancelled = true
    }
  })

</script>

<div class="what">
  <p>
    A token is a chunk of text the tokenizer learned when it was built, before
    the model ever trained. It is not necessarily a letter or a word, but whatever
    the tokenizer’s training text repeated often enough to earn a slot. The same text can be
    counted three ways: as <strong>characters</strong>, as UTF-8
    <strong>bytes</strong>, and as <strong>tokens</strong>. For common text, the
    token count is the lowest of the three. For rare characters, tokens can
    outnumber characters, as they do in the default example below. Type something
    and watch all three.
  </p>

  <label class="field">
    <span class="sr-only">Text</span>
    <input data-testid="what-input" bind:value={text} />
  </label>
  <div class="examples">
    {#each EXAMPLES as ex (ex)}
      <button type="button" onclick={() => (text = ex)}>{ex || '␣'}</button>
    {/each}
  </div>

  <div class="counts">
    <div class="stat"><strong data-testid="chars-count">{chars}</strong> characters</div>
    <div class="stat"><strong data-testid="bytes-count">{bytes}</strong> UTF-8 bytes</div>
    <div class="stat"><strong data-testid="tokens-count">{tokens}</strong> tokens <span class="muted">(GPT-4o’s tokenizer, o200k)</span></div>
  </div>

  <div data-testid="token-split"><TokenizedText {text} encoding="o200k" /></div>

  <p class="byte-floor muted" data-testid="byte-floor">
    The tokenizers on this page (GPT-2, GPT-4, GPT-4o and Llama 3) all start
    from the <strong>256 possible byte values</strong>, so any valid text can
    be encoded, and none of them needs an “unknown” token. A character that
    never earned a token of its own is stored as UTF-8 byte fragments, drawn
    as hatched <span class="chip">◌</span> chips. In the default text, 🍓
    (4 bytes) becomes two such fragments, and the rare CJK character 𠜎
    (4 bytes) becomes four, while a common emoji such as 🙏 is a single token.
    This page draws a leading space as ␣ and a newline as ⏎.
  </p>

</div>

<style>
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
  .what p {
    line-height: 1.6;
  }
  .field {
    display: block;
    margin: 1rem 0 0.5rem;
  }
  input {
    width: 100%;
    font: inherit;
    padding: 0.5rem;
    box-sizing: border-box;
  }
  .examples {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-bottom: 1rem;
  }
  .examples button {
    font: inherit;
    font-size: 0.85rem;
    padding: 0.1rem 0.5rem;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .counts {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    margin: 0.5rem 0 1rem;
  }
  .stat strong {
    font-size: 1.4rem;
    font-variant-numeric: tabular-nums;
  }
  .byte-floor {
    font-size: 0.9rem;
    line-height: 1.55;
    margin-top: 1rem;
  }
  .chip {
    border: 1px dashed var(--rust);
    border-radius: 3px;
    padding: 0 0.25em;
    color: var(--rust);
    font-family: var(--mono, monospace);
  }
  .muted {
    color: var(--ink-soft);
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
</style>
