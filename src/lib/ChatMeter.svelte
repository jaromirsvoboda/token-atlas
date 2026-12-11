<script lang="ts">
  import { clampCount, formatUsd, MAX_COUNT } from './cost'
  import {
    billedInput,
    chatLength,
    compactTokens,
    LONG_CONTEXT_TOKENS,
    prompt,
    costNoCache,
    costWarmCache,
    turnCost,
    DEFAULT_CHAT,
    DEFAULT_TURNS,
    MAX_TURNS,
    MIN_TURNS,
    type ChatShape,
  } from './chatCost'
  import Announce from './Announce.svelte'
  import { pricesOn, todayIso } from './data/pricing'
  import { liveOverlay, priced } from './data/livePrices.svelte'

  // The current, non-legacy rows with a cache-read price: the ones a warm
  // cache can actually help.
  const rows = pricesOn(todayIso()).filter((m) => !m.legacy && m.cachedInputPerM != null)
  let modelId = $state(rows.find((m) => m.id === 'claude-opus-5-5')?.id ?? rows[0]?.id ?? '')
  let rawTurns = $state(DEFAULT_TURNS)
  let rawSystem = $state(DEFAULT_CHAT.S)
  let rawMessage = $state(DEFAULT_CHAT.U)
  let rawReply = $state(DEFAULT_CHAT.R)
  // Same rates as the §8 table: live once the refresh lands.
  const model = $derived(priced(rows.find((m) => m.id === modelId) ?? rows[0]))
  // Impossible entries are clamped; onchange writes the clamped value back so
  // the box and the result agree.
  const T = $derived(Math.min(MAX_TURNS, Math.max(MIN_TURNS, clampCount(rawTurns))))
  const S = $derived(clampCount(rawSystem))
  const U = $derived(clampCount(rawMessage))
  const R = $derived(clampCount(rawReply))
  const shape: ChatShape = $derived({ S, U, R })
  const chatLen = $derived(chatLength(shape, T))
  const billed = $derived(billedInput(shape, T))
  const naive = $derived(costNoCache(model, shape, T))
  const cached = $derived(costWarmCache(model, shape, T))
  const ratio = $derived(chatLen > 0 ? Math.round((billed / chatLen) * 10) / 10 : 0)
  const longPrompt = $derived(prompt(shape, T) > LONG_CONTEXT_TOKENS)
  const turnLine = $derived(
    `Turn ${T} alone costs ${formatUsd(turnCost(model, shape, T, true))} with a warm cache and ${formatUsd(turnCost(model, shape, T, false))} after the cache has expired; turn 1 cost ${formatUsd(turnCost(model, shape, 1, false))}.`,
  )
  const spoken = $derived(
    `Over ${T.toLocaleString('en-US')} turns the chat reaches ${chatLen.toLocaleString('en-US')} tokens and bills ${billed.toLocaleString('en-US')}: ${formatUsd(naive)} without caching, ${formatUsd(cached)} with a warm cache.`,
  )

  let width = $state(0)
  let figure = $state<HTMLElement>()
  // Guarded: where ResizeObserver is missing (jsdom) the width is read once.
  $effect(() => {
    const el = figure
    if (!el) return
    width = el.clientWidth
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => (width = el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  })
  const W = $derived(Math.max(300, Math.round(width)))
  const H = 200
  const topLabel = $derived(compactTokens(Math.max(chatLen, billed)))
  // Left padding follows the widest axis label (about 7 px a character).
  const PL = $derived(Math.max(34, topLabel.length * 7 + 10))
  const PAD = $derived({ l: PL, r: 14, t: 14, b: 44 })
  const chart = $derived.by(() => {
    const top = Math.max(chatLen, billed, 1e-12)
    const x = (t: number) => PAD.l + (t / T) * (W - PAD.l - PAD.r)
    const y = (tok: number) => PAD.t + (1 - tok / top) * (H - PAD.t - PAD.b)
    // The chat's length is straight in the turn: two points are the whole line.
    const lengthLine = `${x(0)},${y(S)} ${x(T)},${y(chatLen)}`
    // The billed input is a parabola: every turn when T ≤ 60, ~60 samples above.
    const n = Math.min(T, 60)
    let billedLine = `${x(0)},${y(0)}`
    for (let i = 1; i <= n; i++) {
      const t = Math.round((i * T) / n)
      billedLine += ` ${x(t)},${y(billedInput(shape, t))}`
    }
    return { top, x, y, lengthLine, billedLine }
  })
  const chartLabel = $derived(
    `Tokens by turn: the chat reaches ${chatLen.toLocaleString('en-US')} and input billed so far reaches ${billed.toLocaleString('en-US')} by turn ${T.toLocaleString('en-US')}.`,
  )
</script>

<div class="meter">
  <h3>The chat meter</h3>
  <p data-testid="chat-intro">A chat model remembers nothing between messages, so each message goes in with the whole conversation, as the ledger showed. The chat grows by one exchange per turn, but the input you pay for grows with the square of the turns: with the starting settings below, a 40-turn chat holds 41,000 tokens and you have paid for 832,000 input tokens. The cache from the figure above helps only while it is warm, five minutes by default on Anthropic and 30 on GPT-5.6 and later; the first message after a longer pause writes the whole conversation into the cache again, at 1.25 times the input rate.</p>

  <div class="controls">
    <label>Model <select data-testid="chat-model" bind:value={modelId}>{#each rows as m}<option value={m.id}>{m.name}</option>{/each}</select></label>
    <label>Turns <input type="number" min={MIN_TURNS} max={MAX_TURNS} placeholder="40" data-testid="chat-turns" bind:value={rawTurns} onchange={() => (rawTurns = T)} /></label>
    <label>System prompt tokens <input type="number" min="0" max={MAX_COUNT} placeholder="1000" data-testid="chat-system" bind:value={rawSystem} onchange={() => (rawSystem = S)} /></label>
    <label>Tokens per message <input type="number" min="0" max={MAX_COUNT} placeholder="300" data-testid="chat-message" bind:value={rawMessage} onchange={() => (rawMessage = U)} /></label>
    <label>Tokens per reply <input type="number" min="0" max={MAX_COUNT} placeholder="700" data-testid="chat-reply" bind:value={rawReply} onchange={() => (rawReply = R)} /></label>
  </div>

  <div class="results">
    <div class="res">
      <div class="lbl">Chat length</div>
      <div class="amt" data-testid="chat-length">{chatLen.toLocaleString('en-US')}</div>
    </div>
    <div class="res">
      <div class="lbl">Input billed</div>
      <div class="amt" data-testid="chat-billed">{billed.toLocaleString('en-US')}</div>
    </div>
    <div class="res">
      <div class="lbl">Cost, no cache</div>
      <div class="amt" data-testid="chat-cost-naive" data-usd={naive}>{formatUsd(naive)}</div>
    </div>
    <div class="res">
      <div class="lbl">Cost, warm cache</div>
      <div class="amt" data-testid="chat-cost-cached" data-usd={cached}>{formatUsd(cached)}</div>
    </div>
  </div>

  <figure class="curve" data-testid="chat-curve" bind:this={figure}>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={chartLabel}>
      <line class="axis" x1={PAD.l} y1={chart.y(0)} x2={W - PAD.r} y2={chart.y(0)} />
      <line class="axis" x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={chart.y(0)} />
      <text class="tick" x={PAD.l - 4} y={chart.y(0) + 4} text-anchor="end">0</text>
      <text class="tick" x={PAD.l - 4} y={PAD.t + 4} text-anchor="end">{topLabel}</text>
      <text class="tick" x={PAD.l} y={H - 26} text-anchor="middle">0</text>
      <text class="tick" x={W - PAD.r} y={H - 26} text-anchor="end">{T.toLocaleString('en-US')}</text>
      <text class="tick" x={(PAD.l + W - PAD.r) / 2} y={H - 8} text-anchor="middle">turns</text>
      <polyline class="length" points={chart.lengthLine} />
      <polyline class="billed" points={chart.billedLine} />
    </svg>
    <figcaption>
      <span class="k length-key">Dashed: tokens in the chat.</span>
      <span class="k billed-key">Solid: input tokens billed so far.</span>
      {#if ratio >= 1 && chatLen > 0}By turn {T} you have paid for {ratio}× the chat’s length.{/if}
    </figcaption>
  </figure>
  {#if longPrompt}
    <p class="longnote" data-testid="chat-long-note">Past 200,000 tokens per request, several models charge a higher long-context rate or refuse the request; the meter prices every turn at the base rate.</p>
  {/if}

  <p class="turnline" data-testid="chat-turn-line">{turnLine}</p>
  <Announce text={spoken} baseline={liveOverlay.prices} />
</div>

<style>
  .meter p {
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
  .controls select {
    font: inherit;
    padding: 0.2rem 0.4rem;
    color: inherit;
    background: var(--parchment-light);
    border: 1px solid var(--line);
  }
  /* One ruled row of four figures (a ledger line, not three stat cards). */
  .results {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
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
    line-height: 1.3;
  }
  .amt {
    font-size: 1.35rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }
  @media (max-width: 520px) {
    .results {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .res:nth-child(3) {
      border-left: none;
    }
    .res:nth-child(n + 3) {
      border-top: 1px solid var(--line);
    }
  }
  .longnote {
    font-size: 0.8rem;
    color: var(--ink-soft);
    line-height: 1.5;
    margin: 0.3rem 0 0;
  }
  .curve {
    margin: 1rem 0;
  }
  .curve svg {
    display: block;
    max-width: 100%;
  }
  .curve figcaption {
    font-size: 0.8rem;
    color: var(--ink-soft);
    line-height: 1.5;
  }
  .axis {
    stroke: var(--ink-soft);
    stroke-width: 1;
  }
  .tick {
    font-family: var(--serif);
    font-size: 12px;
    fill: var(--ink-soft);
  }
  .length {
    fill: none;
    stroke: var(--ink-soft);
    stroke-width: 1.6;
    stroke-dasharray: 5 3;
  }
  .billed {
    fill: none;
    stroke: var(--rust);
    stroke-width: 2;
  }
  .k {
    white-space: nowrap;
  }
  .turnline {
    font-size: 0.9rem;
    line-height: 1.55;
  }
</style>
