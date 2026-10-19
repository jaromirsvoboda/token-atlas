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
    A subword model reads this text as <strong>tokens</strong>. A
    tokenizer-free model reads raw <strong>bytes</strong>, many more units for
    the same text:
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
    This text has
    <strong data-testid="bvs-multiplier">{multiplier.toFixed(1)}×</strong>
    as many UTF-8 bytes as o200k tokens. That is a ratio of sequence lengths,
    not of compute: a plain byte-level transformer would pay for every extra
    position, but BLT and H-Net group bytes into patches before their
    expensive layers.
  </p>

  <p data-testid="bvs-note">
    So why does every frontier model still tokenize? Byte-level models still
    handle several times more positions for the same text, and the
    architectures that close the gap are recent. Pricing, context limits and
    prompt caches are all built around tokens too. Each milestone above
    narrows the gap, but so far every model priced in §8 still bills by the
    token.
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
  /* --ink-soft fails AA on the darker lane; use full ink there. */
  .lane--bytes .lbl {
    color: var(--ink);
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
    text-align: left;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
</style>
