<script lang="ts">
  import { countTokens } from './tokenize'
  import { formatUsd } from './cost'
  import { MODEL_PRICES } from './data/pricing'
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
  let modelId = $state(MODEL_PRICES[0]?.id ?? '')
  let userTokens = $state(0)
  let near = $state(false)
  $effect(() => whenSectionNear('cost', () => (near = true), 'cost'))
  $effect(() => {
    const onText = (event: Event) => { message = (event as CustomEvent<string>).detail }
    window.addEventListener('atlas-cost-text', onText)
    return () => window.removeEventListener('atlas-cost-text', onText)
  })
  $effect(() => {
    if (!near) return
    const current = message
    let cancelled = false
    countTokens(current, 'o200k').then(n => { if (!cancelled) userTokens = n })
    return () => { cancelled = true }
  })
  const model = $derived(MODEL_PRICES.find(m => m.id === modelId) ?? MODEL_PRICES[0])
  const TOOL_PROMPT: Record<string, [number, number | null]> = {
    // Anthropic pricing page, "Tool use system prompt tokens" (auto/none, any/tool);
    // null where the page lists no figure. Only rows that exist in MODEL_PRICES.
    'claude-opus-5-5': [286, null],
    'claude-sonnet-5-5': [286, null],
    'claude-sonnet-4-6': [497, 589],
    'claude-haiku-5-5': [286, 406],
  }
  const toolPrompt = $derived(Number(tools) <= 0 ? 0 :
    (TOOL_PROMPT[model?.id]?.[toolChoice === 'auto' ? 0 : 1] ?? 0))
  const parts = $derived([
    { label: 'System prompt', tokens: Math.max(0, Number(system) || 0), editable: 'system' },
    { label: 'Tool definitions (names, descriptions, schemas)', tokens: Math.max(0, Number(tools) || 0), editable: 'tools' },
    { label: 'Provider tool-use system prompt', tokens: toolPrompt, editable: '' },
    { label: 'Message framing (approximate)', tokens: Math.max(0, Number(framing) || 0), editable: 'framing' },
    { label: 'Conversation history', tokens: Math.max(0, Number(history) || 0), editable: 'history' },
    { label: 'User message (o200k)', tokens: userTokens, editable: '' },
    { label: 'Reserved output, including thinking', tokens: Math.max(0, Number(output) || 0), editable: 'output' },
  ])
  const inputTokens = $derived(parts.slice(0, 6).reduce((sum, p) => sum + p.tokens, 0))
  const totalTokens = $derived(inputTokens + parts[6].tokens)
  const totalUsd = $derived((inputTokens * model.inputPerM + parts[6].tokens * model.outputPerM) / 1e6)
</script>

<div class="ledger">
  <h3>What a request really contains</h3>
  <p>The calculator’s message is one slice of the request. Edit these illustrative counts to see how tool schemas, history and reserved output fill the context window and change the price.</p>
  <div class="controls">
    <label>Model <select data-testid="ledger-model" bind:value={modelId}>{#each MODEL_PRICES as m}<option value={m.id}>{m.name}</option>{/each}</select></label>
    <label>Tool choice <select data-testid="ledger-tool-choice" bind:value={toolChoice}><option value="auto">auto / none</option><option value="any">any / tool</option></select></label>
    <label>Context window <select data-testid="ledger-window" bind:value={windowSize}><option value={128000}>128K</option><option value={200000}>200K</option><option value={1000000}>1M</option></select></label>
  </div>
  <div class="stack" role="img" aria-label="Request token budget by component">
    {#each parts as part, i}<div class="slice slice-{i}" title={`${part.label}: ${part.tokens.toLocaleString()} tokens`} style={`width: ${Math.max(0, part.tokens / Math.max(1, totalTokens) * 100)}%`}></div>{/each}
  </div>
  <div class="capacity" role="progressbar" aria-label="Context window used" aria-valuenow={Math.min(totalTokens, windowSize)} aria-valuemax={windowSize}><div style={`width: ${Math.min(100, totalTokens / windowSize * 100)}%`}></div></div>
  <table><thead><tr><th scope="col">Request part</th><th scope="col">Tokens</th></tr></thead><tbody>
    {#each parts as part}
      <tr><th scope="row">{part.label}</th><td>
        {#if part.editable === 'system'}<input aria-label="System prompt tokens" data-testid="ledger-system" type="number" min="0" bind:value={system} />
        {:else if part.editable === 'tools'}<input aria-label="Tool definition tokens" data-testid="ledger-tools" type="number" min="0" bind:value={tools} />
        {:else if part.editable === 'framing'}<input aria-label="Message framing tokens" data-testid="ledger-framing" type="number" min="0" bind:value={framing} />
        {:else if part.editable === 'history'}<input aria-label="History tokens" data-testid="ledger-history" type="number" min="0" bind:value={history} />
        {:else if part.editable === 'output'}<input aria-label="Reserved output tokens" data-testid="ledger-output" type="number" min="0" bind:value={output} />
        {:else}<span data-testid={part.label.startsWith('User') ? 'ledger-user-tokens' : undefined}>{part.tokens.toLocaleString()}</span>{/if}
      </td></tr>
    {/each}
  </tbody></table>
  <p class="totals"><strong data-testid="ledger-total-tokens">{totalTokens.toLocaleString()}</strong> / {windowSize.toLocaleString()} context tokens · <strong data-testid="ledger-total-usd">{formatUsd(totalUsd)}</strong> for one request</p>
  {#if totalTokens > windowSize}<p role="alert">This request exceeds the selected context window.</p>{/if}
  <p>When you pass tools, Anthropic adds its own tool-use system prompt. It adds 286 tokens on Opus 5.5, Sonnet 5.5 and Haiku 5.5 with tool choice auto or none, and up to 589 on Sonnet 4.6 with any or tool. Models without a published figure show zero here, so the real total can be higher. Tool definitions and the calls and results in the conversation add tokens too. Message framing (role markers and special tokens) adds a few tokens per message, so the framing count here is approximate.</p>
  <p class="sources">Source: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview">Anthropic tool use</a> and <a href="https://platform.claude.com/docs/en/about-claude/pricing">Anthropic pricing</a>.</p>
  <h4>How to count exactly</h4>
  <p>For the GPT-5 family and GPT-4o, count text locally with tiktoken or gpt-tokenizer and o200k_base. Allow a few more tokens per message for request framing. Anthropic’s free, rate-limited <code>POST /v1/messages/count_tokens</code> accepts system prompts, tools, images and PDFs. Anthropic calls its result an estimate. Claude 4.7 and later use a newer tokenizer that produces approximately 30% more tokens for the same text than earlier models, so recount when switching. Google offers the Gemini API count_tokens call. Its Python SDK also has an experimental local tokenizer built on open Gemma tokenizers. It covers some earlier Gemini models and none of the Gemini rows priced here. API responses report actual usage. OpenAI includes cached reads in <code>usage.input_tokens_details.cached_tokens</code>.</p>
  <p class="sources">Sources: <a href="https://platform.claude.com/docs/en/build-with-claude/token-counting">Anthropic token counting</a>, <a href="https://ai.google.dev/gemini-api/docs/tokens">Gemini token counting</a>, <a href="https://github.com/googleapis/python-genai/blob/main/google/genai/_local_tokenizer_loader.py">google-genai local tokenizer</a>, <a href="https://developers.openai.com/api/reference/resources/responses">OpenAI response usage</a>.</p>
  <aside><strong>Beyond text.</strong> Images, PDFs and audio are billed as tokens too. Each provider sets the counts, often by resolution or page count. This page counts text only.</aside>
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
  .capacity div { height: 100%; background: var(--rust); }
  .slice { min-width: 1px; border-right: 1px solid var(--parchment-light); background: var(--rust); }
  .slice-1, .slice-4 { background: var(--ink-soft); }
  .slice-2, .slice-5 { background: var(--ink); }
  .slice-3, .slice-6 { background: #b69b66; }
  table { width: 100%; border-collapse: collapse; margin-top: .75rem; }
  th, td { padding: .3rem; border-bottom: 1px solid var(--line); text-align: left; }
  td { text-align: right; font-variant-numeric: tabular-nums; }
  input { width: 6rem; font: inherit; color: inherit; background: var(--parchment-light); border: 1px solid var(--line); padding: .25rem; }
  select { font: inherit; color: inherit; background: var(--parchment-light); border: 1px solid var(--line); padding: .25rem; }
  .totals { font-size: 1.1rem; }
  .sources { font-size: .8rem; color: var(--ink-soft); }
  aside { border-left: 3px solid var(--rust); padding: .6rem .9rem; background: var(--parchment-light); }
</style>
