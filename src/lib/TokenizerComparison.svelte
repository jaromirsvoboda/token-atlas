<script lang="ts">
  import SectionRef from './SectionRef.svelte'
  import TokenizedTextComponent from './TokenizedText.svelte'
  import TokenInspector from './TokenInspector.svelte'
  import Announce from './Announce.svelte'
  import { countTokens, type EncodingName, type Token } from './tokenize'
  import { readTextParam, syncTextParam } from './urlState'
  import { whenSectionNear } from './inView'
  import { sharedPin } from './sharedPin.svelte'

  let visible = $state(false)
  let TokenizedText = $state<typeof TokenizedTextComponent | null>(null)
  $effect(() => whenSectionNear('comparison', () => {
    visible = true
    TokenizedText = TokenizedTextComponent
  }, 'text'))

  const PRESETS = [
    { name: 'Three languages', text: '¿Cómo cancelo mi suscripción? 購読を解約したい。Отменить подписку 🙏' },
    { name: 'Python code', text: 'def normalize(name):\n    if name == "":\n        return None\n    return name.strip().lower()' },
    { name: 'IDs and Base64', text: 'request_id=550e8400-e29b-41d4-a716-446655440000 payload=SGVsbG8sIHdvcmxkIQ==' },
    { name: 'Emoji sequences', text: 'Family: 👨‍👩‍👧‍👦; coder: 👩🏽‍💻' },
    { name: 'Strawberry', text: 'How many R’s are in the word strawberry?' },
    { name: 'JSON', text: '{"user_id":42,"active":true,"tags":["atlas","tokens"],"note":"hello world"}' },
  ] as const
  const DEFAULT = PRESETS[0].text
  // Seeded from ?text= so a tokenization result is a shareable link.
  let text = $state(readTextParam('text') ?? DEFAULT)
  $effect(() => syncTextParam('text', text, DEFAULT))

  // One shared inspector strip under all four columns (see TokenizedText),
  // and so one pin across them.
  let active = $state<Token | null>(null)
  const pin = sharedPin()

  const COLUMNS: { id: EncodingName; label: string }[] = [
    { id: 'gpt2', label: 'GPT-2' },
    { id: 'cl100k', label: 'GPT-4' },
    { id: 'o200k', label: 'GPT-4o' },
    { id: 'llama3', label: 'Llama 3' },
  ]

  // Token count per column (each encoding lazy-loads independently). A
  // column whose tokenizer never arrives counts "?" instead of "…" forever.
  let counts = $state<Partial<Record<EncodingName, number>>>({})
  let failed = $state<Partial<Record<EncodingName, boolean>>>({})
  $effect(() => {
    if (!visible) return
    const current = text
    let cancelled = false
    for (const col of COLUMNS) {
      countTokens(current, col.id).then(
        (n) => {
          if (cancelled) return
          counts = { ...counts, [col.id]: n }
          failed = { ...failed, [col.id]: false }
        },
        () => {
          if (cancelled) return
          const { [col.id]: _stale, ...rest } = counts
          counts = rest
          failed = { ...failed, [col.id]: true }
        },
      )
    }
    return () => {
      cancelled = true
    }
  })

  // The payoff line under the columns: which tokenizer needs the most tokens
  // for this text, which the fewest, and the ratio. Computed only once all four
  // counts are in, so it never compares a stale column with a fresh one.
  const listNames = (names: string[]) =>
    names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
  const summary = $derived.by(() => {
    const ns = COLUMNS.map((c) => counts[c.id])
    if (ns.some((n) => n === undefined)) return null
    const nums = ns as number[]
    const max = Math.max(...nums)
    const min = Math.min(...nums)
    const most = COLUMNS.filter((_, i) => nums[i] === max).map((c) => c.label)
    const fewest = COLUMNS.filter((_, i) => nums[i] === min).map((c) => c.label)
    const tok = (n: number) => `${n} token${n === 1 ? '' : 's'}`
    // Empty input: "All four need 0 tokens" says nothing (re-grade 4, P3-5).
    if (max === 0) return null
    if (max === min) return `All four tokenizers need ${tok(max)} for this text.`
    if (min === 0) return `${listNames(most)} ${most.length === 1 ? 'needs' : 'need'} ${tok(max)} for this text.`
    const ratio = (max / min).toFixed(1)
    return `${listNames(most)} ${most.length === 1 ? 'needs' : 'need'} ${tok(max)} for this text, ${ratio} times as many as ${listNames(fewest)} (${min}).`
  })

  // Spoken after an edit: the four counts in column order, once all are in.
  const spoken = $derived(
    COLUMNS.every((c) => counts[c.id] !== undefined)
      ? COLUMNS.map((c) => `${c.label} ${counts[c.id]} token${counts[c.id] === 1 ? '' : 's'}`).join(', ')
      : '',
  )
</script>

<div class="compare">
  <div class="presets" role="group" aria-label="Example texts">
    {#each PRESETS as preset (preset.name)}
      <button type="button" aria-pressed={text === preset.text} data-testid={`preset-${preset.name}`} onclick={() => (text = preset.text)}>{preset.name}</button>
    {/each}
  </div>
  <label class="field">
    <span class="label">Type some text to compare how the four tokenizers split it.</span>
    <textarea data-testid="compare-input" rows="2" bind:value={text}></textarea>
  </label>

  <div class="columns">
    {#each COLUMNS as col (col.id)}
      <div class="column" data-testid={`col-${col.id}`}>
        <header class="col-head">
          <span class="model">{col.label}</span>
          <span class="count">
            <strong data-testid={`count-${col.id}`}>{counts[col.id] ?? (failed[col.id] ? '?' : '…')}</strong>
            token{counts[col.id] === 1 ? '' : 's'}
          </span>
        </header>
        <TokenizedText
          {text}
          encoding={col.id}
          inspector={false}
          label={col.label}
          {pin}
          onhover={(t) => (active = t)}
        />
      </div>
    {/each}
  </div>
  <TokenInspector token={active} />
  <Announce text={spoken} />
  {#if summary}<p class="summary" data-testid="compare-summary">{summary}</p>{/if}
  <p class="legend muted">
    A column that seems to drop letters has cut a character into byte
    fragments, the hatched <span class="chip-demo">◌</span> chips from <SectionRef n={2} />,
    which have no letter to show.
  </p>
</div>

<style>
  .presets {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-bottom: 0.65rem;
  }
  .presets button {
    font: inherit;
    font-size: 0.82rem;
    color: var(--ink-soft);
    background: var(--parchment-light);
    border: 1px solid var(--line);
    border-radius: 3px;
    padding: 0.3rem 0.55rem;
    cursor: pointer;
  }
  /* One selected state across the page: the ink fill of §5 and §7. */
  .presets button[aria-pressed='true'] {
    color: var(--parchment-light);
    background: var(--ink);
    border-color: var(--ink);
  }
  .field {
    display: block;
  }
  .label {
    display: block;
    font-weight: 600;
    margin-bottom: 0.25rem;
  }
  textarea {
    width: 100%;
    font: inherit;
    padding: 0.5rem;
    box-sizing: border-box;
  }
  .columns {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
    margin-top: 1rem;
  }
  @media (min-width: 900px) {
    .columns {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
  .column {
    min-width: 0;
    border: 1px solid rgba(0, 0, 0, 0.15);
    border-radius: 4px;
    padding: 0.55rem;
  }
  .col-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 0.5rem;
    gap: 0.2rem;
  }
  .model {
    font-weight: 600;
    white-space: nowrap;
  }
  .count {
    font-size: 0.78rem;
    color: var(--ink-soft);
    white-space: nowrap;
  }
  .summary {
    margin: 0.75rem 0 0.25rem;
  }
  .legend {
    font-size: 0.85rem;
    line-height: 1.5;
  }
  .chip-demo {
    border: 1px dashed var(--rust);
    border-radius: 3px;
    padding: 0 0.25em;
    color: var(--rust);
    font-family: var(--mono, monospace);
  }
</style>
