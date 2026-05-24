<script lang="ts">
  // Footer credits block listing every shipped image with verbatim license
  // text. CC0 / PD-old images don't legally require attribution; the project's
  // editorial standard still surfaces them as good citizenship and as the
  // audit trail for the licensing claim.
  import { IMAGE_CREDITS } from './data/credits'
</script>

<footer class="credits" data-testid="credits">
  <h2>Image Credits</h2>
  <p class="muted lede-credit">
    Every shipped image is public domain or CC0. The verbatim license text from
    each source page is reproduced here so the rights chain is auditable
    without leaving the document.
  </p>
  <ol>
    {#each IMAGE_CREDITS as c (c.srcs[0])}
      <li>
        <p class="work">
          <strong>{c.work}</strong>
        </p>
        <p class="meta">
          <a href={c.sourceUrl} target="_blank" rel="noreferrer">{c.source}</a>
          · {c.license} · verified {c.licenseVerified}
          {#if c.srcs.length > 1}
            · <span class="filecount">{c.srcs.length} files</span>
          {/if}
        </p>
        <blockquote>“{c.licenseQuote}”</blockquote>
      </li>
    {/each}
  </ol>
</footer>

<style>
  .credits {
    margin-top: 5rem;
    padding-top: 2.5rem;
    border-top: 1px double var(--line);
    position: relative;
  }
  .credits::before {
    content: '✦';
    position: absolute;
    top: -0.5em;
    left: 50%;
    transform: translateX(-50%);
    background: var(--parchment);
    padding: 0 0.7em;
    color: var(--rust);
    font-size: 0.9rem;
    line-height: 1;
  }
  .credits h2 {
    font-family: var(--display, serif);
    font-size: 1.25rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    text-align: center;
    margin: 0 0 0.6rem;
  }
  .lede-credit {
    text-align: center;
    margin: 0 auto 1.5rem;
    max-width: 32rem;
    font-size: 0.92rem;
  }
  ol {
    list-style: none;
    counter-reset: credit;
    margin: 0;
    padding: 0;
  }
  li {
    counter-increment: credit;
    margin-bottom: 1.4rem;
    padding-left: 2rem;
    position: relative;
  }
  li::before {
    content: counter(credit, upper-roman) '.';
    position: absolute;
    left: 0;
    top: 0;
    font-family: var(--display, serif);
    color: var(--rust);
    font-size: 0.9rem;
    letter-spacing: 0.06em;
  }
  .work {
    margin: 0 0 0.15rem;
    font-size: 0.95rem;
  }
  .meta {
    margin: 0 0 0.4rem;
    font-size: 0.82rem;
    color: var(--ink-soft);
  }
  .filecount {
    font-variant-numeric: tabular-nums lining-nums;
    font-style: italic;
  }
  blockquote {
    margin: 0;
    padding-left: 0.8rem;
    border-left: 2px solid var(--line);
    font-size: 0.82rem;
    line-height: 1.5;
    color: var(--ink-soft);
    font-style: italic;
  }
  .muted {
    color: var(--ink-soft);
  }
  a {
    color: var(--rust);
  }
</style>
