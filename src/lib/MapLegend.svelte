<script lang="ts">
  // Map legend — placed after the masthead so the recurring iconography is
  // introduced before the reader meets any chips. Atlases historically put
  // their legend on the front matter; we do the same.
  //
  // Pure visual / read-only component. No props, no state, no tests asserting
  // on it (it's documentation, not behaviour).
</script>

<aside class="legend cartouche" aria-label="Map legend">
  <p class="cartouche-head">Map Legend</p>
  <dl>
    <div class="row">
      <dt><span class="demo-token">token</span></dt>
      <dd>a whole token: one indivisible unit the model reads.</dd>
    </div>
    <div class="row">
      <dt><span class="demo-token demo-byte" aria-hidden="true">◌</span></dt>
      <dd>
        a <em>byte fragment</em>: the tokenizer had no token for this character
        and spilled it into raw UTF-8 bytes.
      </dd>
    </div>
    <div class="row">
      <dt><span class="demo-rust">●</span></dt>
      <dd>
        an <em>anomaly</em>: warning, glitch, sea monster at the edge of the
        map.
      </dd>
    </div>
    <div class="row">
      <dt><span class="demo-hand">✦</span></dt>
      <dd>
        a <em>landmark</em>: a navigable control (slider, scrubber, tabs)
        you can interact with.
      </dd>
    </div>
  </dl>
</aside>

<style>
  .legend {
    margin: 0 auto 2.5rem;
    max-width: 32rem;
    font-size: 0.95rem;
  }
  dl {
    margin: 0;
    display: grid;
    gap: 0.35rem;
  }
  .row {
    display: grid;
    grid-template-columns: 4.5rem 1fr;
    gap: 0.75rem;
    align-items: baseline;
  }
  dt {
    text-align: center;
    margin: 0;
  }
  dd {
    margin: 0;
    line-height: 1.45;
    color: var(--ink-soft);
  }
  dd em {
    color: var(--ink);
    font-style: italic;
  }

  .demo-token {
    display: inline-block;
    font-family: var(--mono);
    font-size: 0.82em;
    padding: 0.05em 0.35em;
    background: var(--parchment);
    border: 1px solid var(--line);
    border-radius: 3px;
  }
  .demo-byte {
    background: repeating-linear-gradient(
      45deg,
      var(--parchment-dark),
      var(--parchment-dark) 3px,
      transparent 3px,
      transparent 6px
    );
    border-style: dashed;
    border-color: var(--rust);
    color: var(--rust);
  }
  .demo-rust {
    color: var(--rust);
    font-size: 1.2em;
    line-height: 1;
  }
  .demo-hand {
    color: var(--rust);
    font-family: var(--display);
  }

  @media (max-width: 480px) {
    .row {
      grid-template-columns: 3.5rem 1fr;
      gap: 0.5rem;
    }
    .legend {
      font-size: 0.88rem;
    }
  }
</style>
