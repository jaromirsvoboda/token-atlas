<script lang="ts">
  import { tokenize, type EncodingName, type Token } from './tokenize'
  import TokenChips from './TokenChips.svelte'
  import TokenInspector from './TokenInspector.svelte'
  import { whenSectionNear } from './inView'
  import { sharedPin } from './sharedPin.svelte'

  let visible = $state(false)
  $effect(() => whenSectionNear('comparison', () => (visible = true)))

  // §4: how tokenizers chop numbers, and why it hurts arithmetic.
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
    { id: 'cl100k', label: 'GPT-4' },
    { id: 'o200k', label: 'GPT-4o' },
    { id: 'llama3', label: 'Llama 3' },
  ]

  // Empty until the four tokenizers answer: the counts say "…" meanwhile,
  // and "?" if a tokenizer never arrives (never a made-up 0).
  let groups = $state<Record<string, Token[]>>({})
  let failed = $state<Record<string, boolean>>({})
  $effect(() => {
    if (!visible) return
    const t = shown
    let cancelled = false
    // Settled per tokenizer: one blocked chunk leaves the other rows intact.
    Promise.allSettled(ENCODINGS.map((e) => tokenize(t, e.id))).then((results) => {
      if (cancelled) return
      const next: Record<string, Token[]> = {}
      const lost: Record<string, boolean> = {}
      ENCODINGS.forEach((e, i) => {
        const r = results[i]
        if (r.status === 'fulfilled') next[e.id] = r.value
        else lost[e.id] = true
      })
      groups = next
      failed = lost
    })
    return () => {
      cancelled = true
    }
  })

  // One shared inspector strip under the table: whichever chip is hovered,
  // in any tokenizer's row, reports here, and the rows share one pin.
  let active = $state<Token | null>(null)
  const pin = sharedPin()
</script>

<div class="numbers">
  <h3>How numbers are cut</h3>
  <p>
    GPT-4, GPT-4o and Llama 3 do not read a number digit by digit. They cut a
    run of digits into groups of <strong>up to three</strong>, counting from the
    left, so the token <code>123</code> can stand for 123, 123 thousand or 123
    million, depending on how many digits follow. The default 1234567 comes out
    as <code>123|456|7</code>, while place value groups it as
    <code>1|234|567</code>.
  </p>

  <div class="controls">
    <input data-testid="number-input" inputmode="numeric" aria-label="Digits to tokenize" placeholder="Type digits (0-9)" bind:value={raw} />
    {#if ignored}<small data-testid="number-ignored">Ignored characters: {ignored}</small>{/if}
    <label class="toggle">
      <input type="checkbox" data-testid="commas-toggle" bind:checked={commas} />
      Add thousands separators
    </label>
  </div>

  <table class="rows">
    <caption class="sr-only">How each tokenizer cuts your number into tokens</caption>
    <tbody>
      {#each ENCODINGS as e (e.id)}
        {@const row = groups[e.id]}
        <tr>
          <th scope="row">{e.label}</th>
          <td data-testid={`groups-${e.id}`}>
            <TokenChips tokens={row ?? []} label={e.label} {pin} onhover={(t) => (active = t)} />
            <span class="cnt muted" data-testid={`groups-count-${e.id}`}>{row ? row.length : failed[e.id] ? '?' : '…'} token{row?.length === 1 ? '' : 's'}</span>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
  <TokenInspector token={active} />

  <p data-testid="number-note">
    With thousands separators, GPT-4, GPT-4o and Llama 3 cut
    <code>1|,|234|,|567</code>, in step with place value, at the price of two
    extra tokens for the commas. GPT-2 has no three-digit cap, and its
    merges fall where they fall: <code>123|45|67</code> without separators.
    Other designs go to the extremes. Llama 1 and 2 and Gemma give every
    digit its own token. xVal, a research scheme, uses one token for every
    number and scales that token’s embedding by the number’s value
    (arXiv:2310.02989v1).
  </p>
  <p>
    The grouping matters for arithmetic. Grouped from the left, the pieces of
    two numbers in a sum need not line up by place value. When commas forced
    right-to-left grouping, GPT-3.5 and GPT-4 did much better at arithmetic
    (arXiv:2402.14903).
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
  .muted {
    color: var(--ink-soft);
  }
</style>
