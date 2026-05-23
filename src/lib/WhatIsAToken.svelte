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

  const MARKERS = [
    { mark: 'Ġ', who: 'GPT-2 / GPT-style byte-level BPE', means: 'a leading space (“Ġthe” = “ the”)' },
    { mark: '▁', who: 'SentencePiece (T5, Llama 1/2)', means: 'a word boundary / space' },
    { mark: '##', who: 'WordPiece (BERT)', means: 'a continuation, glued to the previous piece' },
  ]
</script>

<div class="what">
  <p>
    A “token” is a chunk the tokenizer learned during training: neither a letter
    nor a word, but whatever the training corpus repeated often enough to earn
    its own slot. The same text is, at once, a sequence of
    <strong>characters</strong>, a longer sequence of <strong>bytes</strong>,
    and a shorter sequence of <strong>tokens</strong>. Type something and watch
    all three.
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
    <div class="stat"><strong data-testid="tokens-count">{tokens}</strong> tokens <span class="muted">(o200k)</span></div>
  </div>

  <div data-testid="token-split"><TokenizedText {text} encoding="o200k" /></div>

  <p class="byte-floor muted" data-testid="byte-floor">
    Every tokenizer’s alphabet bottoms out at the <strong>256 possible byte
    values</strong>, so <em>any</em> input is encodable: there is no “unknown”.
    When a character was never frequent enough to earn its own token, it falls
    back to its raw UTF-8 bytes: the hatched <span class="chip">◌</span> chips
    above are those byte fragments (a 🍓 is 4 bytes; a rare CJK glyph, 3–4). Hover
    any chip for its id and bytes.
  </p>

  <h3>Where did the spaces go? The boundary-marker decoder ring</h3>
  <p>
    Tokenizers have to encode <em>word boundaries</em> too. Each family marks
    them differently, so the same token shows up wearing a different costume:
  </p>
  <table class="ring" data-testid="decoder-ring">
    <thead>
      <tr><th scope="col">Marker</th><th scope="col">Tokenizer</th><th scope="col">Means</th></tr>
    </thead>
    <tbody>
      {#each MARKERS as m (m.mark)}
        <tr><td class="mark">{m.mark}</td><td>{m.who}</td><td>{m.means}</td></tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
  .what p {
    line-height: 1.6;
  }
  h3 {
    font-family: var(--display, serif);
    font-size: 1.1rem;
    margin: 1.8rem 0 0.4rem;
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
  .ring {
    border-collapse: collapse;
    width: 100%;
    font-size: 0.92rem;
  }
  .ring th,
  .ring td {
    text-align: left;
    padding: 0.35rem 0.5rem;
    border-bottom: 1px solid var(--line);
  }
  .ring .mark {
    font-family: var(--mono, monospace);
    font-weight: 700;
    font-size: 1.1rem;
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
