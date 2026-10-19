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
  <p class="plate-head" aria-hidden="true">Plate VII · Specimen catalog</p>
  <p data-testid="glitch-mechanism" class="mechanism">
    At the edges of the map: tokens the model can’t read. A string can appear
    often enough in the <em>tokenizer’s</em> training corpus to earn its own
    token, yet be nearly absent from the <em>model’s</em> training data. Its
    embedding then gets almost no gradient and stays near its random start.
    That’s the best-supported mechanism for the observed refusals,
    substitutions, and hallucinations. In <strong>GPT-2</strong>, Rumbelow
    &amp; Watkins reported these undertrained tokens crowding the centroid of
    the whole embedding cloud (a result that reverses for GPT-2 XL). We
    measured it ourselves; the chart below shows the tidy legend is only
    partly true.
  </p>

  <div class="grid" aria-label="Specimens">
    {#each GLITCH_TOKENS as g, i (g.gpt2Id)}
      <button
        type="button"
        class="specimen"
        class:selected={selected.gpt2Id === g.gpt2Id}
        aria-pressed={selected.gpt2Id === g.gpt2Id}
        data-testid={`specimen-${g.gpt2Id}`}
        onclick={() => (selected = g)}
      >
        <span class="specimen-tag" aria-hidden="true">№ {String(i + 1).padStart(2, '0')}</span>
        <img
          class="specimen-monster"
          src={g.monsterSrc}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
        />
        <span class="specimen-name">{g.display}</span>
        <span class="specimen-id">GPT-2 · {g.gpt2Id}</span>
        <span class="specimen-monster-caption">{g.monsterCaption}</span>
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
  /* Specimen-catalog feel — "sea monsters at the edge of the map." Plate
   * header + cabinet of dashed-rust drawers, with each "specimen" pinned by
   * its serial number, in the field-naturalist's-handbook spirit. */
  .plate-head {
    font-family: var(--display, serif);
    font-size: 0.72rem;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--ink-soft);
    text-align: center;
    margin: 0 0 0.6rem;
  }
  .mechanism {
    line-height: 1.6;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
    gap: 0.5rem;
    margin: 1.2rem 0;
  }
  .specimen {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    text-align: left;
    padding: 0.55rem 0.7rem 0.6rem;
    border: 1px dashed var(--line);
    border-radius: 2px;
    background: var(--parchment-light);
    color: inherit;
    cursor: pointer;
    transition:
      border-color 90ms ease-out,
      box-shadow 90ms ease-out;
  }
  /* The paired Carta Marina sea-creature, framed inside the specimen drawer
   * like a museum-catalog plate. Mix-blend-mode multiply tones the scan's
   * white paper into the parchment field; the dark-mode rule in app.css
   * invert+sepias for the lantern-light theme. */
  .specimen-monster {
    display: block;
    width: 100%;
    height: 60px;
    object-fit: contain;
    margin: 0.15rem 0 0.4rem;
    mix-blend-mode: multiply;
    /* Override inheriting the dashed border from .specimen — image has no
     * meaningful crop to frame. */
  }
  @media (prefers-color-scheme: dark) {
    .specimen-monster {
      filter: invert(0.92) sepia(0.3) hue-rotate(-10deg);
      mix-blend-mode: screen;
    }
  }
  .specimen-monster-caption {
    font-family: var(--hand, serif);
    font-style: italic;
    font-size: 0.7rem;
    color: var(--ink-soft);
    margin-top: 0.1rem;
  }
  .specimen:hover {
    border-color: var(--rust-soft);
  }
  .specimen.selected {
    border-style: solid;
    border-color: var(--rust);
    background: var(--parchment);
    box-shadow:
      inset 0 0 0 1px var(--parchment-light),
      inset 0 0 0 2px var(--rust);
  }
  /* The serial-number tag pinned in the top-right of each drawer, the way
   * a museum catalog labels its specimens. */
  .specimen-tag {
    position: absolute;
    top: 0.25rem;
    right: 0.4rem;
    font-family: var(--hand, serif);
    font-style: italic;
    font-size: 0.7rem;
    color: var(--ink-soft);
    letter-spacing: 0.05em;
  }
  .specimen-name {
    font-family: var(--mono, monospace);
    font-size: 0.82rem;
    word-break: break-all;
    margin-right: 2.4rem; /* clear the serial tag */
  }
  .specimen-id {
    font-size: 0.72rem;
    color: var(--ink-soft);
    font-variant-numeric: tabular-nums lining-nums;
  }
  .detail {
    border: 1px solid var(--line);
    border-left: 3px solid var(--rust);
    border-radius: 2px;
    padding: 0.9rem 1.1rem 1rem;
    background: var(--parchment-light);
    /* Double-rule inset, matching the cartouche treatment. */
    box-shadow:
      inset 0 0 0 1px var(--parchment-light),
      inset 0 0 0 2px var(--line);
  }
  .detail h3 {
    font-family: var(--display, serif);
    font-size: 1.1rem;
    letter-spacing: 0.03em;
    margin: 0 0 0.6rem;
    font-feature-settings: 'lnum' 1;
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
    font-style: italic;
    color: var(--ink-soft);
  }
  .muted {
    color: var(--ink-soft);
  }
  a {
    color: var(--rust);
  }
</style>
