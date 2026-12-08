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
  // carried by the last default line (the word spelled out, one token per
  // letter), which the closing note refers back to.

  // Default-line order matches the order the opening paragraph introduces the
  // contexts (leading-space → quoted → comma). Putting the single-token
  // ␣strawberry row first makes the connection to StrawberryHook's #73700
  // hero visible immediately; rows 2-3 then show the same word re-split.
  let word = $state(' strawberry\n"strawberry"\n,strawberry\ns t r a w b e r r y')

  let lineTokens = $state<Token[][]>([])
  // The tokenizer chunk could not be fetched (a redeploy renamed it, the
  // connection dropped): say so instead of leaving the box empty.
  let failed = $state(false)
  $effect(() => {
    const lines = word.split('\n')
    let cancelled = false
    Promise.all(
      lines.map((l) =>
        l === '' ? Promise.resolve([] as Token[]) : tokenize(l, 'cl100k'),
      ),
    ).then(
      (results) => {
        if (!cancelled) {
          lineTokens = results
          failed = false
        }
      },
      () => {
        if (!cancelled) {
          lineTokens = []
          failed = true
        }
      },
    )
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
    Whether strawberry is one token depends on what comes before it. With a
    leading space it is the single token #73700. In quotes it falls into three
    pieces, <code>str</code>, <code>aw</code> and <code>berry</code>, and with
    a comma in front, the comma fuses onto <code>str</code>. Spelled out with spaces,
    each letter finally gets a token of its own.
  </p>

  <label class="field">
    <span class="field-label">One version per line, each tokenized separately:</span>
    <textarea
      data-testid="spell-word"
      rows="4"
      bind:value={word}
      spellcheck="false"
    ></textarea>
  </label>

  <div class="split" data-testid="spell-split">
    {#if failed}
      <p role="status" data-testid="spell-failed">The tokenizer could not be loaded. Reload the page to try again.</p>
    {/if}
    {#each lineTokens as tokens, i (i)}
      <div class="line" data-testid="spell-line">
        <TokenChips {tokens} onhover={(t) => (active = t)} />
      </div>
    {/each}
    <TokenInspector token={active} />
  </div>

  <p data-testid="spell-note">
    The last line puts the letters in plain view, one token each.
    Tokenization is one obstacle among several. Knowledge of how words are
    spelled emerges late in training
    (<a href="https://arxiv.org/abs/2505.14172" target="_blank" rel="noreferrer">arXiv:2505.14172<span class="sr-only"> (opens in a new tab)</span></a>),
    and counting is hard for these models in its own right
    (<a href="https://arxiv.org/abs/2412.18626" target="_blank" rel="noreferrer">arXiv:2412.18626<span class="sr-only"> (opens in a new tab)</span></a>).
    Today’s models usually get the count right anyway. Larger models have
    likely absorbed more spelling from training text such as dictionaries and
    code that manipulates strings. Reasoning models, which write out
    intermediate steps before they answer, often do what the last line does:
    they spell the word out in that working text and count the letters there.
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
