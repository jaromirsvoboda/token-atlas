<script lang="ts">
  import SectionRef from './SectionRef.svelte'
  import { countTokens, type EncodingName } from './tokenize'
  import { whenSectionNear } from './inView'

  let visible = $state(false)
  $effect(() => whenSectionNear('internals', () => (visible = true)))

  // The on-thesis trade-off: a bigger vocabulary compresses text into fewer
  // tokens (fertility down) but inflates the token-embedding + softmax matrices
  // (each vocab × d_model). Measured live on the four real tokenizers we ship.
  const MODELS: { id: EncodingName; label: string; vocab: number }[] = [
    { id: 'gpt2', label: 'GPT-2 (r50k)', vocab: 50_257 },
    { id: 'cl100k', label: 'GPT-4 (cl100k)', vocab: 100_277 },
    { id: 'llama3', label: 'Llama 3', vocab: 128_256 },
    { id: 'o200k', label: 'GPT-4o (o200k)', vocab: 200_019 },
  ]

  const SAMPLES: Record<string, string> = {
    English: 'The quick brown fox jumps over the lazy dog and then writes a tokenizer.',
    Russian: 'Все люди рождаются свободными и равными в своём достоинстве и правах.',
  }
  let sampleKey = $state('Russian') // non-English shows the effect most clearly
  const sample = $derived(SAMPLES[sampleKey])
  const words = $derived(sample.trim().split(/\s+/).filter(Boolean).length)

  let dModel = $state(4096)

  // Empty while counting ("…" in the table, not a made-up 0.00), and "?"
  // if a tokenizer never arrives.
  let fertility = $state<Record<string, number>>({})
  let failed = $state<Record<string, boolean>>({})
  $effect(() => {
    if (!visible) return
    const s = sample
    const w = words
    let cancelled = false
    // Settled per tokenizer: one blocked chunk leaves the other rows intact.
    Promise.allSettled(MODELS.map((m) => countTokens(s, m.id))).then((counts) => {
      if (cancelled) return
      const next: Record<string, number> = {}
      const lost: Record<string, boolean> = {}
      MODELS.forEach((m, i) => {
        const r = counts[i]
        if (r.status === 'fulfilled') next[m.id] = r.value / w
        else lost[m.id] = true
      })
      fertility = next
      failed = lost
    })
    return () => {
      cancelled = true
    }
  })

  // Embedding + unembedding matrices ≈ 2 × vocab × d_model parameters.
  const params = (vocab: number) => 2 * vocab * dModel
  const fmtParams = (p: number) =>
    p >= 1e9 ? `${(p / 1e9).toFixed(2)} B` : `${(p / 1e6).toFixed(0)} M`

  // The payoff line: the smallest and the largest vocabulary on the current
  // sample, so the prose states the trade-off the table measures.
  const tradeoff = $derived.by(() => {
    const small = MODELS[0]
    const large = MODELS[MODELS.length - 1]
    const fs = fertility[small.id]
    const fl = fertility[large.id]
    if (!fs || !fl) return null
    const ratio = Math.round(large.vocab / small.vocab)
    return `On the ${sampleKey} sample, ${large.label} needs ${fl.toFixed(2)} tokens per word and ${small.label} needs ${fs.toFixed(2)}. The bigger vocabulary costs about ${ratio} times as many vocabulary parameters.`
  })
</script>

<div class="vocab">
  <h3>The limit: why not a bigger vocabulary?</h3>
  <p>
    A bigger vocabulary compresses text into fewer tokens, which cost less to
    send and take less of the context window. But the model stores every token as an
    <em>embedding</em>, a row of numbers as long as the model is wide
    (<code>d_model</code>), and its output layer must compute a score for
    every token, so a bigger vocabulary also <strong>makes the model bigger</strong>.
    The table measures compression as <em>fertility</em>, or tokens per word;
    lower is cheaper. By default the sample is the first sentence of Article 1
    of the Universal Declaration of Human Rights in Russian, 11 words long.
  </p>

  <div class="controls">
    <div class="samples" role="group" aria-label="Sample text">
      <span aria-hidden="true">Sample:</span>
      {#each Object.keys(SAMPLES) as k (k)}
        <button type="button" class:active={sampleKey === k} aria-pressed={sampleKey === k} onclick={() => (sampleKey = k)}>{k}</button>
      {/each}
    </div>
    <label class="dm">
      Model width (d_model): <strong>{dModel.toLocaleString()}</strong>
      <input
        data-testid="dmodel-slider"
        type="range"
        min="768"
        max="8192"
        step="256"
        aria-label="Model width (d_model)"
        aria-valuetext={dModel.toLocaleString('en-US')}
        bind:value={dModel}
      />
    </label>
  </div>

  <!-- svelte-ignore a11y_no_noninteractive_tabindex --><!-- The region must receive focus when its table overflows. -->
  <div class="table-scroll" tabindex="0" role="region" aria-label="Vocabulary size trade-off"><table class="grid">
    <caption class="sr-only">Vocabulary size, fertility and vocabulary parameters of four tokenizers</caption>
    <thead>
      <tr><th scope="col">Tokenizer</th><th scope="col">Vocabulary</th><th scope="col">Fertility</th><th scope="col">Vocabulary parameters</th></tr>
    </thead>
    <tbody>
      {#each MODELS as m (m.id)}
        <tr data-testid={`vrow-${m.id}`} data-fertility={fertility[m.id] ?? 0}>
          <th scope="row">{m.label}</th>
          <td>{m.vocab.toLocaleString()}</td>
          <td data-testid={`fertility-${m.id}`}>{fertility[m.id]?.toFixed(2) ?? (failed[m.id] ? '?' : '…')} <span class="muted">tokens/word</span></td>
          <td data-testid={`params-${m.id}`}>{fmtParams(params(m.vocab))}</td>
        </tr>
      {/each}
    </tbody>
  </table></div>

  <p class="note muted">
    The last column counts the input and output matrices separately
    (2 × vocab × d_model) at the d_model you choose. Models that tie the two,
    such as GPT-2, store one matrix with half as many parameters.
  </p>
  {#if tradeoff}
    <p class="payoff" data-testid="vocab-payoff">{tradeoff}</p>
  {/if}
  <p data-testid="vocab-note">
    Because the four tokenizers also differ in training data and
    pre-tokenizer, the table shows the trade-off without isolating vocabulary
    size. Shipped vocabularies may still be too small: one scaling law for
    vocabulary size (Tao et al., NeurIPS 2024, arXiv:2407.13623) predicts
    that Llama 2 70B should have had at least 216K tokens, almost seven times
    the 32K it shipped with. The limit, when it comes, is training signal. In
    a very large vocabulary many tokens are rare, the model sees few examples
    of each, and some embeddings end up undertrained. <SectionRef n={6} /> shows what such a token
    can do.
  </p>
</div>

<style>
  .vocab p {
    line-height: 1.6;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    align-items: center;
    margin: 1rem 0;
  }
  .samples {
    display: flex;
    gap: 0.3rem;
    align-items: center;
  }
  .samples button {
    font: inherit;
    padding: 0.15rem 0.6rem;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .samples button.active {
    background: var(--ink);
    color: var(--parchment-light);
    border-color: var(--ink);
  }
  .dm {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }
  /* On narrow phones the table scrolls in its own box, never the page. */
  .table-scroll {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .grid {
    width: 100%;
    border-collapse: collapse;
  }
  .grid th,
  .grid td {
    text-align: left;
    padding: 0.4rem 0.5rem;
    border-bottom: 1px solid var(--line);
    font-variant-numeric: tabular-nums;
  }
  .grid thead th {
    font-size: 0.85rem;
    color: var(--ink-soft);
  }
  .payoff {
    margin: 0.6rem 0 0.4rem;
  }
  .note {
    font-size: 0.85rem;
    line-height: 1.55;
    margin-top: 1rem;
  }
  .muted {
    color: var(--ink-soft);
  }
  @media (max-width: 640px) {
    .grid {
      font-size: 0.9em;
    }
    .grid th,
    .grid td {
      padding-inline: 0.35rem;
    }
  }
</style>
