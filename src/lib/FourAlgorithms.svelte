<script lang="ts">
  import { encode, DEMO_WORDS, type Algo } from './miniTokenizers'

  // "Four algorithms, one word." Three subword tokenizers trained on the SAME
  // corpus with the SAME 1,000-token budget (Alice in Wonderland) — so only the
  // algorithm varies — plus the byte/character floor for contrast.
  let word = $state('tokenization')

  const ALGOS: { id: Algo; label: string; how: string }[] = [
    { id: 'bpe', label: 'BPE', how: 'replays a ranked merge list' },
    { id: 'wordpiece', label: 'WordPiece', how: 'greedy longest-match (## = continuation)' },
    { id: 'unigram', label: 'Unigram', how: 'Viterbi over piece probabilities' },
  ]

  const pieces = $derived(
    Object.fromEntries(ALGOS.map((a) => [a.id, encode(word, a.id)])),
  )
</script>

<div class="four">
  <p>
    Same training corpus, same vocabulary budget: only the <em>algorithm</em>
    differs. Each splits the same word its own way, and decides by a different
    rule. (Trained on <em>Alice in Wonderland</em> with a 1,000-token budget;
    every split here is verified against HuggingFace’s own output.)
  </p>

  <div class="words">
    {#each DEMO_WORDS as w (w)}
      <button
        type="button"
        class:active={word === w}
        aria-pressed={word === w}
        data-testid={`word-${w}`}
        onclick={() => (word = w)}>{w}</button
      >
    {/each}
  </div>

  <div class="cols">
    {#each ALGOS as a (a.id)}
      <div class="col">
        <div class="col-head">
          <span class="algo">{a.label}</span>
          <span class="how muted">{a.how}</span>
          <span class="ct muted">{pieces[a.id].length} tokens</span>
        </div>
        <div class="pieces" data-testid={`algo-${a.id}`}>
          {#each pieces[a.id] as p, i (i)}
            <span class="piece" class:piece--alt={i % 2 === 1}>{p}</span>
          {/each}
        </div>
      </div>
    {/each}
  </div>

  <p class="note muted" data-testid="four-note">
    BPE <strong>replays its ordered merge list</strong>; WordPiece keeps only the
    final vocabulary and encodes by <strong>greedy longest-prefix match</strong>
    (with <code>##</code> marking continuations); Unigram scores whole
    segmentations probabilistically and picks the best via <strong>Viterbi</strong>.
    GPT-style tokenizers add one more twist on top: they run BPE over raw
    <em>bytes</em>, not characters, which is why they never need an [UNK].
  </p>
</div>

<style>
  .four p {
    line-height: 1.6;
  }
  .words {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin: 1rem 0;
  }
  .words button {
    font: inherit;
    font-size: 0.85rem;
    padding: 0.15rem 0.55rem;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .words button.active {
    background: var(--ink);
    color: var(--parchment-light);
    border-color: var(--ink);
  }
  .cols {
    display: grid;
    gap: 0.8rem;
  }
  @media (min-width: 640px) {
    .cols {
      grid-template-columns: repeat(3, 1fr);
    }
  }
  .col {
    border: 1px solid var(--line);
    border-radius: 5px;
    padding: 0.6rem 0.7rem;
  }
  .col-head {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    margin-bottom: 0.5rem;
  }
  .algo {
    font-family: var(--display, serif);
    font-weight: 700;
  }
  .how {
    font-size: 0.78rem;
  }
  .ct {
    font-size: 0.78rem;
  }
  .pieces {
    display: flex;
    flex-wrap: wrap;
    /* No inter-chip gap (site-wide chip convention); alternating
       backgrounds mark the boundaries. */
    column-gap: 0;
    row-gap: 3px;
    font-family: var(--mono, monospace);
  }
  .piece {
    display: inline-block;
    padding: 0.1em 0.4em;
    border: 1px solid var(--line);
    border-radius: 3px;
    background: var(--parchment-light);
    font-size: 0.85rem;
  }
  .piece--alt {
    background: var(--parchment-dark);
  }
  .note {
    font-size: 0.85rem;
    line-height: 1.55;
    margin-top: 1rem;
  }
  .muted {
    color: var(--ink-soft);
  }
</style>
