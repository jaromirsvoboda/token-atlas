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
</script>

<div class="ledger">
  <h3>What a request contains</h3>
  <p>The table priced your message alone. In the illustrative request below, which you can edit, the message sits beside a system prompt, the definitions of any tools (functions the model may call) and the conversation so far. Every one of those parts is sent, and billed, again on every call.</p>
  <div class="controls">
    <label>Model <select data-testid="ledger-model" bind:value={modelId}>{#each rows as m}<option value={m.id}>{m.name}</option>{/each}</select></label>
    <label>Tool choice <select data-testid="ledger-tool-choice" bind:value={toolChoice}><option value="auto">auto / none</option><option value="any">any / tool</option></select></label>
    <label>Context window <select data-testid="ledger-window" bind:value={windowSize}><option value={128000}>128K</option><option value={200000}>200K</option><option value={1000000}>1M</option></select></label>
  </div>
  <!-- The bar repeats the table below, which is its key (a swatch per row). -->
  <div class="stack" aria-hidden="true">
    {#each parts as part, i}<div class="slice slice-{i}" title={`${part.label}: ${part.tokens.toLocaleString()} tokens`} style={`width: ${Math.max(0, part.tokens / Math.max(1, totalTokens) * 100)}%`}></div>{/each}
  </div>
  <div class="capacity" role="progressbar" aria-labelledby="ledger-capacity-label" aria-valuenow={Math.min(totalTokens, windowSize)} aria-valuemin={0} aria-valuemax={windowSize} aria-valuetext={`${totalTokens.toLocaleString('en-US')} of ${windowSize.toLocaleString('en-US')} tokens`}><div style={`width: ${Math.min(100, totalTokens / windowSize * 100)}%`}></div></div>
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
  <p class="totals"><strong data-testid="ledger-total-tokens">{totalTokens.toLocaleString()}</strong> / {windowSize.toLocaleString()} context tokens · <strong data-testid="ledger-total-usd" data-usd={totalUsd} data-input-tokens={inputTokens}>{formatUsd(totalUsd)}</strong> for one request</p>
  {#if totalTokens > windowSize}<p role="alert">This request exceeds the selected context window.</p>{/if}
  <p>Some of the tokens come from the provider. Role markers and special tokens add a few per message (the framing row approximates them), and each tool call and result in the conversation adds more. When a request includes tools, Anthropic also inserts its own tool-use system prompt: 286 tokens on Opus 5.5, Sonnet 5.5 and Haiku 5.5 with tool choice auto or none, and up to 589 on Sonnet 4.6 with any or tool. Models without a published figure show zero in that row, so their real total can be higher.</p>
  <p class="sources">Source: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview">Anthropic tool use</a> and <a href="https://platform.claude.com/docs/en/about-claude/pricing">Anthropic pricing</a>.</p>
  <h3>How to count exactly</h3>
  <p>Every API response reports the tokens a request used, and OpenAI lists cached reads in <code>usage.input_tokens_details.cached_tokens</code>. Before sending, you can count text for the GPT-5 family and GPT-4o on your own machine with tiktoken or gpt-tokenizer and o200k_base, and allow a few more tokens per message for framing. For GPT-6, whose tokenizer is unpublished, and for any request with tools or images, OpenAI’s <code>POST /v1/responses/input_tokens</code> returns the exact input count.</p>
  <p>Anthropic publishes no tokenizer for current Claude models. Its free, rate-limited <code>POST /v1/messages/count_tokens</code> accepts system prompts, tools, images and PDFs, and Anthropic calls the result an estimate. Count again when you move between Claude generations: Anthropic says Claude 4.7 and later produce approximately 30% more tokens for the same text than earlier Claude models. That figure compares Claude with Claude, not with o200k, so the Claude rows in the table do not apply it.</p>
  <p>Google’s Gemini API has a count_tokens call. The Python SDK can also count offline with open Gemma tokenizers, but only for some earlier Gemini models, none of those priced here.</p>
  <p class="sources">Sources: <a href="https://developers.openai.com/api/docs/guides/token-counting">OpenAI token counting</a>, <a href="https://developers.openai.com/api/reference/resources/responses">OpenAI response usage</a>, <a href="https://platform.claude.com/docs/en/build-with-claude/token-counting">Anthropic token counting</a>, <a href="https://aistudio.google.com/docs/tokens">Gemini token counting</a>, <a href="https://github.com/googleapis/python-genai/blob/main/google/genai/_local_tokenizer_loader.py">google-genai local tokenizer</a>.</p>
  <aside class="cartouche"><strong>Beyond text.</strong> Images, PDFs and audio are billed as tokens too; each provider sets the counts, often by resolution or page count. This page counts text only.</aside>
</div>

<style>
  /* Long API field names must wrap on phones instead of widening the page. */
  .ledger code {
    overflow-wrap: anywhere;
  }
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
