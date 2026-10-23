<script lang="ts">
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

  let fertility = $state<Record<string, number>>({})
  $effect(() => {
    if (!visible) return
    const s = sample
    const w = words
    let cancelled = false
    Promise.all(MODELS.map((m) => countTokens(s, m.id))).then((counts) => {
      if (cancelled) return
      const next: Record<string, number> = {}
      MODELS.forEach((m, i) => (next[m.id] = counts[i] / w))
      fertility = next
    })
    return () => {
      cancelled = true
    }
  })

  // Embedding + unembedding matrices ≈ 2 × vocab × d_model parameters.
  const params = (vocab: number) => 2 * vocab * dModel
  const fmtParams = (p: number) =>
    p >= 1e9 ? `${(p / 1e9).toFixed(2)} B` : `${(p / 1e6).toFixed(0)} M`
</script>

<div class="vocab">
  <p>
    Why not make the vocabulary enormous? A bigger vocabulary
    <strong>compresses</strong> text into fewer tokens, making it cheaper to send
    and leaving more room in the context window. But every token needs its own row in
    the model’s input embedding matrix (<code>vocab × d_model</code>) and its own
    score in the output layer, so a bigger vocabulary also
    <strong>inflates the model</strong>. The table measures compression as
    <em>fertility</em>, or tokens per word. Lower is better.
  </p>

  <div class="controls">
    <div class="samples">
      Sample:
      {#each Object.keys(SAMPLES) as k (k)}
        <button type="button" class:active={sampleKey === k} aria-pressed={sampleKey === k} onclick={() => (sampleKey = k)}>{k}</button>
      {/each}
    </div>
    <label class="dm">
      d_model: <strong>{dModel.toLocaleString()}</strong>
      <input
        data-testid="dmodel-slider"
        type="range"
        min="768"
        max="8192"
        step="256"
        bind:value={dModel}
      />
    </label>
  </div>

  <table class="grid">
    <thead>
      <tr><th scope="col">Tokenizer</th><th scope="col">Vocabulary</th><th scope="col">Fertility</th><th scope="col">Vocabulary matrices</th></tr>
    </thead>
    <tbody>
      {#each MODELS as m (m.id)}
        <tr data-testid={`vrow-${m.id}`} data-fertility={fertility[m.id] ?? 0}>
          <th scope="row">{m.label}</th>
          <td>{m.vocab.toLocaleString()}</td>
          <td>{(fertility[m.id] ?? 0).toFixed(2)} <span class="muted">tokens/word</span></td>
          <td data-testid={`params-${m.id}`}>{fmtParams(params(m.vocab))}</td>
        </tr>
      {/each}
    </tbody>
  </table>

  <p class="note muted">
    The last column counts the input and output matrices separately
    (2 × vocab × d_model) at the d_model you choose. Models that tie the two,
    such as GPT-2, store one matrix with half as many parameters.
  </p>
  <p data-testid="vocab-note">
    For these two samples, the four tokenizers produce different counts.
    Vocabulary size is one reason, but their training data and pre-tokenizers
    differ too, so the table cannot isolate the effect of size alone. Tao et
    al. (NeurIPS 2024, arXiv:2407.13623) fit a scaling law for vocabulary size
    and predict that Llama 2 70B should have had a vocabulary of at least 216K,
    seven times the 32K it shipped with (one paper’s prediction, not yet
    consensus). The catch at the top end is training signal: the rarer a token,
    the fewer examples the model sees, and some embeddings end up
    undertrained. That is the leading explanation for the glitch tokens in
    the next section (§6).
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
  .note {
    font-size: 0.85rem;
    line-height: 1.55;
    margin-top: 1rem;
  }
  .muted {
    color: var(--ink-soft);
  }
</style>
