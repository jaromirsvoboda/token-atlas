<script lang="ts">
  import { pretokenize } from './pretokenize'
  import type { EncodingName } from './tokenize'

  // The pre-tokenization stage, made visible: the regex chops text into chunks
  // BEFORE any BPE merging, and merges never cross these boundaries.
  let text = $state('The price is 1234567, isn’t that a LotOfMoney?\n  indented')

  const ENCODINGS: { id: EncodingName; label: string }[] = [
    { id: 'gpt2', label: 'GPT-2 · r50k' },
    { id: 'cl100k', label: 'GPT-4 · cl100k' },
    { id: 'o200k', label: 'GPT-4o · o200k' },
  ]

  const chunksOf = $derived(
    Object.fromEntries(ENCODINGS.map((e) => [e.id, pretokenize(text, e.id)])),
  )

  const vis = (c: string) => c.replaceAll(' ', '␣').replaceAll('\n', '⏎')
</script>

<div class="rgx">
  <p>
    Before a single merge happens, a handwritten regex splits the text into
    chunks: words, digit groups, punctuation runs, whitespace. BPE then works
    <em>inside</em> each chunk and <strong>never merges across a boundary</strong>.
    Every GPT tokenizer since GPT-2 depends on such a regex. The three patterns
    differ, so the chunks do too:
  </p>

  <label class="field">
    <span class="sr-only">Text</span>
    <textarea data-testid="regex-input" rows="2" bind:value={text}></textarea>
  </label>

  {#each ENCODINGS as e (e.id)}
    <div class="row">
      <div class="row-head">
        <span class="enc">{e.label}</span>
        <span class="muted">{chunksOf[e.id].length} chunk{chunksOf[e.id].length === 1 ? '' : 's'}</span>
      </div>
      <div class="chunks" data-testid={`chunks-${e.id}`}>
        {#each chunksOf[e.id] as c, i (i)}
          <span class="pchunk" class:pchunk--alt={i % 2 === 1} data-chunk={c}>{vis(c)}</span>
        {/each}
      </div>
    </div>
  {/each}

  <p class="note muted" data-testid="regex-note">
    Watch the long number split into groups of at most three digits under
    cl100k and o200k; GPT-2 keeps the whole run. Under o200k, CamelCase breaks
    at the case change. A leading space stays glued to the word after it.
    The default spells <em>isn’t</em> with a curly apostrophe, which the
    patterns treat as punctuation; try a straight apostrophe (<code>isn't</code>) to
    see the contraction rule split off <code>'t</code>. The boundaries cap how
    far text can be compressed, because merges never cross them.
  </p>
</div>

<style>
  .rgx p {
    line-height: 1.6;
  }
  .field {
    display: block;
    margin: 1rem 0;
  }
  textarea {
    width: 100%;
    font: inherit;
    padding: 0.5rem;
    box-sizing: border-box;
  }
  .row {
    margin: 0.8rem 0;
  }
  .row-head {
    display: flex;
    gap: 0.6rem;
    align-items: baseline;
    margin-bottom: 0.3rem;
  }
  .enc {
    font-family: var(--mono, monospace);
    font-weight: 700;
    font-size: 0.85rem;
  }
  .chunks {
    display: flex;
    flex-wrap: wrap;
    /* No inter-chip gap (site-wide chip convention); the existing
       alternating backgrounds mark the boundaries. */
    column-gap: 0;
    row-gap: 2px;
    font-family: var(--mono, monospace);
  }
  .pchunk {
    display: inline-block;
    white-space: pre;
    padding: 0.1em 0.35em;
    border: 1px solid var(--line);
    border-radius: 3px;
    background: var(--parchment-light);
  }
  .pchunk--alt {
    background: var(--parchment-dark);
  }
  .note {
    font-size: 0.85rem;
    line-height: 1.55;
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
