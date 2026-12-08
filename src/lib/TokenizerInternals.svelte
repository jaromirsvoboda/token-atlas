<script lang="ts">
  import SectionRef from './SectionRef.svelte'
  import TokenizedTextComponent from './TokenizedText.svelte'
  import { whenSectionNear } from './inView'
  import TokenInspector from './TokenInspector.svelte'
  import { countTokens, type Token } from './tokenize'
  import { sharedPin } from './sharedPin.svelte'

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
  let text = $state('Спасибо! 🙏 購読を解約')

  // One shared inspector strip for both splits (see TokenizedText), and
  // so one pin across them.
  let active = $state<Token | null>(null)
  const pin = sharedPin()

  // null while counting: "…", then "?" if a tokenizer never arrives.
  let clCount = $state<number | null>(null)
  let oCount = $state<number | null>(null)
  // Per tokenizer: one blocked chunk must not blank the other's count.
  let failed = $state<{ cl100k?: boolean; o200k?: boolean }>({})
  const shownCount = (n: number | null, enc: 'cl100k' | 'o200k') => n ?? (failed[enc] ? '?' : '…')
  $effect(() => {
    if (!visible) return
    const t = text
    let cancelled = false
    Promise.allSettled([countTokens(t, 'cl100k'), countTokens(t, 'o200k')]).then(([cl, o]) => {
      if (cancelled) return
      clCount = cl.status === 'fulfilled' ? cl.value : null
      oCount = o.status === 'fulfilled' ? o.value : null
      failed = { cl100k: cl.status === 'rejected', o200k: o.status === 'rejected' }
    })
    return () => {
      cancelled = true
    }
  })
</script>

<div class="internals">
  <p>
    GPT-3.5 and GPT-4 use <code>cl100k_base</code>; GPT-4o and the GPT-5
    family use <code>o200k_base</code>. Edit the text to compare their splits.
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
        <span class="token-count"><strong data-testid="count-cl100k">{shownCount(clCount, 'cl100k')}</strong> token{clCount === 1 ? '' : 's'}</span>
      </p>
      <div data-testid="split-cl100k">
        <TokenizedText {text} encoding="cl100k" inspector={false} label="cl100k_base, GPT-4" {pin} onhover={(t) => (active = t)} />
      </div>
    </div>
    <div class="enc">
      <p class="enc-head">
        <span class="enc-name">o200k_base</span>
        <span class="muted">GPT-4o / GPT-5</span>
        <span class="token-count"><strong data-testid="count-o200k">{shownCount(oCount, 'o200k')}</strong> token{oCount === 1 ? '' : 's'}</span>
      </p>
      <div data-testid="split-o200k">
        <TokenizedText {text} encoding="o200k" inspector={false} label="o200k_base, GPT-4o" {pin} onhover={(t) => (active = t)} />
      </div>
    </div>
  </div>
  <TokenInspector token={active} />

  <p class="legend muted">
    Hatched <span class="chip-demo">◌</span> chips are byte fragments of a
    character the tokenizer has no token for (see <SectionRef n={2} />).
  </p>

  <h3>How both work: a regex, then merges</h3>
  <p>
    First, a handwritten <strong>pre-tokenization regex</strong> cuts the text
    into chunks (words, digit groups, punctuation runs), and no merge ever
    crosses from one chunk into the next. Then, inside each chunk, the
    tokenizer applies the merges it learned in training (the process <SectionRef n={3} />
    animates), earliest-learned first, until no learned pair is left to fuse. That merge table, the 256
    single bytes it starts from and a few special tokens make up the
    vocabulary.
  </p>

  <h3>Difference 1: where the vocabulary budget went</h3>
  <p data-testid="vocab-sizes">
    <code>cl100k_base</code> has {VOCAB.cl100k.toLocaleString()} tokens and
    <code>o200k_base</code> has {VOCAB.o200k.toLocaleString()}, roughly double.
    With about 100,000 more slots, o200k learned whole tokens for Cyrillic
    words, more CJK (Chinese, Japanese and Korean) characters and common emoji that cl100k never formed.
    OpenAI has not published comparative statistics on the two training
    corpora, but the new vocabulary points to a more multilingual corpus.
  </p>
  <p>
    The box at the top of this section shows what a missing token costs. <code>Спасибо</code> is
    <strong>one o200k token and six cl100k tokens</strong>, and 約 is one o200k
    token but two byte fragments in cl100k. A whole-character token helps only
    when the text matches it exactly. 🙏 alone is a single o200k token, but the
    ␣🙏 in the default text, with its leading space, splits into two byte
    fragments.
    Plain English barely differs between the
    two, because both vocabularies cover Latin text densely.
  </p>

  <h3>Difference 2: the pre-tokenization regex</h3>
  <p>
    The regexes differ less. Both cap digit runs at three, which is where <SectionRef n={4} />’s
    <code>123|456|7</code> comes from. They part ways on letters. o200k splits
    a run of letters where the <em>case</em> or the Unicode letter category
    changes, so CamelCase becomes Camel and Case, and it keeps a combining
    mark in its word’s chunk, where cl100k splits the word at the mark.
  </p>
  <p>
    Both patterns let a run of punctuation carry on into the line breaks
    after it, and o200k’s takes in slashes as well, so the count for a
    string can depend on what comes before it. On its own,
    <code>\n//</code> is two chunks and two o200k tokens (IDs 198 and 393).
    After <code>~</code> it joins the tilde’s chunk and becomes the single
    token ID 3914, which encoding <code>\n//</code> alone never produces. In
    cl100k only the line break joins the tilde. In both tokenizers
    <code>~\n//</code> costs two tokens, while <code>~</code> and
    <code>\n//</code> counted separately cost three. Counting a prompt piece
    by piece can get the total wrong.
  </p>
  <p>
    The box above changes vocabulary, merges and regex at once and cannot
    separate them. The byte fragments in non-Latin scripts are still the
    vocabulary’s doing, because the regex only decides where each chunk ends.
  </p>
  <details>
    <summary>The two patterns, abridged</summary>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex --><!-- The code sample can scroll horizontally. -->
    <pre tabindex="0"><code>cl100k: (?i:'s|'t|'re|'ve|'m|'ll|'d)|[^\r\n\p&lbrace;L&rbrace;\p&lbrace;N&rbrace;]?\p&lbrace;L&rbrace;+
        |\p&lbrace;N&rbrace;&lbrace;1,3&rbrace;| ?[^\s\p&lbrace;L&rbrace;\p&lbrace;N&rbrace;]+[\r\n]*|\s+

o200k:  ...[\p&lbrace;Lu&rbrace;\p&lbrace;Lt&rbrace;\p&lbrace;Lm&rbrace;\p&lbrace;Lo&rbrace;\p&lbrace;M&rbrace;]*[\p&lbrace;Ll&rbrace;...]+
        |\p&lbrace;N&rbrace;&lbrace;1,3&rbrace;| ?[^\s\p&lbrace;L&rbrace;\p&lbrace;N&rbrace;]+[\r\n/]*|\s+</code></pre>
  </details>
</div>

<style>
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
  .internals p {
    line-height: 1.6;
  }
  /* No local h3 rule: the page's subheads share one style (design P2-7). */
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
</style>
