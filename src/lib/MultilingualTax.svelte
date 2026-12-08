<script lang="ts">
  import TokenizedTextComponent from './TokenizedText.svelte'
  import TokenInspector from './TokenInspector.svelte'
  import Announce from './Announce.svelte'
  import { whenSectionNear } from './inView'
  import { tokenStats, allStats, type LangStats } from './taxStats'
  import { UDHR_ARTICLE1, UDHR_SOURCE } from './data/udhr'
  import type { EncodingName, Token } from './tokenize'

  let visible = $state(false)
  let TokenizedText = $state<typeof TokenizedTextComponent | null>(null)
  $effect(() => whenSectionNear('multilingual', () => {
    visible = true
    TokenizedText = TokenizedTextComponent
  }))

  // Open on the current tokenizer (o200k), not the 2023 one: defaulting to
  // cl100k roughly doubles most ratios and reads as cherry-picking. Hindi shows
  // a real tax today (1.6x) and a large drop since GPT-4 (5.5x there).
  let selected = $state('hi')
  let encoding = $state<EncodingName>('o200k')

  const ENCODINGS: { id: EncodingName; label: string }[] = [
    { id: 'gpt2', label: 'GPT-2 (2019)' },
    { id: 'cl100k', label: 'GPT-4 (2023)' },
    { id: 'o200k', label: 'GPT-4o (2024)' },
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
    // If the tokenizer never arrives, the buttons stay in source order
    // without ratios, and the passage row below says it could not load.
    allStats(enc).then(
      (all) => {
        if (!cancelled) {
          ranked = [...all].sort((a, b) => a.ratioVsEnglish - b.ratioVsEnglish)
        }
      },
      () => {
        if (!cancelled) ranked = []
      },
    )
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
  let statsEncoding = $state<EncodingName | null>(null)
  $effect(() => {
    if (!visible) return
    const code = selected
    const enc = encoding
    let cancelled = false
    tokenStats(code, enc).then(
      (s) => {
        if (!cancelled) {
          stats = s
          statsEncoding = enc
        }
      },
      () => {
        // No read-out rather than one for another language or tokenizer.
        if (!cancelled) {
          stats = null
          statsEncoding = null
        }
      },
    )
    return () => {
      cancelled = true
    }
  })

  const fmtRatio = (r: number) => `${r.toFixed(1)}×`

  // How much of a 128K-token context window the same *meaning* fills, relative
  // to English: a high-fertility language fills it faster (Petrov et al. 2023).
  const windowPct = $derived(stats ? Math.round((1 / stats.ratioVsEnglish) * 100) : 100)

  // The inspector sits outside the passage so its English readout does not
  // inherit the passage's `lang` (a screen reader would voice it in Hindi).
  let active = $state<Token | null>(null)

  // The 40 languages are one radio group with a single tab stop (selection
  // follows the arrow keys, as in the ARIA radio pattern).
  function onLangKeydown(event: KeyboardEvent) {
    const i = ordered.findIndex((l) => l.code === selected)
    let next: number
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown': next = (i + 1) % ordered.length; break
      case 'ArrowLeft':
      case 'ArrowUp': next = (i - 1 + ordered.length) % ordered.length; break
      case 'Home': next = 0; break
      case 'End': next = ordered.length - 1; break
      default: return
    }
    event.preventDefault()
    selected = ordered[next].code
    const group = (event.currentTarget as HTMLElement).parentElement
    group?.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus()
  }

  const encLabel = $derived(ENCODINGS.find((e) => e.id === encoding)!.label)
  const rowName = $derived(
    stats && stats.code === selected && statsEncoding === encoding
      ? `${lang.name}, ${encLabel}: ${stats.tokens} tokens`
      : `${lang.name}, ${encLabel}`,
  )
  const summary = $derived(
    stats && stats.code === selected && statsEncoding === encoding
      ? `${stats.name}, ${encLabel}: ${stats.tokens} tokens, ${stats.ratioVsEnglish.toFixed(1)} times as many as English`
      : '',
  )
</script>

<div class="tax">
  <p data-testid="tax-intro">
    For the comparison we chose Article 1 of the Universal Declaration of Human
    Rights, one of the most widely translated texts, in English and
    {UDHR_ARTICLE1.length - 1} other languages. The buttons run from
    cheapest to most expensive relative to the English and re-sort for each
    tokenizer. Hindi, selected by default, costs 1.6 times the English on GPT-4o,
    5.5 times on GPT-4 (2023) and 9.0 times on GPT-2 (2019).
  </p>
  <div class="controls">
    <div class="encodings" role="group" aria-label="Tokenizer">
      {#each ENCODINGS as e (e.id)}
        <button
          data-testid={`enc-${e.id}`}
          class:active={encoding === e.id}
          aria-pressed={encoding === e.id}
          onclick={() => (encoding = e.id)}>{e.label}</button
        >
      {/each}
    </div>
    <div class="langs" role="radiogroup" aria-label="Language">
      {#each ordered as l (l.code)}
        <button
          data-testid={`lang-${l.code}`}
          data-ratio={l.ratio ?? undefined}
          class:active={selected === l.code}
          role="radio"
          aria-checked={selected === l.code}
          tabindex={selected === l.code ? 0 : -1}
          onkeydown={onLangKeydown}
          onclick={() => (selected = l.code)}
          >{l.name}{#if l.ratio !== null}<span class="badge">{fmtRatio(l.ratio)}</span
            >{/if}</button
        >
      {/each}
    </div>
  </div>

  <!-- Kept: this group is English and sits outside the passage's own lang, so
       the row is voiced in English; the chips inherit the passage language. -->
  <div role="group" aria-label={rowName}>
  <div
    class="passage"
    lang={lang.code}
    dir={lang.scriptCode === 'Arab' || lang.scriptCode === 'Hebr' ? 'rtl' : 'ltr'}
  >
    <TokenizedText text={lang.text} {encoding} inspector={false} onhover={(t) => (active = t)} />
  </div>
  </div>
  <TokenInspector token={active} />
  <Announce text={summary} />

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

    <p class="ratio">
      {#if selected === 'en'}
        English is the baseline:
        <strong data-testid="tax-ratio">{fmtRatio(stats.ratioVsEnglish)}</strong>.
      {:else}
        For this passage, {stats.name} needs
        <strong data-testid="tax-ratio">{stats.ratioVsEnglish.toFixed(1)} times</strong>
        as many tokens as English, and the input bill grows by the same factor.
      {/if}
    </p>

    {#if selected !== 'en'}
      <p class="window" data-testid="tax-window">
        If that ratio held across a whole document ({stats.tokens} tokens here
        for every {Math.round(stats.tokens / stats.ratioVsEnglish)} in
        English), a 128K-token context window would hold {windowPct < 90 ? 'only ' : ''}about
        <strong>{windowPct}%</strong> as much {stats.name} text as English.
      </p>
    {/if}
  {/if}

  <p data-testid="tax-studies">
    One passage is a small sample. Larger studies point the same way. Petrov
    et al. (2023, arXiv:2305.15425) find that text in languages that need
    more tokens per word costs more to process, takes longer and fills a
    context window sooner. Ahia et al. (2023, arXiv:2305.13707) find that
    speakers of those languages tend to pay more for poorer results, and
    Lundin et al. (2025, arXiv:2509.05486) find that across 16 African
    languages, models score lower where text needs more tokens per word. Newer tokenizers narrow
    the gap; the three Hindi figures above show by how much. The gap is likely
    to last as long as the imbalance in tokenizer training text does.
  </p>

  <p data-testid="tax-nfc">
    Even the way an accent is stored changes the count. Our source, the Unicode
    UDHR project, stores Vietnamese tone marks as separate combining
    characters: the ả in “cả” is the letter a followed by a combining hook. We
    normalized every passage to Unicode NFC, the precomposed form that many
    keyboards produce. Do the same with text from such a source before you
    count it or send it. The Vietnamese passage takes 112 GPT-4o tokens as the
    project stores it and 50 in NFC, with no visible difference.
  </p>

  <p class="source muted">
    {UDHR_SOURCE} · ranked by token count with the selected tokenizer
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
  .ratio {
    line-height: 1.5;
  }
  .muted {
    color: var(--ink-soft, #6b6354);
  }
</style>
