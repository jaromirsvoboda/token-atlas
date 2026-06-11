<script lang="ts">
  import { tokenize, type Token } from './tokenize'

  // §1 companion. The point of this demo is the SPLIT — how surrounding
  // characters re-cut the same word into different chunks. Each line of the
  // textarea is tokenized independently and rendered as its own row of chips
  // so the contrast is immediate: `"strawberry"` and ` strawberry` and
  // `,strawberry` end up as three visibly different chip patterns even though
  // they share every letter.
  //
  // Earlier versions of this component had a per-letter counter ("the letter r
  // appears N times") and a spell-it-out toggle. Both were dropped on user
  // feedback: the counter distracted from the split, and the toggle's point is
  // delivered verbally in the closing note ("spelling the word out turns each
  // letter into its own token") without needing a live demo.

  // Default-line order matches the order the opening paragraph introduces the
  // contexts (leading-space → quoted → comma). Putting the single-token
  // ␣strawberry row first makes the connection to StrawberryHook's #73700
  // hero visible immediately; rows 2-3 then show the same word re-split.
  let word = $state(' strawberry\n"strawberry"\n,strawberry')

  let lineTokens = $state<Token[][]>([])
  $effect(() => {
    const lines = word.split('\n')
    let cancelled = false
    Promise.all(
      lines.map((l) =>
        l === '' ? Promise.resolve([] as Token[]) : tokenize(l, 'cl100k'),
      ),
    ).then((results) => {
      if (!cancelled) lineTokens = results
    })
    return () => {
      cancelled = true
    }
  })

  // Whitespace visible in chips, so a token containing a leading space reads
  // as one chip rather than looking empty.
  const vis = (t: string) => t.replaceAll(' ', '␣')
</script>

<div class="spell">
  <p>
    So is <strong>strawberry</strong> one token or several? Both. Which one
    depends on what’s around it: the same letters get re-cut into different
    chunks. <code>␣strawberry</code>, with a leading space, is the single
    token #73700; wrap it in quotes and the same word splits into the subwords
    below; put a comma in front and it splits yet again. The individual
    letters stay buried <em>inside</em> the chunks the model treats as atomic.
    Each line below shows one version of the same word, tokenized
    independently:
  </p>

  <label class="field">
    <span class="field-label">phrase (one version per line):</span>
    <textarea
      data-testid="spell-word"
      rows="3"
      bind:value={word}
      spellcheck="false"
    ></textarea>
  </label>

  <div class="split" data-testid="spell-split">
    {#each lineTokens as tokens, i (i)}
      <div class="line" data-testid="spell-line">
        {#each tokens as tok, j (j)}
          <span class="chip" class:chip--alt={j % 2 === 1}>{vis(tok.text)}</span>
        {/each}
      </div>
    {/each}
  </div>

  <p class="note muted" data-testid="spell-note">
    Spelling the word out turns each letter into its own token, and counting
    becomes tractable: proof the information is recoverable. So this isn’t
    purely a tokenization wall: character understanding also emerges late in
    training and counting is its own difficulty (arXiv:2505.14172,
    arXiv:2412.18626). Tokenization just makes the model spelling-blind
    <em>by default</em>. That default is also why current models usually pass
    the strawberry test. Reasoning models learned to do exactly what this demo
    does: spell the word out letter by letter in their working text before
    counting. And larger models have memorized more spelling facts outright,
    from dictionaries, spelling-bee data and code that manipulates strings.
    The token is still opaque; the workarounds got better.
  </p>
</div>

<style>
  .spell p {
    line-height: 1.6;
  }
  .field {
    display: block;
    margin: 1rem 0;
  }
  .field-label {
    display: block;
    font-size: 0.85rem;
    color: var(--ink-soft);
    margin-bottom: 0.35rem;
  }
  textarea {
    width: 100%;
    font: inherit;
    padding: 0.45rem 0.6rem;
    resize: vertical;
    box-sizing: border-box;
  }
  .split {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    margin: 0.5rem 0 1rem;
  }
  /* Each tokenized line is its own row of chips. Wraps on narrow viewports.
     No inter-chip gap (gaps read as spaces in the text and wobble on hover
     interactions elsewhere); alternating backgrounds keep boundaries legible,
     matching TokenizedText. */
  .line {
    display: flex;
    flex-wrap: wrap;
    column-gap: 0;
    row-gap: 4px;
    font-family: var(--mono, monospace);
    min-height: 1.6em; /* an empty input line still occupies a row */
  }
  .chip {
    display: inline-block;
    padding: 0.15em 0.4em;
    border: 1px solid var(--line);
    border-radius: 3px;
    background: var(--parchment-light);
  }
  .chip--alt {
    background: var(--parchment-dark);
  }
  .note {
    font-size: 0.85rem;
    line-height: 1.5;
    margin-top: 1rem;
  }
  .muted {
    color: var(--ink-soft);
  }
</style>
