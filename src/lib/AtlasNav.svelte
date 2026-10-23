<script lang="ts">
  // Sticky section rail for the ~20-minute read: jump anywhere, see where
  // you are. Rendered only on wide viewports (the 720px column's left
  // margin); on narrow screens the §-anchors in the URL still work.
  //
  // The list must mirror App.svelte's <section id>/<h2> pairs — guarded by
  // AtlasNav.test.ts, which parses App.svelte and cross-checks every entry.
  const SECTIONS: { id: string; title: string }[] = [
    { id: 'strawberry', title: 'The Strawberry' },
    { id: 'what-is-a-token', title: 'What Is a Token?' },
    { id: 'bpe', title: 'Where Tokens Come From' },
    { id: 'comparison', title: 'The Same Text, Four Mapmakers' },
    { id: 'internals', title: 'Under the Hood: Why the Counts Differ' },
    { id: 'anomalous', title: 'Terra Incognita: Glitch Tokens' },
    { id: 'multilingual', title: 'The Multilingual Tax' },
    { id: 'cost', title: 'What It Costs You' },
    { id: 'frontier', title: 'Is Tokenization on Its Way Out?' },
    { id: 'field-guide', title: 'The Field Guide' },
  ]

  let active = $state<string>(SECTIONS[0].id)

  $effect(() => {
    // jsdom has no IntersectionObserver; the nav degrades to plain anchors.
    if (typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) active = e.target.id
        }
      },
      // A narrow horizontal band ~1/3 down the viewport: the section whose
      // content crosses it is "current". More stable than top-of-viewport.
      { rootMargin: '-30% 0px -60% 0px' },
    )
    const observed: Element[] = []
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id)
      if (el) {
        observer.observe(el)
        observed.push(el)
      }
    }
    return () => observer.disconnect()
  })
</script>

<nav class="rail" aria-label="Sections" data-testid="atlas-nav">
  <ol>
    {#each SECTIONS as s, i (s.id)}
      <li>
        <a
          href={'#' + s.id}
          class:active={active === s.id}
          data-testid={`nav-${s.id}`}
          aria-current={active === s.id ? 'true' : undefined}
        >
          <span class="num">{i + 1}</span>
          <span class="title">{s.title}</span>
        </a>
      </li>
    {/each}
  </ol>
</nav>

<style>
  .rail {
    display: none;
  }
  /* 720px column + 11.5rem rail + 2rem gap fits from 1240px up. */
  @media (min-width: 1240px) {
    .rail {
      display: block;
      position: fixed;
      top: 7rem;
      left: max(0.75rem, calc(50% - 360px - 13.5rem));
      width: 11.5rem;
      font-size: 0.78rem;
      line-height: 1.35;
    }
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    border-left: 1px solid var(--line);
  }
  li {
    margin: 0;
  }
  a {
    display: flex;
    gap: 0.5rem;
    align-items: baseline;
    padding: 0.28rem 0 0.28rem 0.75rem;
    color: var(--ink-soft);
    text-decoration: none;
    border-left: 2px solid transparent;
    margin-left: -1.5px;
  }
  a:hover {
    color: var(--ink);
  }
  a.active {
    color: var(--ink);
    border-left-color: var(--rust);
  }
  .num {
    font-family: var(--display, serif);
    font-size: 0.7rem;
    min-width: 1rem;
    color: var(--rust);
  }
  .title {
    font-family: var(--display, serif);
    letter-spacing: 0.02em;
  }
</style>
