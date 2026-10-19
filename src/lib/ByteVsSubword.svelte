<script lang="ts">
  import { countTokens } from './tokenize'
  import { whenSectionNear } from './inView'

  let visible = $state(false)
  $effect(() => whenSectionNear('frontier', () => (visible = true)))

  // Frontier framing: what tokenization buys you. A subword model processes the
  // text as tokens; a byte- or char-level model processes it as raw bytes —
  // many more steps through a quadratic-cost transformer.
  let text = $state('नमस्ते दुनिया, tokenization tax 🌍')

  const chars = $derived([...text].length)
  const bytes = $derived(new TextEncoder().encode(text).length)

  let tokens = $state(0)
  $effect(() => {
    if (!visible) return
    const t = text
    let cancelled = false
    countTokens(t, 'o200k').then((n) => {
      if (!cancelled) tokens = n
    })
    return () => {
      cancelled = true
    }
  })

  const multiplier = $derived(tokens > 0 ? bytes / tokens : 0)
</script>

<div class="bvs">
  <p>
    Tokenization is a compression step. A subword model reads this text as
    <strong>tokens</strong>; a tokenizer-free byte model would read it as raw
    <strong>bytes</strong>: far more steps through an attention mechanism whose
    cost grows with the square of the sequence length.
  </p>

  <label class="field">
    <span class="sr-only">Text</span>
    <input data-testid="bvs-input" bind:value={text} />
  </label>

  <div class="lanes">
    <div class="lane">
      <div class="num" data-testid="bvs-chars">{chars}</div>
      <div class="lbl">characters</div>
    </div>
    <div class="lane lane--tokens">
      <div class="num" data-testid="bvs-tokens">{tokens}</div>
      <div class="lbl">tokens (o200k)</div>
    </div>
    <div class="lane lane--bytes">
      <div class="num" data-testid="bvs-bytes">{bytes}</div>
      <div class="lbl">UTF-8 bytes</div>
    </div>
  </div>

  <p class="mult">
    A byte-level model would process
    <strong data-testid="bvs-multiplier">{multiplier.toFixed(1)}×</strong>
    more units than the subword model for this text.
  </p>

  <p class="note muted" data-testid="bvs-note">
    Tokenizer-free models exist and increasingly win where it counts: ByT5
    (arXiv:2105.13626) showed it works; MEGABYTE (arXiv:2305.07185) scaled it;
    Meta’s Byte Latent Transformer (arXiv:2412.09871) matches Llama 3 at up to
    50% fewer inference FLOPs by learning dynamic byte “patches”; H-Net
    (arXiv:2507.07955) beats tokenized pipelines outright on hard cases like
    Chinese, code, and DNA. What they haven’t yet done is dethrone subword on
    the median English/code workload at frontier scale: the longer sequences
    still pay a quadratic-attention tax, the whole cost/context/cache ecosystem
    is built on tokens, and inertia is doing real work. Tokenization keeps
    winning at frontier scale, by less every year.
  </p>
</div>

<style>
  .bvs p {
    line-height: 1.6;
  }
  .field {
    display: block;
    margin: 1rem 0;
  }
  input {
    width: 100%;
    font: inherit;
    padding: 0.5rem;
    box-sizing: border-box;
  }
  .lanes {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.6rem;
    margin: 1rem 0;
  }
  .lane {
    text-align: center;
    padding: 0.8rem 0.4rem;
    border: 1px solid var(--line);
    border-radius: 5px;
    background: var(--parchment-light);
  }
  .lane--tokens {
    border-color: var(--rust);
  }
  .lane--bytes {
    background: var(--parchment-dark);
  }
  .num {
    font-size: 1.8rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .lbl {
    font-size: 0.8rem;
    color: var(--ink-soft);
  }
  .mult {
    text-align: center;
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
