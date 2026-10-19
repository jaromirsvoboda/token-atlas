<script lang="ts">
  import TokenizedTextComponent from './TokenizedText.svelte'
  import { whenSectionNear } from './inView'
  import { tokenStats, allStats, type LangStats } from './taxStats'
  import { UDHR_ARTICLE1, UDHR_SOURCE } from './data/udhr'
  import type { EncodingName } from './tokenize'

  let visible = $state(false)
  let TokenizedText = $state<typeof TokenizedTextComponent | null>(null)
  $effect(() => whenSectionNear('multilingual', () => {
    visible = true
    TokenizedText = TokenizedTextComponent
  }))

  let selected = $state('ko') // open on Korean so the tax is visible immediately
  let encoding = $state<EncodingName>('cl100k')

  const ENCODINGS: { id: EncodingName; label: string }[] = [
    { id: 'cl100k', label: 'GPT-4' },
    { id: 'o200k', label: 'GPT-4o' },
    { id: 'gpt2', label: 'GPT-2' },
  ]

  // Rank every language by how many tokens it costs vs English, in the current
  // encoding. The order is the point of the section — cheapest first, then the
  // climbing "tax". It re-sorts when you switch tokenizers (watch CJK drop with
  // GPT-4o). Async, so the buttons start in source order until counts arrive.
  let ranked = $state<LangStats[]>([])
  $effect(() => {
    if (!visible) return
    const enc = encoding
    let cancelled = false
    allStats(enc).then((all) => {
      if (!cancelled) {
        ranked = [...all].sort((a, b) => a.ratioVsEnglish - b.ratioVsEnglish)
      }
    })
    return () => {
      cancelled = true
    }
  })

  const ordered = $derived(
    ranked.length
      ? ranked.map((s) => ({ code: s.code, name: s.name, ratio: s.ratioVsEnglish }))
      : UDHR_ARTICLE1.map((l) => ({ code: l.code, name: l.name, ratio: null })),
  )

  const lang = $derived(UDHR_ARTICLE1.find((l) => l.code === selected)!)

  // Stats for the currently-selected language (drives the read-out below).
  let stats = $state<LangStats | null>(null)
  $effect(() => {
    if (!visible) return
    const code = selected
    const enc = encoding
    let cancelled = false
    tokenStats(code, enc).then((s) => {
      if (!cancelled) stats = s
    })
    return () => {
      cancelled = true
    }
  })

  const fmtRatio = (r: number) => `${r.toFixed(1)}×`

  // How much of a 128K-token context window the same *meaning* fills, relative
  // to English: a high-fertility language fills it faster (Petrov et al. 2023).
  const windowPct = $derived(stats ? Math.round((1 / stats.ratioVsEnglish) * 100) : 100)
</script>

<div class="tax">
  <div class="controls">
    <div class="encodings">
      {#each ENCODINGS as e (e.id)}
        <button
          data-testid={`enc-${e.id}`}
          class:active={encoding === e.id}
          aria-pressed={encoding === e.id}
          onclick={() => (encoding = e.id)}>{e.label}</button
        >
      {/each}
    </div>
    <div class="langs">
      {#each ordered as l (l.code)}
        <button
          data-testid={`lang-${l.code}`}
          data-ratio={l.ratio ?? undefined}
          class:active={selected === l.code}
          aria-pressed={selected === l.code}
          onclick={() => (selected = l.code)}
          >{l.name}{#if l.ratio !== null}<span class="badge">{fmtRatio(l.ratio)}</span
            >{/if}</button
        >
      {/each}
    </div>
  </div>

  <div class="passage" dir={lang.scriptCode === 'Arab' || lang.scriptCode === 'Hebr' ? 'rtl' : 'ltr'}>
    <TokenizedText text={lang.text} {encoding} />
  </div>

  {#if stats}
    <p class="stats">
      <strong data-testid="tax-tokens">{stats.tokens}</strong> tokens
      <span class="muted">· {stats.chars} characters · {stats.script}</span>
      {#if stats.fertility !== null}
        <span class="muted" data-testid="tax-fertility">
          · {stats.fertility.toFixed(2)} tokens/word
        </span>
      {/if}
    </p>

    {#if selected !== 'en'}
      <p class="window muted" data-testid="tax-window">
        A 128K-token context window holds only about
        <strong>{windowPct}%</strong> as much {stats.name} text as English. The
        same window, less meaning. Fertility (tokens/word) drives cost,
        latency, and context-window consumption (Petrov 2023, arXiv:2305.15425;
        Ahia 2023, arXiv:2305.13707), and also tracks downstream accuracy
        (Lundin 2025, arXiv:2509.05486). Switching encodings
        narrows the gap (try GPT-4o above), but the skew is structural until
        training corpora and tokenizer budgets are reweighted away from English.
      </p>
    {/if}

    <p class="ratio">
      {#if selected === 'en'}
        English is the baseline:
        <strong data-testid="tax-ratio">{fmtRatio(stats.ratioVsEnglish)}</strong>.
      {:else}
        {stats.name} costs
        <strong data-testid="tax-ratio">{fmtRatio(stats.ratioVsEnglish)}</strong>
        as many tokens as English for the same sentence, so it costs that much
        more to send and fills the context window that much faster.
      {/if}
    </p>
  {/if}

  <p class="source muted">
    {UDHR_SOURCE} · ranked by token cost in the selected tokenizer
  </p>
</div>

<style>
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
  .controls {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    margin-bottom: 1rem;
  }
  .langs,
  .encodings {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }
  button {
    display: inline-flex;
    align-items: baseline;
    gap: 0.35rem;
    font: inherit;
    font-size: 0.92rem;
    padding: 0.15rem 0.55rem;
    border: 1px solid var(--line, rgba(0, 0, 0, 0.25));
    border-radius: 4px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  button.active {
    background: var(--ink, #2d2a24);
    color: var(--parchment-light, #faf7f0);
    border-color: var(--ink, #2d2a24);
  }
  .badge {
    font-family: var(--mono, monospace);
    font-size: 0.72rem;
    color: var(--ink-soft, #6b6354);
  }
  button.active .badge {
    color: var(--parchment-dark, #d8c39a);
  }
  .passage {
    margin: 1rem 0;
  }
  .passage :global(.token) {
    unicode-bidi: isolate;
  }
  .passage :global(.inspector) {
    direction: ltr;
    text-align: left;
  }
  .ratio {
    line-height: 1.5;
  }
  .muted {
    color: var(--ink-soft, #6b6354);
  }
</style>
