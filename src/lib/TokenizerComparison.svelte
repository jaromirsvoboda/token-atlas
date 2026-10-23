<script lang="ts">
  import TokenizedTextComponent from './TokenizedText.svelte'
  import TokenInspector from './TokenInspector.svelte'
  import { countTokens, type EncodingName, type Token } from './tokenize'
  import { readTextParam, syncTextParam } from './urlState'
  import { whenSectionNear } from './inView'

  let visible = $state(false)
  let TokenizedText = $state<typeof TokenizedTextComponent | null>(null)
  $effect(() => whenSectionNear('comparison', () => {
    visible = true
    TokenizedText = TokenizedTextComponent
  }, 'text'))

  const PRESETS = [
    { name: 'Mixed default', text: '¿Cómo cancelo mi suscripción? 購読を解約したい。Отменить подписку 🙏' },
    { name: 'Python code', text: 'def normalize(name):\n    if name == "":\n        return None\n    return name.strip().lower()' },
    { name: 'UUID and Base64', text: 'request_id=550e8400-e29b-41d4-a716-446655440000 payload=SGVsbG8sIHdvcmxkIQ==' },
    { name: 'Emoji with ZWJ', text: 'Family: 👨‍👩‍👧‍👦; coder: 👩🏽‍💻' },
    { name: 'Strawberry', text: "How many R's are in the word strawberry?" },
    { name: 'JSON', text: '{"user_id":42,"active":true,"tags":["atlas","tokens"],"note":"hello world"}' },
  ] as const
  const DEFAULT = PRESETS[0].text
  // Seeded from ?text= so a tokenization result is a shareable link.
  let text = $state(readTextParam('text') ?? DEFAULT)
  $effect(() => syncTextParam('text', text, DEFAULT))

  // One shared inspector strip under all four columns (see TokenizedText).
  let active = $state<Token | null>(null)

  const COLUMNS: { id: EncodingName; label: string }[] = [
    { id: 'gpt2', label: 'GPT-2' },
    { id: 'cl100k', label: 'GPT-4' },
    { id: 'o200k', label: 'GPT-4o' },
    { id: 'llama3', label: 'Llama 3' },
  ]

  // Token count per column (each encoding lazy-loads independently).
  let counts = $state<Partial<Record<EncodingName, number>>>({})
  $effect(() => {
    if (!visible) return
    const current = text
    let cancelled = false
    for (const col of COLUMNS) {
      countTokens(current, col.id).then((n) => {
        if (!cancelled) counts = { ...counts, [col.id]: n }
      })
    }
    return () => {
      cancelled = true
    }
  })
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
            <strong data-testid={`count-${col.id}`}>{counts[col.id] ?? '…'}</strong>
            token{counts[col.id] === 1 ? '' : 's'}
          </span>
        </header>
        <TokenizedText
          {text}
          encoding={col.id}
          inspector={false}
          onhover={(t) => (active = t)}
        />
      </div>
    {/each}
  </div>
  <TokenInspector token={active} />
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
  .presets button[aria-pressed='true'] {
    color: var(--rust);
    border-color: var(--rust);
    font-weight: 700;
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
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
    margin-top: 1rem;
  }
  @media (min-width: 900px) {
    .columns {
      grid-template-columns: repeat(4, 1fr);
    }
  }
  .column {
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
</style>
