<script lang="ts">
  import { tokenize, type EncodingName, type Token } from './tokenize'

  // §: how tokenizers chop numbers — and why it hurts arithmetic.
  let raw = $state('1234567')
  let commas = $state(false)

  // Pure-digit guard; thousands separators inserted right-to-left.
  const digits = $derived(raw.replace(/[^\d]/g, ''))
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

  const vis = (t: string) => t.replaceAll(' ', '␣')
</script>

<div class="numbers">
  <p>
    Numbers aren’t tokenized digit-by-digit. Modern tokenizers chop them into
    groups of <strong>up to three digits</strong>, left to right, so the same
    number splits unevenly and a digit’s <em>place value</em> shifts depending
    on the number’s length. Type a number:
  </p>

  <div class="controls">
    <input data-testid="number-input" inputmode="numeric" bind:value={raw} />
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
            {#each groups[e.id] ?? [] as tok, i (i)}<span
                class="dchip"
                class:dchip--alt={i % 2 === 1}>{vis(tok.text)}</span
              >{/each}
            <span class="cnt muted">{(groups[e.id] ?? []).length} tokens</span>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>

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
  .dchip {
    display: inline-block;
    font-family: var(--mono, monospace);
    padding: 0.1em 0.4em;
    /* No horizontal gap between chips (site-wide chip convention);
       alternating backgrounds mark the boundaries. */
    margin: 0 0 2px 0;
    border: 1px solid var(--line);
    border-radius: 3px;
    background: var(--parchment-light);
  }
  .dchip--alt {
    background: var(--parchment-dark);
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
