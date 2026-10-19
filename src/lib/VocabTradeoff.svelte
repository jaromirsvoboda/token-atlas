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
    Why not just make the vocabulary enormous? Because vocabulary size is a
    tug-of-war. A bigger vocabulary <strong>compresses</strong> text into fewer
    tokens, but the token-embedding and output matrices are each
    <code>vocab × d_model</code>, so it also <strong>inflates the model</strong>.
  </p>

  <div class="controls">
    <div class="samples">
      sample:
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
      <tr><th scope="col">Tokenizer</th><th scope="col">Vocab</th><th scope="col">Fertility (tok/word)</th><th scope="col">Embedding params</th></tr>
    </thead>
    <tbody>
      {#each MODELS as m (m.id)}
        <tr data-testid={`vrow-${m.id}`} data-fertility={fertility[m.id] ?? 0}>
          <th scope="row">{m.label}</th>
          <td>{m.vocab.toLocaleString()}</td>
          <td>{(fertility[m.id] ?? 0).toFixed(2)} <span class="muted">tok/word</span></td>
          <td data-testid={`params-${m.id}`}>{fmtParams(params(m.vocab))}</td>
        </tr>
      {/each}
    </tbody>
  </table>

  <p class="note muted" data-testid="vocab-note">
    Compression improves with vocabulary (fertility falls), but with steep
    diminishing returns; English barely moves while non-English gains a lot. The
    compute-optimal vocabulary actually <em>scales with model size</em>: Tao et
    al. (NeurIPS 2024, arXiv:2407.13623) fit a scaling law for vocab and predict
    a 70B model deserves a ~216K vocabulary, far larger than the 32K it shipped
    with. (This is one paper’s prediction, not yet cross-validated consensus.)
    And the catch at the top
    end: rarer tokens get less training signal, leaving some embeddings
    undertrained, which is the very mechanism behind the glitch tokens of §7.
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
