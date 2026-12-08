<script lang="ts">
  import { MAX_COUNT, cacheEstimate, formatUsd, minimumCacheTokens } from './cost'
  import Announce from './Announce.svelte'
  import { pricesOn, todayIso } from './data/pricing'
  import { priced } from './data/livePrices.svelte'

  const cacheRows = pricesOn(todayIso()).filter((m) => m.cachedInputPerM != null)
  let modelId = $state(cacheRows[0]?.id ?? '')
  let prefix = $state(1500)
  let unique = $state(120)
  let requests = $state(200)
  let hitRate = $state(80)
  // Same rates as the table above: live when the refresh loaded.
  const model = $derived(priced(cacheRows.find((m) => m.id === modelId) ?? cacheRows[0]))
  const result = $derived(cacheEstimate(model, prefix, unique, requests, Number(hitRate) / 100))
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
  <h3>The caching lever</h3>
  <p>Reading from the cache costs 10% of the input price or less on every current model in the table. The cache matches the exact token sequence of the prefix, the opening stretch that is identical on every call, so a timestamp or a reordered field near the top breaks the match from that point on. Put stable instructions and tool schemas first, and more of each request is billed at the cached rate.</p>

  <div class="controls">
    <label>Model <select data-testid="cache-model" bind:value={modelId}>{#each cacheRows as m}<option value={m.id}>{m.name}</option>{/each}</select></label>
    <label>Shared prefix tokens <input type="number" min="0" max={MAX_COUNT} placeholder="0" data-testid="cache-prefix" bind:value={prefix} /></label>
    <label>Unique tokens per call <input type="number" min="0" max={MAX_COUNT} placeholder="0" data-testid="cache-unique" bind:value={unique} /></label>
    <label>Requests <input type="number" min="1" max={MAX_COUNT} placeholder="0" data-testid="cache-requests" bind:value={requests} /></label>
    <label>Cache hit rate (%) <input type="number" min="0" max="100" placeholder="0" data-testid="cache-hit-rate" bind:value={hitRate} /></label>
  </div>

  <p data-testid="cache-eligibility">{minimumCacheTokens(model) === 0 ? 'Google lists no caching minimum for this model; this estimate applies no minimum prefix length.' : result.eligible ? `Prefix meets the ${minimumCacheTokens(model).toLocaleString()}-token minimum${openAiAssumed ? ' (assumed; OpenAI says it varies by request settings for this model)' : ''}.` : `Prefix is below the ${minimumCacheTokens(model).toLocaleString()}-token minimum${openAiAssumed ? ' (assumed)' : ''}; no cache discount applies.`}</p>
  <div class="results">
    <div class="res"><div class="lbl">No caching</div><div class="amt" data-testid="cache-naive" data-usd={result.naiveUsd}>{formatUsd(result.naiveUsd)}</div></div>
    <div class="res res--win"><div class="lbl">With caching</div><div class="amt" data-testid="cache-cached" data-usd={result.cachedUsd}>{formatUsd(result.cachedUsd)}</div></div>
    <div class="res"><div class="lbl" data-testid="cache-saved-label">{savedLabel}</div><div class="amt" data-testid="cache-saved">{Math.abs(savedPct)}%</div></div>
  </div>
  <Announce text={spoken} />

  <p class="note muted" data-testid="cache-note">This estimate covers eligible repeated prefixes. The first request writes the prefix, and each later miss, caused by an expired entry or a changed prefix, writes it again. Hits pay the selected model’s cached-read price, while unique input always pays the full input price.</p>
  <p>At OpenAI, GPT-5.6 and later (the GPT-6 rows here) cache a prefix of 1,024 tokens or more and charge 1.25 times the input price to write it. The entry lasts at least 30 minutes; a 12-hour lifetime in the Responses API costs 2.5 times input to write. Earlier models charge nothing extra for writes. GPT-5.5 typically keeps entries around 30 minutes, up to 24 hours, and older models 5 to 10 minutes of inactivity in memory, or up to 24 hours with extended retention. Their minimum prefix depends on request settings, so this estimate assumes 1,024 tokens. GPT-4o, a legacy row, reads cached input at half price.</p>
  <p>At Anthropic, the default cache lasts 5 minutes and is refreshed each time it is used. A write costs 1.25 times the input price, the rate this estimate uses, or twice the input price for the optional one-hour cache. Reads cost 0.1 times input, except 0.05 times on Opus 5.5 and Sonnet 5.5 and 0.025 times on Fable 5.2. The minimum prefix is 512 tokens on Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5, and 1,024 on Sonnet 4.6.</p>
  <p>Google bills explicit caches for hourly storage, listed for 3.8 Flash and 3.5 Flash-Lite and left out of this input-only estimate. The Gemini 4 models support implicit caching only; they and 3.8 Flash have a 4,096-token minimum.</p>
  <p class="sources">Sources: <a href="https://developers.openai.com/api/docs/guides/prompt-caching">OpenAI prompt caching</a>, <a href="https://platform.claude.com/docs/en/build-with-claude/prompt-caching">Anthropic prompt caching</a>, <a href="https://aistudio.google.com/docs/caching">Gemini context caching</a>, <a href="https://aistudio.google.com/docs/pricing">Gemini pricing</a>.</p>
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
