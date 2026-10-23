<script lang="ts">
  // §10 closer: the essay's practical payoff, collected in one place. Every
  // rule restates a result demonstrated in an earlier section (the §-refs
  // are guarded by the editorial-invariants cross-reference test).
  const RULES: { rule: string; why: string; ref: string }[] = [
    {
      rule: 'Count tokens before you send, not after the invoice.',
      why: 'For GPT-4o and the GPT-5 family, the tokenizer is an open lookup table that runs locally, so count in CI with gpt-tokenizer or tiktoken. For Claude, use Anthropic’s free count_tokens endpoint; for Gemini, Google’s count_tokens call (the SDK’s offline Gemma counter covers only earlier Gemini models). The rule of thumb, roughly 4 characters per token, breaks badly on non-English text and code.',
      ref: '§2, §8',
    },
    {
      rule: 'Price the whole request, output included.',
      why: 'Output tokens cost several times more than input on every model in §8, and reasoning models bill their thinking as output. System prompts, tool definitions and conversation history are billed again on every call.',
      ref: '§8',
    },
    {
      rule: 'Choose the model by cost per finished task.',
      why: 'Per-token prices span 100× across the models in §8, far more than token counts vary between tokenizers. A cheap model that needs more retries or longer answers can still cost more, so compare total cost at the quality you need.',
      ref: '§4, §8',
    },
    {
      rule: 'Compact machine-to-machine JSON.',
      why: 'The compact JSON example in §8 uses 41% fewer tokens than the pretty-printed version of the same data. Indentation and newlines are billed like any other text, though runs of spaces often share a token, so the saving depends on the payload.',
      ref: '§8',
    },
    {
      rule: 'Keep your prompt prefix identical, and cache it.',
      why: 'Cache reads cost 10% or less of fresh input on current OpenAI and Anthropic models, and as little as 2.5% on Anthropic’s top tier. The cache matches the exact token sequence. One changed byte near the top of the prompt, such as a timestamp, breaks the match from that point on, and the rest is billed at full price. Check each model’s minimum cacheable length and expiration.',
      ref: '§8',
    },
    {
      rule: 'Budget more tokens for non-English text.',
      why: 'With current tokenizers, the same passage often uses 1.2 to 2 times as many tokens outside English, and 3 to 6 times for a few languages such as Vietnamese, Khmer and Amharic. Proportionally less text fits in the context window. Newer vocabularies narrowed the skew but did not close it.',
      ref: '§7',
    },
    {
      rule: 'Treat numbers and code as their own dialects.',
      why: 'GPT-4, GPT-4o and Llama 3 cut digit runs into groups of up to three with no regard for place value, and whitespace changes counts in ways that are hard to predict. Measure your own payloads rather than trusting a rule of thumb.',
      ref: '§4, §8',
    },
    {
      rule: 'Recount when you switch models.',
      why: 'Anthropic publishes no tokenizer for current Claude models, and its docs say the tokenizer used since Claude 4.7 produces about 30% more tokens for the same text than earlier Claude models. A prompt that fit one model’s window or budget may not fit the next.',
      ref: '§8',
    },
  ]

  const SECTION_IDS: Record<string, string> = {
    '§2': 'what-is-a-token',
    '§4': 'comparison',
    '§6': 'anomalous',
    '§7': 'multilingual',
    '§8': 'cost',
  }
</script>

<div class="guide" data-testid="field-guide-list">
  <ol>
    {#each RULES as r, i (i)}
      <li data-testid={`rule-${i}`}>
        <p class="rule">{r.rule}</p>
        <p class="why">{r.why} <span class="ref">{#each r.ref.split(', ') as ref, j (ref)}{#if j > 0}, {/if}<a href={'#' + SECTION_IDS[ref]}>{ref}</a>{/each}</span></p>
      </li>
    {/each}
  </ol>
  <p class="closing">
    The map is not the territory, but the bill is computed on the map. Read
    the map.
  </p>
</div>

<style>
  ol {
    margin: 0;
    padding-left: 1.4rem;
  }
  li {
    margin-bottom: 1rem;
  }
  li::marker {
    font-family: var(--display, serif);
    color: var(--rust);
  }
  .rule {
    margin: 0 0 0.2rem;
    font-weight: 700;
  }
  .why {
    margin: 0;
    color: var(--ink-soft);
    font-size: 0.92rem;
    line-height: 1.55;
  }
  .ref {
    font-family: var(--display, serif);
    font-size: 0.78rem;
    color: var(--rust);
    white-space: nowrap;
  }
  .ref a {
    color: inherit;
  }
  .closing {
    margin-top: 1.6rem;
    padding-top: 0.9rem;
    border-top: 1px double var(--line);
    font-style: italic;
    text-align: center;
    color: var(--ink-soft);
  }
</style>
