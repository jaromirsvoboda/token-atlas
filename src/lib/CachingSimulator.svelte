<script lang="ts">
  import { cacheEstimate, formatUsd, minimumCacheTokens } from './cost'
  import { MODEL_PRICES } from './data/pricing'

  const cacheRows = MODEL_PRICES.filter((m) => m.cachedInputPerM != null)
  let modelId = $state(cacheRows[0]?.id ?? '')
  let prefix = $state(1500)
  let unique = $state(120)
  let requests = $state(200)
  let hitRate = $state(80)
  const model = $derived(cacheRows.find((m) => m.id === modelId) ?? cacheRows[0])
  const result = $derived(cacheEstimate(model, prefix, unique, requests, Number(hitRate) / 100))
  const savedPct = $derived(result.naiveUsd > 0 ? Math.round((result.naiveUsd - result.cachedUsd) / result.naiveUsd * 100) : 0)
  // Before GPT-5.6 OpenAI's minimum varies by request settings; 1,024 is an assumption.
  const openAiAssumed = $derived(model.provider === 'OpenAI' && model.cacheWritePerM === undefined)
</script>

<div class="cache">
  <h3>The caching lever</h3>
  <p>The cache matches the exact token sequence of a prefix. A timestamp or reordered field near the top breaks the match from that point on. Keep stable instructions and tool schemas first so more of each request can reuse cached tokens.</p>

  <div class="controls">
    <label>Model <select data-testid="cache-model" bind:value={modelId}>{#each cacheRows as m}<option value={m.id}>{m.name}</option>{/each}</select></label>
    <label>Shared prefix tokens <input type="number" min="0" placeholder="0" data-testid="cache-prefix" bind:value={prefix} /></label>
    <label>Unique tokens per call <input type="number" min="0" placeholder="0" data-testid="cache-unique" bind:value={unique} /></label>
    <label>Requests <input type="number" min="1" placeholder="0" data-testid="cache-requests" bind:value={requests} /></label>
    <label>Cache hit rate (%) <input type="number" min="0" max="100" placeholder="0" data-testid="cache-hit-rate" bind:value={hitRate} /></label>
  </div>

  <p data-testid="cache-eligibility">{minimumCacheTokens(model) === 0 ? 'Google lists no caching minimum for this model; this estimate applies no minimum prefix length.' : result.eligible ? `Prefix meets the ${minimumCacheTokens(model).toLocaleString()}-token minimum${openAiAssumed ? ' (assumed; OpenAI says it varies by request settings for this model)' : ''}.` : `Prefix is below the ${minimumCacheTokens(model).toLocaleString()}-token minimum${openAiAssumed ? ' (assumed)' : ''}; no cache discount applies.`}</p>
  <div class="results">
    <div class="res"><div class="lbl">No caching</div><div class="amt" data-testid="cache-naive" data-usd={result.naiveUsd}>{formatUsd(result.naiveUsd)}</div></div>
    <div class="res res--win"><div class="lbl">With caching</div><div class="amt" data-testid="cache-cached" data-usd={result.cachedUsd}>{formatUsd(result.cachedUsd)}</div></div>
    <div class="res"><div class="lbl">Saved</div><div class="amt" data-testid="cache-saved">{savedPct}%</div></div>
  </div>

  <p class="note muted" data-testid="cache-note">This estimate covers eligible repeated prefixes. The first request writes the prefix. Each later miss, caused by an expired entry or a changed prefix, writes it again. Hits pay the selected model’s cached-read price. Unique input always pays the full input price.</p>
  <p>OpenAI GPT-5.6 and later, including the GPT-6 rows here, require 1,024 tokens and charge 1.25 times the input price for cache writes. Eligible prefixes remain for 30 minutes. Earlier OpenAI models have no separate write charge. GPT-5.5 typically keeps entries around 30 minutes, up to 24 hours. Other earlier models keep them around 5 to 10 minutes of inactivity in memory, or up to 24 hours with extended retention. Their minimum prefix varies with request settings, so this estimate assumes 1,024 tokens. GPT-4o, a legacy row, reads cached input at half price. Anthropic’s default cache lasts 5 minutes and refreshes on use; the optional one-hour cache costs twice the input price to write. This estimate uses the five-minute write price of 1.25 times input. Anthropic reads cost 0.1 times input, except Opus 5.5 and Sonnet 5.5 at 0.05 times and Fable 5.1 at 0.025 times. Fable 5.1, Opus 5.5, Sonnet 5.5 and Haiku 5.5 have a 512-token minimum. Explicit Gemini caches also bill hourly storage, listed for Gemini 3.8 Flash and 3.5 Flash-Lite. This input-only estimate excludes storage. Gemini 4 Argon supports implicit caching only; it and 3.8 Flash have a 4,096-token minimum.</p>
  <p class="sources">Sources: <a href="https://platform.openai.com/docs/guides/prompt-caching">OpenAI prompt caching</a>, <a href="https://platform.claude.com/docs/en/build-with-claude/prompt-caching">Anthropic prompt caching</a>, <a href="https://ai.google.dev/gemini-api/docs/caching">Gemini context caching</a>, <a href="https://ai.google.dev/gemini-api/docs/pricing">Gemini pricing</a>.</p>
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
  .results {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.6rem;
    margin: 1rem 0;
  }
  .res {
    text-align: center;
    padding: 0.7rem;
    border: 1px solid var(--line);
    border-radius: 5px;
    background: var(--parchment-light);
  }
  .res--win {
    border-color: var(--rust);
  }
  .lbl {
    font-size: 0.8rem;
    color: var(--ink-soft);
  }
  .amt {
    font-size: 1.5rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .note {
    font-size: 0.85rem;
    line-height: 1.55;
  }
  .muted {
    color: var(--ink-soft);
  }
</style>
