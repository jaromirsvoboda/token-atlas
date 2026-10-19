<script lang="ts">
  import { formatUsd } from './cost'
  import { PRICING_VERIFIED } from './data/pricing'

  // §8 companion: a reused prompt prefix is the biggest real-world cost lever.
  // Cache READ is model-specific: GPT-4o = 0.5× input (50% off); newer OpenAI
  // (GPT-5.4/5.5 era) and Anthropic = 0.1× input (90% off). OpenAI caching is
  // automatic (no write fee); Anthropic is explicit (write 1.25× at 5-min TTL).
  // Multipliers + example GPT-4o rate carry the PRICING_VERIFIED date.
  const RATE = 2.5 // USD per 1M input tokens (GPT-4o)

  let prefix = $state(1500) // reused system-prompt tokens
  let unique = $state(120) // per-request unique tokens
  let requests = $state(200)
  let provider = $state<'openai' | 'anthropic'>('openai')

  const writeMult = $derived(provider === 'anthropic' ? 1.25 : 1.0)
  // Cache-read discount is model-specific. GPT-4o (this simulator's named
  // example) cached input is $1.25/$2.50 = 0.5× (50% off); newer OpenAI models
  // like GPT-5 drop that to ~0.1× (90% off), the same range as Anthropic.
  const cacheRead = $derived(provider === 'anthropic' ? 0.1 : 0.5)

  const naiveTokens = $derived((Number(requests) || 0) * ((Number(prefix) || 0) + (Number(unique) || 0)))
  const cachedTokens = $derived(
    // first request writes/pays the prefix in full; subsequent calls read it at cacheRead.
    writeMult * (Number(prefix) || 0) +
      (Number(unique) || 0) +
      Math.max(0, (Number(requests) || 0) - 1) * (cacheRead * (Number(prefix) || 0) + (Number(unique) || 0)),
  )

  const usd = (tokens: number) => (tokens / 1e6) * RATE
  const naiveUsd = $derived(usd(naiveTokens))
  const cachedUsd = $derived(usd(cachedTokens))
  const savedPct = $derived(
    naiveUsd > 0 ? Math.round(((naiveUsd - cachedUsd) / naiveUsd) * 100) : 0,
  )
</script>

<div class="cache">
  <p>
    For prefix-heavy workloads, <strong>prompt caching</strong> can save more
    than switching to a cheaper model tier. Reading a cached prefix costs 10–50%
    of a fresh one depending on model (Anthropic and newer OpenAI models charge
    ~10%; GPT-4o, this simulator’s example rate, charges 50%). Savings collapse
    when the prefix isn’t reused, or when the cache TTL expires between calls
    (5 min on Anthropic; 5–10 min idle on OpenAI).
  </p>

  <div class="controls">
    <label>system-prompt tokens <input type="number" min="0" placeholder="0" data-testid="cache-prefix" bind:value={prefix} /></label>
    <label>unique tokens / call <input type="number" min="0" placeholder="0" bind:value={unique} /></label>
    <label class="wide">
      requests: <strong>{requests.toLocaleString()}</strong>
      <input type="range" min="1" max="2000" step="1" data-testid="cache-requests" bind:value={requests} />
    </label>
    <div class="prov">
      {#each [['openai', 'OpenAI (automatic)'], ['anthropic', 'Anthropic (explicit)']] as [id, label] (id)}
        <button type="button" class:active={provider === id} aria-pressed={provider === id} onclick={() => (provider = id as typeof provider)}>{label}</button>
      {/each}
    </div>
  </div>

  <div class="results">
    <div class="res">
      <div class="lbl">No caching</div>
      <div class="amt" data-testid="cache-naive">{formatUsd(naiveUsd)}</div>
    </div>
    <div class="res res--win">
      <div class="lbl">With caching</div>
      <div class="amt" data-testid="cache-cached">{formatUsd(cachedUsd)}</div>
    </div>
    <div class="res">
      <div class="lbl">Saved</div>
      <div class="amt" data-testid="cache-saved">{savedPct}%</div>
    </div>
  </div>

  <p class="note muted" data-testid="cache-note">
    OpenAI applies caching automatically; Anthropic charges a one-time write
    (1.25× at the 5-minute TTL). The provider toggle changes the caching
    mechanics only; the per-token rate stays at GPT-4o’s for comparability
    across the two columns. The cache key <em>is the token sequence</em>, so
    tokenization defines what can be cached, and changing tokenizer reshuffles
    every boundary. Example rate: GPT-4o input, $2.50/1M (verified
    {PRICING_VERIFIED}).
  </p>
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
  .controls .wide {
    flex-direction: column;
    align-items: flex-start;
  }
  .controls input[type='number'] {
    font: inherit;
    width: 5.5rem;
    padding: 0.2rem 0.4rem;
  }
  .prov {
    display: flex;
    gap: 0.3rem;
  }
  .prov button {
    font: inherit;
    font-size: 0.82rem;
    padding: 0.15rem 0.55rem;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .prov button.active {
    background: var(--ink);
    color: var(--parchment-light);
    border-color: var(--ink);
  }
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
