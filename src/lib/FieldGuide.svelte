<script lang="ts">
  // §10 closer: the essay's practical payoff, collected in one place. Every
  // rule restates a result demonstrated in an earlier section (the §-refs
  // are guarded by the editorial-invariants cross-reference test). The last
  // rule is also the last line of the essay.
  import { PRICE_SPREAD } from './data/pricing'

  // Rule 3's spread is the same figure the §8 lede computes from the price
  // table, so a price refresh cannot leave the two sections disagreeing.
  const priceSpread = PRICE_SPREAD

  const RULES: { rule: string; why: string; ref: string }[] = [
    {
      rule: 'Count tokens before you send.',
      why: 'GPT-4o and the GPT-5 family use o200k, an open lookup table, so you can count their tokens in CI with gpt-tokenizer or tiktoken. The GPT-6, Claude and Gemini models in §8 have no tokenizer you can run yourself, but OpenAI, Anthropic and Google each offer a token-count endpoint. The rule of thumb of roughly 4 characters per token breaks badly on non-English text and code.',
      ref: '§2, §8',
    },
    {
      rule: 'Price the whole request, output included.',
      why: 'Output tokens cost several times more than input on every model in §8, and reasoning models bill their thinking as output. System prompts, tool definitions and conversation history are billed again on every call.',
      ref: '§8',
    },
    {
      rule: 'Choose the model by cost per finished task.',
      why: `Per-token input prices in §8 span ${priceSpread}×, far more than token counts vary between tokenizers. A cheap model that needs more retries or longer answers can still cost more, so compare total cost at the quality you need.`,
      ref: '§4, §8',
    },
    {
      rule: 'Compact machine-to-machine JSON.',
      why: 'Indentation and newlines are billed like any other text, although runs of spaces often share a token, so the saving depends on the payload. In the §8 example, compact JSON uses 41% fewer tokens than the same data pretty-printed.',
      ref: '§8',
    },
    {
      rule: 'Keep your prompt prefix identical, and cache it.',
      why: 'The cache matches the exact token sequence, so one changed byte near the top of the prompt, such as a timestamp, breaks the match from that point on and everything after it is billed at full price. Past each model’s minimum cacheable length, cache reads cost 10% or less of fresh input on current OpenAI and Anthropic models, and 2.5% on Anthropic’s top tier.',
      ref: '§8',
    },
    {
      rule: 'Budget more tokens for non-English text.',
      why: 'For the passage in §7, o200k needs 1.2 to 2 times as many tokens as English for most languages, about 3.5 times for Khmer and 6 times for Amharic. A context window holds proportionally less text in those languages, and the same content costs proportionally more to send.',
      ref: '§7',
    },
    {
      rule: 'Treat numbers and code as their own dialects.',
      why: 'GPT-4, GPT-4o and Llama 3 cut digit runs into groups of up to three with no regard for place value, and whitespace changes counts in ways that are hard to predict. Measure your own payloads.',
      ref: '§4, §8',
    },
    {
      rule: 'Recount when you switch models.',
      why: 'A new model can bring a new tokenizer. Anthropic says the one it has used since Claude 4.7 produces about 30% more tokens for the same text than earlier Claude models, so a prompt that fit one model’s window or budget may not fit the next.',
      ref: '§8',
    },
  ]

  // Target and heading of each §-reference. The title gives the bare "§8"
  // link a name that makes sense out of context (a links list); the test
  // checks both against App.svelte's sections and headings.
  const SECTIONS: Record<string, { id: string; title: string }> = {
    '§2': { id: 'what-is-a-token', title: 'What is a token?' },
    '§4': { id: 'comparison', title: 'The same text, four mapmakers' },
    '§6': { id: 'anomalous', title: 'Terra incognita: glitch tokens' },
    '§7': { id: 'multilingual', title: 'The multilingual tax' },
    '§8': { id: 'cost', title: 'What it costs you' },
  }
</script>

<div class="guide" data-testid="field-guide-list">
  <ol>
    {#each RULES as r, i (i)}
      <li data-testid={`rule-${i}`}>
        <p class="rule">{r.rule}</p>
        <p class="why">{r.why} <span class="ref">{#each r.ref.split(', ') as ref, j (ref)}{#if j > 0},&thinsp;{/if}<a
            href={'#' + SECTIONS[ref].id}
            aria-label={`Section ${ref.slice(1)}: ${SECTIONS[ref].title}`}>{ref}</a
          >{/each}</span></p>
      </li>
    {/each}
  </ol>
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
  /* The explanation is the content: full ink, not faded (design P3-6). */
  .why {
    margin: 0;
    color: var(--ink);
    font-size: 0.92rem;
    line-height: 1.55;
  }
  .ref {
    font-family: var(--display, serif);
    font-size: 0.78rem;
    color: var(--rust);
    white-space: nowrap;
  }
  /* A finger-sized target around the short "§8" (design P3-13). */
  .ref a {
    color: inherit;
    display: inline-block;
    padding: 0.3rem 0.35rem;
    margin: -0.3rem -0.1rem;
  }
</style>
