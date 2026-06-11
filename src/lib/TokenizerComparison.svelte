<script lang="ts">
  import TokenizedText from './TokenizedText.svelte'
  import TokenInspector from './TokenInspector.svelte'
  import { countTokens, type EncodingName, type Token } from './tokenize'
  import { readTextParam, syncTextParam } from './urlState'

  // Default shows where tokenizers diverge most: a number (digit grouping),
  // CJK (vocabulary coverage), and punctuation.
  const DEFAULT = 'The answer is 1234567.89; 你好, world!'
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
  <label class="field">
    <span class="label">Type anything; watch each model split it differently:</span>
    <textarea data-testid="compare-input" rows="2" bind:value={text}></textarea>
  </label>

  <div class="columns">
    {#each COLUMNS as col (col.id)}
      <div class="column" data-testid={`col-${col.id}`}>
        <header class="col-head">
          <span class="model">{col.label}</span>
          <span class="count">
            <strong data-testid={`count-${col.id}`}>{counts[col.id] ?? '…'}</strong>
            tokens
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
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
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
    padding: 0.75rem;
  }
  .col-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 0.5rem;
    gap: 0.5rem;
  }
  .model {
    font-weight: 600;
  }
  .count {
    font-size: 0.85rem;
    color: #6b6354;
  }
</style>
