<script lang="ts">
  import { countTokens } from './tokenize'
  import { clampCount, formatUsd } from './cost'
  import { pricesOn, todayIso } from './data/pricing'
  import { priced } from './data/livePrices.svelte'
  import { readTextParam } from './urlState'
  import { whenSectionNear } from './inView'

  const DEFAULT = '¿Cómo cancelo mi suscripción? 購読を解約したい。Спасибо! 🙏'
  let message = $state(readTextParam('cost') ?? DEFAULT)
  let system = $state(800)
  let tools = $state(1200)
  let framing = $state(20)
  let history = $state(3000)
  let output = $state(1500)
  let windowSize = $state(128000)
  let toolChoice = $state<'auto' | 'any'>('auto')
  const rows = pricesOn(todayIso())
  let modelId = $state(rows[0]?.id ?? '')
  // null while the user message is being counted; `userFailed` if the
  // tokenizer never arrived. The row then shows … or ?, never 0.
  let userTokens = $state<number | null>(null)
  let userFailed = $state(false)
  let near = $state(false)
  $effect(() => whenSectionNear('cost', () => (near = true), 'cost'))
  $effect(() => {
    const onText = (event: Event) => { message = (event as CustomEvent<string>).detail }
    window.addEventListener('atlas-cost-text', onText)
    return () => window.removeEventListener('atlas-cost-text', onText)
  })
  // Same rates as the table above: live when the refresh loaded.
  const model = $derived(priced(rows.find(m => m.id === modelId) ?? rows[0]))
  // Count with the model's own tokenizer, as the table does (o200k stands in
  // where none is published).
  $effect(() => {
    if (!near) return
    const current = message
    const encoding = model.encoding
    let cancelled = false
    countTokens(current, encoding).then(
      n => { if (!cancelled) { userTokens = n; userFailed = false } },
      () => { if (!cancelled) { userTokens = null; userFailed = true } },
    )
    return () => { cancelled = true }
  })
  const TOOL_PROMPT: Record<string, [number, number | null]> = {
    // Anthropic pricing page, "Tool use system prompt tokens" (auto/none, any/tool);
    // null where the page lists no figure. Only rows that exist in the table.
    'claude-opus-5-5': [286, null],
    'claude-sonnet-5-5': [286, null],
    'claude-sonnet-4-6': [497, 589],
    'claude-haiku-5-5': [286, 406],
  }
  const toolPrompt = $derived(clampCount(tools) === 0 ? 0 :
    (TOOL_PROMPT[model?.id]?.[toolChoice === 'auto' ? 0 : 1] ?? 0))
  const parts = $derived([
    { label: 'System prompt', tokens: clampCount(system), editable: 'system' },
    { label: 'Tool definitions (names, descriptions, schemas)', tokens: clampCount(tools), editable: 'tools' },
    { label: 'Provider tool-use system prompt', tokens: toolPrompt, editable: '' },
    { label: 'Message framing (approximate)', tokens: clampCount(framing), editable: 'framing' },
    { label: 'Conversation history', tokens: clampCount(history), editable: 'history' },
    { label: `User message (${model.estimated ? 'o200k estimate' : model.tokenizerLabel})`, tokens: userTokens ?? 0, shown: userTokens === null ? (userFailed ? '?' : '…') : undefined, editable: '' },
    { label: 'Reserved output, including thinking', tokens: clampCount(output), editable: 'output' },
  ])
  const inputTokens = $derived(parts.slice(0, 6).reduce((sum, p) => sum + p.tokens, 0))
  const totalTokens = $derived(inputTokens + parts[6].tokens)
  const totalUsd = $derived((inputTokens * model.inputPerM + parts[6].tokens * model.outputPerM) / 1e6)
  // Until the user message is counted, the totals would leave it out and
  // read as a confident sum; they show its "…" or "?" instead (P3-4). The
  // over-window warning still uses `totalTokens`: if the counted rows alone
  // exceed the window, the message can only add to that.
  const totalPending = $derived(userTokens === null ? (userFailed ? '?' : '…') : null)
</script>

<div class="ledger">
  <h3>What a request contains</h3>
  <p>The table priced your message and its reply, nothing else. The ledger below takes one illustrative request, with figures you can edit, and sets the message beside a system prompt, the definitions of any tools (functions the model may call) and the conversation so far. All of those parts are sent, and billed, again on each call.</p>
  <div class="controls">
    <label>Model <select data-testid="ledger-model" bind:value={modelId}>{#each rows as m}<option value={m.id}>{m.name}</option>{/each}</select></label>
    <label>Tool choice <select data-testid="ledger-tool-choice" bind:value={toolChoice}><option value="auto">auto / none</option><option value="any">any / tool</option></select></label>
    <label>Context window <select data-testid="ledger-window" bind:value={windowSize}><option value={128000}>128K</option><option value={200000}>200K</option><option value={1000000}>1M</option></select></label>
  </div>
  <!-- The bar repeats the table below, which is its key (a swatch per row). -->
  <div class="stack" aria-hidden="true">
    {#each parts as part, i}<div class="slice slice-{i}" title={`${part.label}: ${part.tokens.toLocaleString()} token${part.tokens === 1 ? '' : 's'}`} style={`width: ${Math.max(0, part.tokens / Math.max(1, totalTokens) * 100)}%`}></div>{/each}
  </div>
  <div class="capacity" role="progressbar" aria-labelledby="ledger-capacity-label" aria-valuenow={totalPending ? undefined : Math.min(totalTokens, windowSize)} aria-valuemin={0} aria-valuemax={windowSize} aria-valuetext={`${totalPending ?? totalTokens.toLocaleString('en-US')} of ${windowSize.toLocaleString('en-US')} tokens`}><div style={`width: ${totalPending ? 0 : Math.min(100, totalTokens / windowSize * 100)}%`}></div></div>
  <p class="capacity-label" id="ledger-capacity-label">Share of the context window</p>
  <table><caption class="sr-only">Tokens in each part of the request</caption><thead><tr><th scope="col">Request part</th><th scope="col">Tokens</th></tr></thead><tbody>
    {#each parts as part, i}
      <tr><th scope="row"><span class="swatch slice-{i}" aria-hidden="true"></span>{part.label}</th><td>
        {#if part.editable === 'system'}<input aria-label="System prompt tokens" data-testid="ledger-system" type="number" min="0" bind:value={system} />
        {:else if part.editable === 'tools'}<input aria-label="Tool definition tokens" data-testid="ledger-tools" type="number" min="0" bind:value={tools} />
        {:else if part.editable === 'framing'}<input aria-label="Message framing tokens" data-testid="ledger-framing" type="number" min="0" bind:value={framing} />
        {:else if part.editable === 'history'}<input aria-label="History tokens" data-testid="ledger-history" type="number" min="0" bind:value={history} />
        {:else if part.editable === 'output'}<input aria-label="Reserved output tokens" data-testid="ledger-output" type="number" min="0" bind:value={output} />
        {:else}<span data-testid={part.label.startsWith('User') ? 'ledger-user-tokens' : undefined}>{part.shown ?? part.tokens.toLocaleString()}</span>{/if}
      </td></tr>
    {/each}
  </tbody></table>
  <p class="totals"><strong data-testid="ledger-total-tokens">{totalPending ?? totalTokens.toLocaleString()}</strong> / {windowSize.toLocaleString()} context tokens · <strong data-testid="ledger-total-usd" data-usd={totalUsd} data-input-tokens={inputTokens}>{totalPending ?? formatUsd(totalUsd)}</strong> for one request</p>
  {#if totalTokens > windowSize}<p role="alert">This request exceeds the selected context window.</p>{/if}
  <p>Some of the tokens come from the provider. Role markers and special tokens add a few per message (the framing row approximates them), and each tool call and result in the conversation adds more. When a request includes tools, Anthropic also inserts its own tool-use system prompt. With tool choice auto or none it is 286 tokens on Opus 5.5, Sonnet 5.5 and Haiku 5.5 and 497 on Sonnet 4.6; with any or tool, 406 on Haiku 5.5 and 589 on Sonnet 4.6. Anthropic publishes no figure for Fable 5.2, or for Opus and Sonnet 5.5 with any or tool. There we enter zero in that row, and the real total can be higher.</p>
  <p class="sources">Source: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview">Anthropic tool use</a> and <a href="https://platform.claude.com/docs/en/about-claude/pricing">Anthropic pricing</a>.</p>
  <aside class="cartouche"><strong>Beyond text.</strong> Images, PDFs and audio are billed as tokens too; each provider sets the counts, often by resolution or page count. This page counts text only.</aside>
</div>

<style>
  .ledger { margin: 2rem 0; }
  .ledger p { line-height: 1.55; }
  .controls { display: flex; flex-wrap: wrap; gap: 1rem; margin: 1rem 0; }
  .controls label { display: grid; gap: .25rem; }
  .stack { display: flex; height: 1.25rem; border: 1px solid var(--line); overflow: hidden; background: var(--parchment-light); }
  .capacity { height: .35rem; background: var(--parchment-light); border: 1px solid var(--line); margin-top: .4rem; }
  .capacity div { height: 100%; background: var(--ink); }
  .capacity-label { margin: .2rem 0 0; font-size: .8rem; color: var(--ink-soft); }
  /* Seven parts, seven fills from the palette: solid and hatched alternate,
     so neighbours differ by pattern as well as by colour. */
  .slice { min-width: 1px; border-right: 1px solid var(--parchment-light); }
  .slice-0 { background: var(--ink); }
  .slice-1 { background: repeating-linear-gradient(45deg, var(--ink-soft) 0 2px, var(--parchment-light) 2px 4px); }
  .slice-2 { background: var(--line); }
  .slice-3 { background: repeating-linear-gradient(-45deg, var(--ink) 0 1px, var(--parchment-light) 1px 4px); }
  .slice-4 { background: var(--ink-soft); }
  .slice-5 { background: var(--rust); }
  .slice-6 { background: repeating-linear-gradient(45deg, var(--rust) 0 2px, var(--parchment-light) 2px 4px); }
  .swatch { display: inline-block; width: .8rem; height: .8rem; margin-right: .45rem; vertical-align: -0.05rem; border: 1px solid var(--line); }
  table { width: 100%; border-collapse: collapse; margin-top: .75rem; }
  th, td { padding: .3rem; border-bottom: 1px solid var(--line); text-align: left; }
  td { text-align: right; font-variant-numeric: tabular-nums; }
  input { width: 6rem; font: inherit; color: inherit; background: var(--parchment-light); border: 1px solid var(--line); padding: .25rem; }
  select { font: inherit; color: inherit; background: var(--parchment-light); border: 1px solid var(--line); padding: .25rem; }
  .totals { font-size: 1.1rem; }
  .sources { font-size: .8rem; color: var(--ink-soft); }
  aside { margin-top: 1rem; }
</style>
