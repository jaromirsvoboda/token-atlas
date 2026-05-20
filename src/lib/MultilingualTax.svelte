<script lang="ts">
  import TokenizedText from './TokenizedText.svelte'
  import { tokenStats, type LangStats } from './taxStats'
  import { UDHR_ARTICLE1, UDHR_SOURCE } from './data/udhr'
  import type { EncodingName } from './tokenize'

  let selected = $state('ko') // open on Korean so the tax is visible immediately
  let encoding = $state<EncodingName>('cl100k')

  const ENCODINGS: { id: EncodingName; label: string }[] = [
    { id: 'cl100k', label: 'GPT-4' },
    { id: 'o200k', label: 'GPT-4o' },
    { id: 'gpt2', label: 'GPT-2' },
  ]

  const lang = $derived(UDHR_ARTICLE1.find((l) => l.code === selected)!)

  // Stats are async (token counts lazy-load the encoding); recompute on change.
  let stats = $state<LangStats | null>(null)
  $effect(() => {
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
</script>

<div class="tax">
  <div class="controls">
    <div class="langs">
      {#each UDHR_ARTICLE1 as l (l.code)}
        <button
          data-testid={`lang-${l.code}`}
          class:active={selected === l.code}
          aria-pressed={selected === l.code}
          onclick={() => (selected = l.code)}>{l.name}</button
        >
      {/each}
    </div>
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
  </div>

  <div class="passage">
    <TokenizedText text={lang.text} {encoding} />
  </div>

  {#if stats}
    <p class="stats">
      <strong data-testid="tax-tokens">{stats.tokens}</strong> tokens
      <span class="muted">· {stats.chars} characters · {stats.script}</span>
    </p>

    <p class="ratio">
      {#if selected === 'en'}
        English is the baseline:
        <strong data-testid="tax-ratio">{fmtRatio(stats.ratioVsEnglish)}</strong>.
      {:else}
        {stats.name} costs
        <strong data-testid="tax-ratio">{fmtRatio(stats.ratioVsEnglish)}</strong>
        as many tokens as English for the same sentence — so it costs that much
        more to send, and fills the context window that much faster.
      {/if}
    </p>
  {/if}

  <p class="source muted">{UDHR_SOURCE}</p>
</div>

<style>
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    margin-bottom: 1rem;
  }
  .langs,
  .encodings {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }
  button {
    font: inherit;
    padding: 0.2rem 0.6rem;
    border: 1px solid rgba(0, 0, 0, 0.25);
    border-radius: 4px;
    background: transparent;
    cursor: pointer;
  }
  button.active {
    background: #2d2a24;
    color: #faf7f0;
    border-color: #2d2a24;
  }
  .passage {
    margin: 1rem 0;
  }
  .ratio {
    line-height: 1.5;
  }
  .muted {
    color: #6b6354;
  }
</style>
