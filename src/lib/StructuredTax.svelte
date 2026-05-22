<script lang="ts">
  import { countTokens } from './tokenize'

  // §8 companion: structured text (JSON, code, indentation) is pure token tax.
  const PRETTY = `{
    "order": {
        "id": 1234567,
        "items": ["apple", "pear"],
        "paid": true
    }
}`
  let text = $state(PRETTY)
  let baseline = $state(PRETTY) // the count we measure savings against

  let tokens = $state(0)
  let baseTokens = $state(0)
  $effect(() => {
    const t = text
    const b = baseline
    let cancelled = false
    Promise.all([countTokens(t, 'o200k'), countTokens(b, 'o200k')]).then(([n, bn]) => {
      if (!cancelled) {
        tokens = n
        baseTokens = bn
      }
    })
    return () => {
      cancelled = true
    }
  })

  const saved = $derived(baseTokens > 0 ? baseTokens - tokens : 0)
  const savedPct = $derived(baseTokens > 0 ? Math.round((saved / baseTokens) * 100) : 0)

  function minify() {
    try {
      text = JSON.stringify(JSON.parse(text)) // valid JSON → compact form
    } catch {
      text = text.replace(/[ \t]*\n[ \t]*/g, '').replace(/[ \t]{2,}/g, ' ').trim()
    }
  }
  function reset() {
    text = PRETTY
    baseline = PRETTY
  }
</script>

<div class="struct">
  <p>
    Indentation, newlines and pretty-printing are real tokens — you pay for every
    space. Edit the payload, then minify it and watch the count drop:
  </p>

  <label class="field">
    <span class="sr-only">Structured text</span>
    <textarea data-testid="struct-input" rows="8" bind:value={text}></textarea>
  </label>

  <div class="bar">
    <button type="button" data-testid="minify-btn" onclick={minify}>Minify</button>
    <button type="button" onclick={reset}>Reset</button>
    <span class="count">
      <strong data-testid="struct-tokens">{tokens}</strong> tokens (o200k)
    </span>
    {#if saved > 0}
      <span class="savings" data-testid="struct-savings">
        −{saved} tokens ({savedPct}% smaller)
      </span>
    {/if}
  </div>

  <p class="note muted" data-testid="struct-note">
    Whitespace and indentation are pure overhead: minified JSON can be ~40%
    cheaper than the pretty-printed version for the same data, and a tab indent
    costs fewer tokens than the equivalent run of spaces. It isn’t always
    monotonic, though — o200k spends <em>two</em> tokens on a run of 20 dashes
    where cl100k spends one. Counts are live (o200k).
  </p>
</div>

<style>
  .struct p {
    line-height: 1.6;
  }
  .field {
    display: block;
    margin: 1rem 0 0.5rem;
  }
  textarea {
    width: 100%;
    font-family: var(--mono, monospace);
    font-size: 0.85rem;
    padding: 0.5rem;
    box-sizing: border-box;
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.8rem;
    margin: 0.5rem 0 1rem;
  }
  .bar button {
    font: inherit;
    padding: 0.2rem 0.7rem;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .count strong {
    font-size: 1.2rem;
    font-variant-numeric: tabular-nums;
  }
  .savings {
    color: var(--rust);
    font-weight: 600;
  }
  .note {
    font-size: 0.85rem;
    line-height: 1.55;
  }
  .muted {
    color: var(--ink-soft);
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
</style>
