<script lang="ts">
  import StrawberryHook from './lib/StrawberryHook.svelte'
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
  </article>
</main>
