<script lang="ts">
  import { estimateCost, formatUsd, type CostEstimate } from './cost'
  import {
    MODEL_PRICES,
    PRICING_DISCLAIMER,
    PRICING_SOURCES,
  } from './data/pricing'

  // UDHR Article 1 (English) — same passage as §5, so costs are comparable.
  const DEFAULT =
    'All human beings are born free and equal in dignity and rights. They are endowed with reason and conscience and should act towards one another in a spirit of brotherhood.'
  let text = $state(DEFAULT)

  const REQUEST_OPTIONS = [1, 1_000, 1_000_000]
  let requests = $state(1_000)

  let estimates = $state<Record<string, CostEstimate>>({})
  $effect(() => {
    const current = text
    let cancelled = false
    for (const m of MODEL_PRICES) {
      estimateCost(current, m).then((e) => {
        if (!cancelled) estimates = { ...estimates, [m.id]: e }
      })
    }
    return () => {
      cancelled = true
    }
  })
</script>

<div class="calc">
  <label class="field">
    <span class="label">Text to send:</span>
    <textarea data-testid="cost-input" rows="3" bind:value={text}></textarea>
  </label>

  <label class="field requests">
    <span class="label">Number of requests:</span>
    <select data-testid="requests-select" bind:value={requests}>
      {#each REQUEST_OPTIONS as r (r)}
        <option value={r}>{r.toLocaleString()}</option>
      {/each}
    </select>
  </label>

  <table class="models">
    <thead>
      <tr>
        <th scope="col">Model</th><th scope="col">Tokens</th><th scope="col">Input cost</th>
      </tr>
    </thead>
    <tbody>
      {#each MODEL_PRICES as m (m.id)}
        {@const est = estimates[m.id]}
        <tr data-testid={`row-${m.id}`}>
          <td>
            {m.name}{#if m.host}<span class="muted"> · {m.host}</span>{/if}
            {#if m.legacy}<span class="badge">legacy</span>{/if}
            {#if m.fromMemory}<span
                class="badge badge--warn"
                data-testid={`unverified-${m.id}`}
                title="Price recalled, not confirmed from a live source — re-verify before relying on it"
                >unverified</span
              >{/if}
          </td>
          <td data-testid={`tokens-${m.id}`}>{est ? est.tokens : '…'}</td>
          <td
            class="cost"
            data-testid={`cost-${m.id}`}
            data-total-usd={(est?.inputUsd ?? 0) * requests}
          >
            {est ? formatUsd(est.inputUsd * requests) : '…'}
          </td>
        </tr>
      {/each}
    </tbody>
  </table>

  <p class="disclaimer muted" data-testid="price-disclaimer">
    {PRICING_DISCLAIMER}
    <br />Sources: {PRICING_SOURCES}
  </p>
</div>

<style>
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
  .field {
    display: block;
    margin-bottom: 0.75rem;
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
  .requests {
    max-width: 16rem;
  }
  select {
    font: inherit;
    padding: 0.2rem 0.4rem;
  }
  .models {
    width: 100%;
    border-collapse: collapse;
    margin-top: 0.5rem;
  }
  .models th,
  .models td {
    text-align: left;
    padding: 0.35rem 0.5rem;
    border-bottom: 1px solid rgba(0, 0, 0, 0.12);
  }
  .models th:nth-child(2),
  .models td:nth-child(2),
  .cost {
    text-align: right;
  }
  .cost {
    font-variant-numeric: tabular-nums;
    font-weight: 600;
  }
  .badge {
    font-size: 0.7rem;
    border: 1px solid currentColor;
    border-radius: 3px;
    padding: 0 0.25rem;
    opacity: 0.7;
  }
  .badge--warn {
    color: #9e391a;
    opacity: 0.9;
  }
  .muted {
    color: #6b6354;
  }
  .disclaimer {
    font-size: 0.8rem;
    margin-top: 1rem;
  }
</style>
