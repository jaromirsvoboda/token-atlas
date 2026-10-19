<script lang="ts">
  // §10 closer: the essay's practical payoff, collected in one place. Every
  // rule restates a result demonstrated in an earlier section (the §-refs
  // are guarded by the editorial-invariants cross-reference test).
  const RULES: { rule: string; why: string; ref: string }[] = [
    {
      rule: 'Count tokens before you send, not after the invoice.',
      why: 'Tokenizers are open lookup tables that run locally in microseconds: count in CI with gpt-tokenizer or tiktoken instead of estimating by the ~4-characters-per-token folklore, which non-English text and code break badly.',
      ref: '§2, §8',
    },
    {
      rule: 'Pick the model first; the per-token price dwarfs the count.',
      why: 'Across current models the same text varies maybe 2× in token count but over 100× in price per token. Optimizing tokens on the wrong tier saves pennies.',
      ref: '§8',
    },
    {
      rule: 'Minify machine-to-machine payloads.',
      why: 'Minified JSON can be roughly 40% cheaper than the pretty-printed version of the same data. Indentation, newlines and trailing prose in prompts are all billed.',
      ref: '§8',
    },
    {
      rule: 'Keep your prompt prefix byte-identical, and cache it.',
      why: 'Cache reads cost ~10% of fresh input on current OpenAI and Anthropic models. The cache key is the token sequence, so one reordered field or timestamp near the top of the prompt re-tokenizes every boundary and pays full price.',
      ref: '§8',
    },
    {
      rule: 'Budget more tokens for non-English text.',
      why: 'The same sentence can cost several times the tokens outside English (often 2 to 3 times, far more for some scripts), which also means proportionally less fits in the context window. The skew shrank with newer vocabularies but did not close.',
      ref: '§6',
    },
    {
      rule: 'Treat numbers and code as their own dialects.',
      why: 'Modern tokenizers chunk digits in groups of up to three with no regard for place value, and whitespace conventions change counts: a tab indent is cheaper than the equivalent spaces.',
      ref: '§4, §8',
    },
    {
      rule: 'Trust only the provider’s own count for Claude and Gemini.',
      why: 'Neither ships a public client-side tokenizer, so any local count is a proxy. Anthropic’s own docs say the Opus 4.7+ tokenizer can run up to 35% more tokens than an o200k-based estimate.',
      ref: '§8',
    },
  ]

  const SECTION_IDS: Record<string, string> = {
    '§2': 'what-is-a-token',
    '§4': 'comparison',
    '§6': 'multilingual',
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
