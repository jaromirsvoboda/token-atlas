<script lang="ts">
  import StrawberryHook from './lib/StrawberryHook.svelte'
  import TokenizerComparison from './lib/TokenizerComparison.svelte'
  import MultilingualTax from './lib/MultilingualTax.svelte'
  import CostCalculator from './lib/CostCalculator.svelte'
</script>

<main class="atlas">
  <header class="masthead">
    <h1>Token Atlas</h1>
    <p class="subtitle">An interactive map of how language models read text.</p>
  </header>

  <article>
    <section id="strawberry" data-testid="section-strawberry">
      <h2>1 · The Strawberry</h2>
      <p class="lede">
        Why can't a frontier model count the R's in “strawberry”? Because it
        never sees the letters — it sees tokens.
      </p>
      <StrawberryHook />
    </section>

    <section id="comparison" data-testid="section-comparison">
      <h2>4 · The Same Text, Four Mapmakers</h2>
      <p class="lede">
        GPT-2, GPT-4, GPT-4o and LLaMA-3 carve the same string into different
        pieces. Watch the token counts diverge — especially on numbers and
        non-English text.
      </p>
      <TokenizerComparison />
    </section>

    <section id="multilingual" data-testid="section-multilingual">
      <h2>5 · The Multilingual Tax</h2>
      <p class="lede">
        The same sentence costs far more tokens in some languages than others —
        a hidden surcharge on non-English text, in both money and context.
      </p>
      <MultilingualTax />
    </section>

    <section id="cost" data-testid="section-cost">
      <h2>7 · What It Costs You</h2>
      <p class="lede">
        Tokens are the unit of the bill. The same text, priced across models —
        and the gap between them is enormous.
      </p>
      <CostCalculator />
    </section>
  </article>
</main>
