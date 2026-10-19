<script lang="ts">
  import { estimateCost, formatUsd, type CostEstimate } from './cost'
  import { readTextParam, syncTextParam } from './urlState'
  import {
    MODEL_PRICES,
    PRICING_DISCLAIMER,
    PRICING_SOURCES,
    type Provider,
  } from './data/pricing'
  import { fetchLivePrices, refreshedModelIds, type LivePrice } from './data/livePricing'
  import { whenSectionNear } from './inView'

  let visible = $state(false)
  $effect(() => whenSectionNear('cost', () => (visible = true), 'cost'))

  // A realistic multilingual support message — chosen because it splits the
  // tokenizers apart (Spanish + CJK + Cyrillic + emoji): o200k, Llama 3 and the
  // older cl100k each chop it into a different number of tokens, so the count
  // column actually varies. (Plain English would read as ~the same count for
  // every model, since most share o200k.)
  const DEFAULT = '¿Cómo cancelo mi suscripción? 訂閱を解約したい。Спасибо! 🙏'
  // Seeded from ?cost= so a cost comparison is a shareable link.
  let text = $state(readTextParam('cost') ?? DEFAULT)
  $effect(() => syncTextParam('cost', text, DEFAULT))

  const REQUEST_OPTIONS = [1, 1_000, 1_000_000]
  let requests = $state(1_000)

  // Group rows by provider, preserving the dataset's order within each group.
  const PROVIDER_ORDER: Provider[] = ['OpenAI', 'Anthropic', 'Google', 'Meta']
  const groups = PROVIDER_ORDER.map((provider) => ({
    provider,
    models: MODEL_PRICES.filter((m) => m.provider === provider),
  })).filter((g) => g.models.length > 0)

  const anyEstimated = MODEL_PRICES.some((m) => m.estimated)

  // Live price overlay: the baked snapshot is the fallback, but at view time
  // we try to refresh the rates from the LiteLLM cost map (static JSON, no
  // key, no model API). Skipped under vitest so tests never touch the network.
  let live = $state<Record<string, LivePrice> | null>(null)
  $effect(() => {
    if (!visible) return
    if (import.meta.env.MODE === 'test') return
    let cancelled = false
    fetchLivePrices(MODEL_PRICES.map((m) => m.id)).then((p) => {
      if (!cancelled && refreshedModelIds(p).length === MODEL_PRICES.length) live = p
    })
    return () => {
      cancelled = true
    }
  })

  let estimates = $state<Record<string, CostEstimate>>({})
  $effect(() => {
    if (!visible) return
    const current = text
    const overlay = live
    let cancelled = false
    for (const m of MODEL_PRICES) {
      const priced = overlay?.[m.id] ? { ...m, ...overlay[m.id] } : m
      estimateCost(current, priced).then((e) => {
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

  <!-- svelte-ignore a11y_no_noninteractive_tabindex --><!-- The region must receive focus when its table overflows. -->
  <div class="table-scroll" tabindex="0" role="region" aria-label="Model token and input cost comparison"><table class="models">
    <thead>
      <tr>
        <th scope="col">Model</th><th scope="col">Tokenizer</th><th scope="col"
          >Tokens</th
        ><th scope="col">Input cost</th>
      </tr>
    </thead>
    <tbody>
      {#each groups as g (g.provider)}
        <tr class="group">
          <th class="group-desktop" scope="colgroup" colspan="4">{g.provider}</th>
          <th class="group-mobile" scope="colgroup" colspan="3">{g.provider}</th>
        </tr>
        {#each g.models as m (m.id)}
          {@const est = estimates[m.id]}
          <tr data-testid={`row-${m.id}`}>
            <td>
              {m.name}{#if m.host}<span class="muted"> · {m.host}</span>{/if}
              {#if m.legacy}<span class="badge" title={m.note}>legacy</span>{/if}
              {#if m.estimated}<span
                  class="badge badge--est"
                  data-testid={`estimated-${m.id}`}
                  title={m.note ??
                    'Estimated: this provider ships no client-side tokenizer, so the count is an o200k proxy, not exact.'}
                  >estimated</span
                >{/if}
              <span class="tokenizer-mobile" class:est={m.estimated}>{m.tokenizerLabel}{#if m.estimated}&nbsp;≈{/if}</span>
            </td>
            <td
              class="tokenizer"
              class:est={m.estimated}
              data-testid={`tokenizer-${m.id}`}
              title={m.estimated
                ? 'No public tokenizer; counted with o200k as a proxy.'
                : undefined}>{m.tokenizerLabel}{#if m.estimated}&nbsp;≈{/if}</td
            >
            <td data-testid={`tokens-${m.id}`} class:est={m.estimated}>
              {#if est}{m.estimated ? '≈ ' : ''}{est.tokens}{:else}…{/if}
            </td>
            <td
              class="cost"
              class:est={m.estimated}
              data-testid={`cost-${m.id}`}
              data-total-usd={(est?.inputUsd ?? 0) * requests}
            >
              {#if est}{m.estimated ? '≈ ' : ''}{formatUsd(est.inputUsd * requests)}{:else}…{/if}
            </td>
          </tr>
        {/each}
      {/each}
    </tbody>
  </table></div>

  <p class="takeaway" data-testid="cost-takeaway">
    A token count is a property of the <em>tokenizer</em>, not the model. Every
    model sharing OpenAI’s <code>o200k</code> reads this text as the same number,
    while the older <code>cl100k</code> (GPT-3.5) and Llama 3 land elsewhere. The
    <strong>price per token</strong> swings far more than the count does.
  </p>

  {#if anyEstimated}
    <p class="estimate-note muted" data-testid="estimate-note">
      <strong>≈ estimated.</strong> Anthropic and Google publish no tokenizer you
      can run in the browser, and counting tokens through their APIs would mean a
      network call, which this page never makes. Those counts use OpenAI’s
      o200k tokenizer as a stand-in, so treat them as ballpark, not exact. The
      gap is real money: Anthropic’s own docs say Claude Opus 4.7 and later use a
      new tokenizer that can emit <strong>up to 35% more tokens for the same
      text</strong>, so the bill climbs even when the advertised per-token price
      hasn’t moved. OpenAI and Llama counts are exact: those tokenizers ship with
      the page.
    </p>
  {/if}

  <p class="disclaimer muted" data-testid="price-disclaimer">
    {#if live}<span data-testid="live-prices-note"
        >Rates in this table were refreshed when the page loaded, from the
        community-maintained LiteLLM cost registry ({Object.keys(live).length}
        of {MODEL_PRICES.length} models matched); the dated snapshot below is
        what you would see offline.<br /></span
      >{/if}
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
  /* On narrow phones the table's min-content width exceeds the column; let
     it scroll within its own box instead of widening the whole page. */
  .table-scroll {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .models th,
  .models td {
    text-align: left;
    padding: 0.35rem 0.5rem;
    border-bottom: 1px solid var(--line, rgba(0, 0, 0, 0.12));
  }
  .models th:nth-child(3),
  .models td:nth-child(3),
  .cost {
    text-align: right;
  }
  .models td:nth-child(3) {
    font-variant-numeric: tabular-nums;
  }
  .group th {
    font-family: var(--display, serif);
    font-size: 0.78rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink-soft, #6b6354);
    padding-top: 0.9rem;
    border-bottom: 1px solid var(--line, rgba(0, 0, 0, 0.25));
  }
  .group-mobile {
    display: none;
  }
  .cost {
    font-variant-numeric: tabular-nums;
    font-weight: 600;
  }
  .tokenizer {
    font-family: var(--mono, monospace);
    font-size: 0.82rem;
    color: var(--ink-soft, #6b6354);
    white-space: nowrap;
  }
  .tokenizer-mobile {
    display: none;
  }
  @media (max-width: 520px) {
    .models {
      font-size: 0.8rem;
      table-layout: fixed;
    }
    .models th,
    .models td {
      padding: 0.3rem 0.2rem;
    }
    .models thead th:nth-child(2),
    .models tbody tr:not(.group) td:nth-child(2) {
      display: none;
    }
    .group-desktop {
      display: none;
    }
    .group-mobile {
      display: table-cell;
    }
    .models thead th:first-child,
    .models tbody tr:not(.group) td:first-child {
      width: 48%;
      overflow-wrap: anywhere;
    }
    .models thead th:nth-child(3),
    .models tbody tr:not(.group) td:nth-child(3) {
      width: 19%;
    }
    .models thead th:last-child,
    .models tbody tr:not(.group) td:last-child {
      width: 33%;
    }
    .tokenizer-mobile {
      display: block;
      font-family: var(--mono, monospace);
      font-size: 0.72rem;
      color: var(--ink-soft);
      overflow-wrap: anywhere;
    }
    .cost {
      white-space: nowrap;
    }
  }
  .takeaway {
    font-size: 0.92rem;
    line-height: 1.55;
    margin-top: 0.9rem;
  }
  .takeaway code {
    font-size: 0.86em;
  }
  td.est {
    color: var(--ink-soft, #6b6354);
    font-weight: 500;
  }
  .badge {
    font-size: 0.7rem;
    border: 1px solid currentColor;
    border-radius: 3px;
    padding: 0 0.25rem;
    opacity: 0.7;
    cursor: help;
  }
  .badge--est {
    color: var(--rust, #9e391a);
    opacity: 0.9;
  }
  .muted {
    color: var(--ink-soft, #6b6354);
  }
  .estimate-note {
    font-size: 0.82rem;
    line-height: 1.5;
    margin-top: 1rem;
    padding: 0.6rem 0.8rem;
    border-left: 2px solid var(--rust, #9e391a);
  }
  .disclaimer {
    font-size: 0.8rem;
    margin-top: 1rem;
  }
</style>
