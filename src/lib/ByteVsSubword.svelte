<script lang="ts">
  import { countTokens } from './tokenize'
  import { whenSectionNear } from './inView'
  import Announce from './Announce.svelte'

  let visible = $state(false)
  $effect(() => whenSectionNear('frontier', () => (visible = true)))

  // Frontier framing: what tokenization buys you. A subword model processes the
  // text as tokens; a byte- or char-level model processes it as raw bytes,
  // many more steps through a quadratic-cost transformer.
  let text = $state('नमस्ते दुनिया, tokenization tax 🌍')

  const chars = $derived([...text].length)
  const bytes = $derived(new TextEncoder().encode(text).length)

  // null while the count is on its way, `failed` if the tokenizer never
  // arrived: the readouts show … or ?, never a made-up 0.
  let tokens = $state<number | null>(null)
  let failed = $state(false)
  $effect(() => {
    if (!visible) return
    const t = text
    let cancelled = false
    countTokens(t, 'o200k').then(
      (n) => {
        if (!cancelled) {
          tokens = n
          failed = false
        }
      },
      () => {
        if (!cancelled) {
          tokens = null
          failed = true
        }
      },
    )
    return () => {
      cancelled = true
    }
  })

  const multiplier = $derived(tokens !== null && tokens > 0 ? bytes / tokens : null)
  const pending = $derived(failed ? '?' : '…')
  const spoken = $derived(
    tokens !== null && multiplier !== null
      ? `${plural(chars, 'character')}, ${plural(tokens, 'token')}, ${plural(bytes, 'byte')}: ${multiplier.toFixed(1)} bytes per token`
      : '',
  )
  function plural(n: number, word: string) {
    return `${n} ${word}${n === 1 ? '' : 's'}`
  }
</script>

<div class="bvs">
  <p>
    Type any text to compare what each kind of model has to read: o200k tokens
    for a subword model, UTF-8 bytes for a byte-level one.
  </p>

  <label class="field">
    <span class="sr-only">Text</span>
    <input data-testid="bvs-input" bind:value={text} />
  </label>

  <div class="lanes">
    <div class="lane">
      <div class="num" data-testid="bvs-chars">{chars}</div>
      <div class="lbl">{chars === 1 ? 'character' : 'characters'}</div>
    </div>
    <div class="lane lane--tokens">
      <div class="num" data-testid="bvs-tokens">{tokens ?? pending}</div>
      <div class="lbl">{tokens === 1 ? 'token' : 'tokens'} (o200k)</div>
    </div>
    <div class="lane lane--bytes">
      <div class="num" data-testid="bvs-bytes">{bytes}</div>
      <div class="lbl">UTF-8 {bytes === 1 ? 'byte' : 'bytes'}</div>
    </div>
  </div>

  <Announce text={spoken} />

  {#if failed}
    <p role="status" data-testid="bvs-failed">The tokenizer could not be loaded. Reload the page to try again.</p>
  {/if}

  <p class="mult">
    {#if chars === 0}
      Type some text to compare its bytes with its tokens.
    {:else if !failed}
      This text has
      <strong data-testid="bvs-multiplier">{multiplier === null ? pending : `${multiplier.toFixed(1)} times`}</strong>
      as many UTF-8 bytes as o200k tokens. A plain byte-level transformer would
      pay for every one of those extra positions.
    {/if}
    MEGABYTE, BLT and H-Net (2023
    to 2025 in the timeline) group bytes into patches or learned chunks before
    their expensive layers run.
  </p>

  <p data-testid="bvs-note">
    Reading bytes instead of tokens multiplies the positions a model has to
    process. That cost is one reason frontier models still tokenize; the
    byte-level architectures that avoid it are only a few years old. The
    other reason is everything built around the models. Prices, context limits and
    prompt caches are all counted in tokens.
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
  /* One ruled row of three figures (a ledger line, not three stat cards). */
  .lanes {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    margin: 1rem 0;
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
  }
  .lane {
    text-align: center;
    padding: 0.5rem 0.3rem;
  }
  .lane + .lane {
    border-left: 1px solid var(--line);
  }
  .num {
    font-size: 1.5rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .lbl {
    font-size: 0.8rem;
    color: var(--ink-soft);
    white-space: nowrap;
  }
  .mult {
    text-align: left;
  }
</style>
