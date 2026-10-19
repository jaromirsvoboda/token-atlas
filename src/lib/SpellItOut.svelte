<script lang="ts">
  import { tokenize, type Token } from './tokenize'
  import TokenChips from './TokenChips.svelte'
  import TokenInspector from './TokenInspector.svelte'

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
  let word = $state(' strawberry\n"strawberry"\n,strawberry\ns t r a w b e r r y')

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

  // One shared inspector strip under the whole block: whichever chip is
  // hovered, on any line, reports here.
  let active = $state<Token | null>(null)
</script>

<div class="spell">
  <p>
    So is <strong>strawberry</strong> one token or several? It depends on its
    neighbours. With a leading space it is the single token #73700; in quotes
    it splits into subwords; after a comma it splits differently again. Spelled
    out with spaces, every letter finally gets a token of its own. Each line
    is tokenized separately, and you can edit any of them:
  </p>

  <label class="field">
    <span class="field-label">phrase (one version per line):</span>
    <textarea
      data-testid="spell-word"
      rows="4"
      bind:value={word}
      spellcheck="false"
    ></textarea>
  </label>

  <div class="split" data-testid="spell-split">
    {#each lineTokens as tokens, i (i)}
      <div class="line" data-testid="spell-line">
        <TokenChips {tokens} onhover={(t) => (active = t)} />
      </div>
    {/each}
    <TokenInspector token={active} />
  </div>

  <p data-testid="spell-note">
    The last line shows that the letters are recoverable: once each one is a
    token, counting them is easy. Tokenization is not the only obstacle,
    though. Knowledge of how words are spelled emerges late in training, and
    counting is hard for these models in its own right (arXiv:2505.14172,
    arXiv:2412.18626). Tokenization makes a model spelling-blind
    <em>by default</em>, and a default can be worked around. Reasoning models
    often do what the last line does, spelling the word out in their working
    text before they count. Larger models have also likely absorbed more
    spelling from training text such as dictionaries and code that
    manipulates strings. The token is still opaque; the workarounds got
    better.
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
  /* Each tokenized line is its own row of chips (TokenChips wraps and
     spaces itself). */
  .line {
    min-height: 1.6em; /* an empty input line still occupies a row */
  }
</style>
