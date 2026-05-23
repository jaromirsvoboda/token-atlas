<script lang="ts">
  import TokenizedText from './TokenizedText.svelte'
  import {
    GLITCH_TOKENS,
    GLITCH_SOURCE,
    GLITCH_SOURCE_URL,
    type GlitchToken,
  } from './data/glitchTokens'

  let selected = $state<GlitchToken>(GLITCH_TOKENS[0])
</script>

<div class="museum">
  <p data-testid="glitch-mechanism" class="mechanism">
    At the edges of the map: tokens the model can’t read. A string can appear
    often enough in the <em>tokenizer’s</em> training corpus to earn its own
    token, yet be nearly absent from the <em>model’s</em> training data. Its
    embedding then gets almost no gradient and stays near its random start.
    That’s the best-supported mechanism for the observed refusals,
    substitutions, and hallucinations. In
    <strong>GPT-2</strong> these undertrained tokens famously cluster near the
    centroid of the whole embedding cloud. (Scoped to GPT-2: the centroid
    result reverses for GPT-2 XL.)
  </p>

  <div class="grid">
    {#each GLITCH_TOKENS as g (g.gpt2Id)}
      <button
        type="button"
        class="specimen"
        class:selected={selected.gpt2Id === g.gpt2Id}
        data-testid={`specimen-${g.gpt2Id}`}
        onclick={() => (selected = g)}
      >
        <span class="specimen-name">{g.display}</span>
        <span class="specimen-id">GPT-2 · {g.gpt2Id}</span>
      </button>
    {/each}
  </div>

  <div class="detail" data-testid="specimen-detail">
    <h3>{selected.display} <span class="muted">· GPT-2 token {selected.gpt2Id}</span></h3>
    <p class="origin"><strong>Where it came from.</strong> {selected.origin}</p>
    <p class="failure"><strong>What it does.</strong> {selected.failure}</p>

    <div class="modern">
      <p class="modern-head">
        How a modern tokenizer (cl100k) reads the same string:
        {#if selected.survivesCl100k}
          <span class="survivor"
            >still one token, id {selected.survivesCl100k}. The lone survivor.</span
          >
        {:else}
          <span class="shattered">it shatters into ordinary subwords. The glitch is gone.</span>
        {/if}
      </p>
      <div data-testid="modern-split"><TokenizedText text={selected.string} encoding="cl100k" /></div>
    </div>

    <p class="src muted">
      Documented in <a href={selected.source} target="_blank" rel="noreferrer">the original research</a>.
    </p>
  </div>

  <p class="footnote muted">
    These are a <strong>GPT-2 (r50k) phenomenon</strong>: every id above is a
    single token only in that vocabulary. Modern tokenizers have their own,
    different pathologies. GPT-4o’s o200k vocabulary, for instance, contains
    “unreachable” tokens (e.g. id 3914 <code>\n//</code>) that exist but that
    the encoder’s regex can never actually produce. Gallery after
    <a href={GLITCH_SOURCE_URL} target="_blank" rel="noreferrer">{GLITCH_SOURCE}</a>.
  </p>
</div>

<style>
  /* Specimen-catalog feel — "sea monsters at the edge of the map." */
  .mechanism {
    line-height: 1.6;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));
    gap: 0.5rem;
    margin: 1.2rem 0;
  }
  .specimen {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    text-align: left;
    padding: 0.5rem 0.6rem;
    border: 1px solid var(--line);
    border-radius: 5px;
    background: var(--parchment-light);
    color: inherit;
    cursor: pointer;
  }
  .specimen.selected {
    border-color: var(--rust);
    box-shadow: 0 0 0 1px var(--rust);
  }
  .specimen-name {
    font-family: var(--mono, monospace);
    font-size: 0.82rem;
    word-break: break-all;
  }
  .specimen-id {
    font-size: 0.72rem;
    color: var(--ink-soft);
  }
  .detail {
    border: 1px solid var(--line);
    border-left: 3px solid var(--rust);
    border-radius: 5px;
    padding: 0.8rem 1rem;
  }
  .detail h3 {
    font-family: var(--display, serif);
    margin: 0 0 0.6rem;
  }
  .detail p {
    line-height: 1.55;
    margin: 0.5rem 0;
  }
  .modern {
    margin-top: 0.9rem;
    padding-top: 0.6rem;
    border-top: 1px dashed var(--line);
  }
  .modern-head {
    font-size: 0.9rem;
  }
  .survivor {
    color: var(--rust);
    font-weight: 600;
  }
  .footnote {
    font-size: 0.82rem;
    line-height: 1.5;
    margin-top: 1.2rem;
  }
  .muted {
    color: var(--ink-soft);
  }
  a {
    color: var(--rust);
  }
</style>
