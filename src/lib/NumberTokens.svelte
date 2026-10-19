<script lang="ts">
  import { tokenize, type EncodingName, type Token } from './tokenize'
  import TokenChips from './TokenChips.svelte'
  import TokenInspector from './TokenInspector.svelte'
  import { whenSectionNear } from './inView'

  let visible = $state(false)
  $effect(() => whenSectionNear('comparison', () => (visible = true)))

  // §: how tokenizers chop numbers — and why it hurts arithmetic.
  let raw = $state('1234567')
  let commas = $state(false)

  // Pure-digit guard; thousands separators inserted right-to-left.
  const digits = $derived(raw.replace(/[^0-9]/g, ''))
  const ignored = $derived(
    [...new Set([...raw].filter((ch) => !/^[0-9]$/.test(ch)))]
      .map((ch) => ch === ' ' ? '␣' : ch === '\n' ? '\\n' : ch === '\t' ? '\\t' : ch)
      .join(', '),
  )
  const shown = $derived(
    commas ? digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : digits,
  )

  const ENCODINGS: { id: EncodingName; label: string }[] = [
    { id: 'gpt2', label: 'GPT-2' },
    { id: 'cl100k', label: 'GPT-4 (cl100k)' },
    { id: 'o200k', label: 'GPT-4o (o200k)' },
    { id: 'llama3', label: 'Llama 3' },
  ]

  let groups = $state<Record<string, Token[]>>({})
  $effect(() => {
    if (!visible) return
    const t = shown
    let cancelled = false
    Promise.all(ENCODINGS.map((e) => tokenize(t, e.id))).then((results) => {
      if (cancelled) return
      const next: Record<string, Token[]> = {}
      ENCODINGS.forEach((e, i) => (next[e.id] = results[i]))
      groups = next
    })
    return () => {
      cancelled = true
    }
  })

  // One shared inspector strip under the table: whichever chip is hovered,
  // in any tokenizer's row, reports here.
  let active = $state<Token | null>(null)
</script>

<div class="numbers">
  <p>
    Numbers aren’t tokenized digit-by-digit. Modern tokenizers chop them into
    groups of <strong>up to three digits</strong>, left to right, so the same
    number splits unevenly and a digit’s <em>place value</em> shifts depending
    on the number’s length. Type a number:
  </p>

  <div class="controls">
    <input data-testid="number-input" inputmode="numeric" aria-label="Number to tokenize" placeholder="Type digits (0-9)" bind:value={raw} />
    {#if ignored}<small data-testid="number-ignored">ignored: {ignored}</small>{/if}
    <label class="toggle">
      <input type="checkbox" data-testid="commas-toggle" bind:checked={commas} />
      add thousands separators
    </label>
  </div>

  <table class="rows">
    <tbody>
      {#each ENCODINGS as e (e.id)}
        <tr>
          <th scope="row">{e.label}</th>
          <td data-testid={`groups-${e.id}`}>
            <TokenChips tokens={groups[e.id] ?? []} onhover={(t) => (active = t)} />
            <span class="cnt muted">{(groups[e.id] ?? []).length} tokens</span>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
  <TokenInspector token={active} />

  <p class="note muted" data-testid="number-note">
    GPT-2 had no cap (note its ragged <code>123|45|67</code>); cl100k, o200k and
    <strong>Llama 3</strong> all cap at three digits. Per-<em>digit</em>
    tokenization is a different lineage: <strong>Llama 1, Mixtral and Gemma</strong>,
    not Llama 3. Because default left-to-right grouping misaligns place value
    between an addition’s operands, forcing right-to-left grouping (e.g. with
    commas) measurably improves arithmetic accuracy (arXiv:2402.14903); encoding
    a number as a single value-scaled token is another fix (xVal, arXiv:2310.02989).
  </p>
</div>

<style>
  .numbers p {
    line-height: 1.6;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center;
    margin: 1rem 0;
  }
  .controls input:not([type='checkbox']) {
    font: inherit;
    padding: 0.3rem 0.5rem;
    width: 12rem;
  }
  .toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }
  .rows {
    border-collapse: collapse;
    width: 100%;
  }
  .rows th {
    text-align: left;
    padding: 0.4rem 0.8rem 0.4rem 0;
    white-space: nowrap;
    font-family: var(--display, serif);
    font-weight: 600;
    vertical-align: top;
  }
  .rows td {
    padding: 0.4rem 0;
    border-bottom: 1px solid var(--line);
  }
  .cnt {
    font-size: 0.78rem;
    margin-left: 0.4rem;
  }
  .note {
    font-size: 0.85rem;
    line-height: 1.55;
    margin-top: 1rem;
  }
  .muted {
    color: var(--ink-soft);
  }
</style>
