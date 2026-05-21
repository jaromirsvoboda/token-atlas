<script lang="ts">
  import TokenizedText from './TokenizedText.svelte'
  import { tokenStats, type LangStats } from './taxStats'
  import { UDHR_ARTICLE1, UDHR_SOURCE, type UdhrLanguage } from './data/udhr'
  import type { EncodingName } from './tokenize'

  let selected = $state('ko') // open on Korean so the tax is visible immediately
  let encoding = $state<EncodingName>('cl100k')

  const ENCODINGS: { id: EncodingName; label: string }[] = [
    { id: 'cl100k', label: 'GPT-4' },
    { id: 'o200k', label: 'GPT-4o' },
    { id: 'gpt2', label: 'GPT-2' },
  ]

  // Group languages by writing system — the "same territory, drawn in more or
  // less detail" framing — preserving the curated order (English/Latin first).
  const groups = $derived.by(() => {
    const byScript = new Map<string, UdhrLanguage[]>()
    for (const l of UDHR_ARTICLE1) {
      const list = byScript.get(l.script) ?? []
      list.push(l)
      byScript.set(l.script, list)
    }
    return [...byScript.entries()].map(([script, langs]) => ({ script, langs }))
  })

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
      {#each groups as g (g.script)}
        <div class="lang-group">
          <span class="group-label">{g.script}</span>
          <div class="group-langs">
            {#each g.langs as l (l.code)}
              <button
                data-testid={`lang-${l.code}`}
                class:active={selected === l.code}
                aria-pressed={selected === l.code}
                onclick={() => (selected = l.code)}>{l.name}</button
              >
            {/each}
          </div>
        </div>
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

  <div class="passage" dir="auto">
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
    flex-direction: column;
    gap: 1.25rem;
    margin-bottom: 1rem;
  }
  .langs {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }
  .lang-group {
    display: grid;
    grid-template-columns: 6.5rem 1fr;
    gap: 0.5rem;
    align-items: baseline;
  }
  .group-label {
    font-family: var(--hand, serif);
    font-style: italic;
    font-size: 0.85rem;
    color: var(--ink-soft, #6b6354);
    text-align: right;
    white-space: nowrap;
  }
  .group-langs,
  .encodings {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }
  button {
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
  .passage {
    margin: 1rem 0;
  }
  .ratio {
    line-height: 1.5;
  }
  .muted {
    color: var(--ink-soft, #6b6354);
  }
  @media (max-width: 540px) {
    .lang-group {
      grid-template-columns: 1fr;
      gap: 0.2rem;
    }
    .group-label {
      text-align: left;
    }
  }
</style>
