<script lang="ts">
  import TokenizedTextComponent from './TokenizedText.svelte'
  import { whenSectionNear } from './inView'
  import TokenInspector from './TokenInspector.svelte'
  import { countTokens, type Token } from './tokenize'

  let visible = $state(false)
  let TokenizedText = $state<typeof TokenizedTextComponent | null>(null)
  $effect(() => whenSectionNear('internals', () => {
    visible = true
    TokenizedText = TokenizedTextComponent
  }))

  // Vocabulary sizes = tiktoken n_vocab (the embedding-matrix dimension),
  // verified against Python tiktoken: cl100k_base = 100,277, o200k_base = 200,019.
  // (The merge-rank tables have 100,256 / 199,998 entries; n_vocab adds the
  // special tokens / id range.)
  const VOCAB = { cl100k: 100_277, o200k: 200_019 }

  // Default: a short multilingual string (Cyrillic word + emoji + CJK) chosen
  // because it makes the mechanism vivid — cl100k falls back to raw bytes where
  // o200k has whole tokens.
  let text = $state('Спасибо! 🙏 訂閱を解約')

  // One shared inspector strip for both splits (see TokenizedText).
  let active = $state<Token | null>(null)

  let clCount = $state(0)
  let oCount = $state(0)
  $effect(() => {
    if (!visible) return
    const t = text
    let cancelled = false
    Promise.all([countTokens(t, 'cl100k'), countTokens(t, 'o200k')]).then(
      ([cl, o]) => {
        if (!cancelled) {
          clCount = cl
          oCount = o
        }
      },
    )
    return () => {
      cancelled = true
    }
  })
</script>

<div class="internals">
  <p>
    A token count is a property of the <em>tokenizer</em>, not the model. So why
    do two OpenAI tokenizers (<code>cl100k_base</code> in GPT-3.5/4 and
    <code>o200k_base</code> in GPT-4o and newer) disagree so sharply on the same
    text? Edit the box and watch where they split.
  </p>

  <label class="field">
    <span class="sr-only">Text to tokenize</span>
    <textarea data-testid="internals-input" rows="2" bind:value={text}></textarea>
  </label>

  <div class="split">
    <div class="enc">
      <p class="enc-head">
        <span class="enc-name">cl100k_base</span>
        <span class="muted">GPT-3.5 / GPT-4</span>
        <span class="token-count"><strong data-testid="count-cl100k">{clCount}</strong> tokens</span>
      </p>
      <div data-testid="split-cl100k">
        <TokenizedText {text} encoding="cl100k" inspector={false} onhover={(t) => (active = t)} />
      </div>
    </div>
    <div class="enc">
      <p class="enc-head">
        <span class="enc-name">o200k_base</span>
        <span class="muted">GPT-4o and newer</span>
        <span class="token-count"><strong data-testid="count-o200k">{oCount}</strong> tokens</span>
      </p>
      <div data-testid="split-o200k">
        <TokenizedText {text} encoding="o200k" inspector={false} onhover={(t) => (active = t)} />
      </div>
    </div>
  </div>
  <TokenInspector token={active} />

  <p class="legend muted">
    The hatched <span class="chip-demo">◌</span> chips are <strong
      >byte-fallback fragments</strong
    >: a character the tokenizer has no token for, spilled into its raw UTF-8
    bytes. Hover any chip for its id and bytes.
  </p>

  <h3>Both are byte-level BPE: same algorithm, two stages</h3>
  <p>
    Each tokenizer runs in two steps. First a <strong>pre-tokenization regex</strong>
    chops the text into chunks (words, digit-groups, punctuation runs); merges
    can <em>never</em> cross those chunk boundaries. Then, inside each chunk, a
    greedy <strong>byte-pair merge loop</strong> repeatedly fuses the
    highest-priority adjacent pair found in its learned <em>merge table</em>.
    That merge table is the vocabulary.
  </p>

  <h3>Difference 1: the vocabulary, and where its budget was spent</h3>
  <p data-testid="vocab-sizes">
    <code>cl100k_base</code> has <strong>{VOCAB.cl100k.toLocaleString()}</strong> tokens;
    <code>o200k_base</code> has <strong>{VOCAB.o200k.toLocaleString()}</strong>, roughly double. But the
    win isn’t the raw size, it’s <em>where the extra ~100k slots went</em>.
    o200k learned whole tokens for Cyrillic words, more CJK characters, and
    emoji that cl100k never formed. The presumed cause is a more multilingual
    training corpus (OpenAI hasn’t published comparative corpus stats; this is
    inferred from the resulting vocabulary).
  </p>
  <p>
    When a tokenizer has <em>no</em> learned token for a character, it falls back
    to that character’s raw UTF-8 bytes. The base alphabet of all 256 byte
    values guarantees any text is encodable, but at a cost: <code>Спасибо</code>
    is one o200k token and six cl100k tokens; a CJK character (3 bytes) or an
    emoji (4 bytes) is one o200k token but several cl100k byte-fragments, the
    hatched chips above. Plain English barely differs, because Latin text is
    densely covered by both.
  </p>

  <h3>Difference 2: the pre-tokenization regex (a minor tweak)</h3>
  <p>
    The regexes differ too, but this is a tidy-up rather than the main event. Both cap
    digit runs at three (<code>1234567 → 123|456|7</code>); o200k additionally
    splits letter runs by <em>case</em> and Unicode letter category (handling
    CamelCase, combining marks and “other letters” more cleanly). It mostly
    changes chunk boundaries, not whether a script compresses well.
  </p>
  <details>
    <summary>The patterns, simplified (faithful to the shipped tables, lightly abridged)</summary>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex --><!-- The code sample can scroll horizontally. -->
    <pre tabindex="0"><code>cl100k: (?i:'s|'t|'re|'ve|'m|'ll|'d)|[^\r\n\p&lbrace;L&rbrace;\p&lbrace;N&rbrace;]?\p&lbrace;L&rbrace;+
        |\p&lbrace;N&rbrace;&lbrace;1,3&rbrace;| ?[^\s\p&lbrace;L&rbrace;\p&lbrace;N&rbrace;]+[\r\n]*|\s+

o200k:  ...[\p&lbrace;Lu&rbrace;\p&lbrace;Lt&rbrace;\p&lbrace;Lm&rbrace;\p&lbrace;Lo&rbrace;\p&lbrace;M&rbrace;]*[\p&lbrace;Ll&rbrace;...]+
        |\p&lbrace;N&rbrace;&lbrace;1,3&rbrace;| ?[^\s\p&lbrace;L&rbrace;\p&lbrace;N&rbrace;]+[\r\n/]*|\s+</code></pre>
  </details>

  <h3>“Better” is a trade-off, not a free lunch</h3>
  <p>
    A bigger vocabulary compresses text into fewer tokens, which is cheaper to
    send and fits more in the context window. But the token-embedding matrix is
    <code>vocab × d_model</code>, so doubling the vocabulary doubles those rows
    (and the final softmax). Returns diminish: English hardly moves, and rarer
    tokens get less training signal, which is exactly how
    <em>undertrained “glitch” tokens</em> are born.
  </p>
</div>

<style>
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
  .internals p {
    line-height: 1.6;
  }
  h3 {
    font-family: var(--display, serif);
    font-size: 1.1rem;
    margin: 1.8rem 0 0.4rem;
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
  .split {
    display: grid;
    gap: 1rem;
    margin: 1rem 0 0.5rem;
  }
  @media (min-width: 680px) {
    .split {
      grid-template-columns: 1fr 1fr;
    }
  }
  .enc {
    border: 1px solid var(--line);
    border-radius: 5px;
    padding: 0.6rem 0.7rem;
  }
  .enc-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.4rem;
    margin: 0 0 0.5rem;
    font-size: 0.9rem;
  }
  .enc-name {
    font-family: var(--mono, monospace);
    font-weight: 700;
  }
  .token-count {
    margin-left: auto;
    white-space: nowrap;
  }
  .enc-head strong {
    font-variant-numeric: tabular-nums;
  }
  .legend {
    font-size: 0.85rem;
    line-height: 1.5;
  }
  .chip-demo {
    border: 1px dashed var(--rust);
    border-radius: 3px;
    padding: 0 0.25em;
    color: var(--rust);
    font-family: var(--mono, monospace);
  }
  details {
    margin-top: 0.6rem;
    font-size: 0.85rem;
  }
  summary {
    cursor: pointer;
    color: var(--ink-soft);
  }
  pre {
    overflow-x: auto;
    background: var(--parchment-light);
    border: 1px solid var(--line);
    border-radius: 4px;
    padding: 0.6rem;
    font-size: 0.78rem;
    line-height: 1.45;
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
