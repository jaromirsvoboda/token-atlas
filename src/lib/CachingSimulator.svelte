<script lang="ts">
  import { MAX_COUNT, cacheEstimate, clampCount, formatUsd, minimumCacheTokens } from './cost'
  import Announce from './Announce.svelte'
  import { pricesOn, todayIso } from './data/pricing'
  import { liveOverlay, priced } from './data/livePrices.svelte'

  const cacheRows = pricesOn(todayIso()).filter((m) => m.cachedInputPerM != null)
  let modelId = $state(cacheRows[0]?.id ?? '')
  let prefix = $state(1500)
  let unique = $state(120)
  let requests = $state(200)
  let hitRate = $state(80)
  // Same rates as the table above: live when the refresh loaded.
  const model = $derived(priced(cacheRows.find((m) => m.id === modelId) ?? cacheRows[0]))
  // Impossible entries are clamped (final QA P3-3): a hit rate above 100%
  // or no requests at all. The field shows the clamped value once the reader
  // leaves it, so the box and the result agree.
  const calls = $derived(Math.max(1, clampCount(requests)))
  const hits = $derived(Math.min(100, Math.max(0, Number(hitRate) || 0)))
  const result = $derived(cacheEstimate(model, prefix, unique, calls, hits / 100))
  const savedPct = $derived(result.naiveUsd > 0 ? Math.round((result.naiveUsd - result.cachedUsd) / result.naiveUsd * 100) : 0)
  // Writes cost more than plain input, so with few hits caching can lose.
  const savedLabel = $derived(savedPct < 0 ? 'Costs more' : 'Saved')
  const spoken = $derived(
    `Without caching ${formatUsd(result.naiveUsd)}, with caching ${formatUsd(result.cachedUsd)}, ${savedPct < 0 ? `costs ${-savedPct}% more` : `saved ${savedPct}%`}`,
  )
  // Before GPT-5.6 OpenAI's minimum varies by request settings; 1,024 is an assumption.
  const openAiAssumed = $derived(model.provider === 'OpenAI' && model.cacheWritePerM === undefined)
</script>

<div class="cache">
  <h3>Prompt caching</h3>
  <p>When the start of a prompt repeats from call to call, providers can cache that prefix and bill the repeat at a discount. Reading from the cache costs 10% of the input price or less on every current model in the table (the legacy GPT-4o row pays half). The cache matches the exact token sequence of the prefix, so a timestamp or a reordered field near the top breaks the match from that point on. Put stable instructions and tool schemas first, and more of each request is billed at the cached rate.</p>

  <div class="controls">
    <label>Model <select data-testid="cache-model" bind:value={modelId}>{#each cacheRows as m}<option value={m.id}>{m.name}</option>{/each}</select></label>
    <label>Shared prefix tokens <input type="number" min="0" max={MAX_COUNT} placeholder="0" data-testid="cache-prefix" bind:value={prefix} /></label>
    <label>Unique tokens per call <input type="number" min="0" max={MAX_COUNT} placeholder="0" data-testid="cache-unique" bind:value={unique} /></label>
    <label>Requests <input type="number" min="1" max={MAX_COUNT} placeholder="0" data-testid="cache-requests" bind:value={requests} onchange={() => (requests = calls)} /></label>
    <label>Cache hit rate (%) <input type="number" min="0" max="100" placeholder="0" data-testid="cache-hit-rate" bind:value={hitRate} onchange={() => (hitRate = hits)} /></label>
  </div>

  <p data-testid="cache-eligibility">{minimumCacheTokens(model) === 0 ? 'Google lists no caching minimum for this model, and we apply none.' : result.eligible ? `Prefix meets the ${minimumCacheTokens(model).toLocaleString()}-token minimum${openAiAssumed ? ' (our assumption; OpenAI says it varies with request settings for this model)' : ''}.` : `Prefix is below the ${minimumCacheTokens(model).toLocaleString()}-token minimum${openAiAssumed ? ' (our assumption)' : ''}; no cache discount applies.`}</p>
  <div class="results">
    <div class="res"><div class="lbl">No caching</div><div class="amt" data-testid="cache-naive" data-usd={result.naiveUsd}>{formatUsd(result.naiveUsd)}</div></div>
    <div class="res res--win"><div class="lbl">With caching</div><div class="amt" data-testid="cache-cached" data-usd={result.cachedUsd}>{formatUsd(result.cachedUsd)}</div></div>
    <div class="res"><div class="lbl" data-testid="cache-saved-label">{savedLabel}</div><div class="amt" data-testid="cache-saved">{Math.abs(savedPct)}%</div></div>
  </div>
  <Announce text={spoken} baseline={liveOverlay.prices} />

  <p class="note muted" data-testid="cache-note">In our estimate, only a shared prefix that meets the minimum is cached. The first request writes it, and each later miss, caused by an expired entry or a changed prefix, writes it again. Hits pay the selected model’s cached-read price; unique input always pays the full input price. Each provider’s minimums, write prices and lifetimes are in the reference panel below.</p>
</div>

<style>
  .cache p {
    line-height: 1.6;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center;
    margin: 1rem 0;
  }
  .controls label {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.9rem;
  }
  .controls input[type='number'] {
    font: inherit;
    width: 5.5rem;
    padding: 0.2rem 0.4rem;
    color: inherit;
    background: var(--parchment-light);
    border: 1px solid var(--line);
  }
  .controls select { font: inherit; padding: 0.2rem 0.4rem; color: inherit; background: var(--parchment-light); border: 1px solid var(--line); }
  /* One ruled row of three figures (a ledger line, not three stat cards). */
  .results {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    margin: 1rem 0;
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
  }
  .res {
    text-align: center;
    padding: 0.5rem 0.3rem;
  }
  .res + .res {
    border-left: 1px solid var(--line);
  }
  .lbl {
    font-size: 0.8rem;
    color: var(--ink-soft);
    white-space: nowrap;
  }
  .amt {
    font-size: 1.35rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }
  .note {
    font-size: 0.85rem;
    line-height: 1.55;
  }
  .muted {
    color: var(--ink-soft);
  }
</style>
