<script lang="ts">
  import { tokenize, type Token } from './tokenize'

  // §1 companion: make the "why can't it count the R's" failure tangible, then
  // show it's recoverable (spell it out → counting becomes trivial).
  //
  // Default carries THREE instances of `strawberry` in three different contexts
  // (quoted, leading-space, comma-prefixed). The point is the same word coming
  // out as three different chip patterns, driving home that what surrounds a
  // word changes how it gets tokenized. Without this multi-context default the
  // section reads as "strawberry splits into 3 subwords" and the context-
  // sensitivity point lives only in the prose, not in the demonstration.
  let word = $state('"strawberry" strawberry,strawberry')
  let letter = $state('r')
  let spelled = $state(false)

  const uniqueLetters = $derived([...new Set(word.toLowerCase().replace(/[^a-z]/g, ''))])
  const letterCount = $derived(
    [...word.toLowerCase()].filter((c) => c === letter.toLowerCase()).length,
  )

  // What the model is actually fed: the word as cl100k tokens (GPT-4, matching
  // the #73700 hook above), or — when "spelled out" — the characters separated
  // so each becomes its own token.
  const fed = $derived(spelled ? [...word].join(' ') : word)
  let tokens = $state<Token[]>([])
  $effect(() => {
    const t = fed
    let cancelled = false
    tokenize(t, 'cl100k').then((r) => {
      if (!cancelled) tokens = r
    })
    return () => {
      cancelled = true
    }
  })

  const hits = (t: string) =>
    [...t.toLowerCase()].filter((c) => c === letter.toLowerCase()).length
  const vis = (t: string) => t.replaceAll(' ', '␣')
</script>

<div class="spell">
  <p>
    So is <strong>strawberry</strong> one token or several? Both. Which one
    depends on what’s around it: the same letters get re-cut into different
    chunks. <code>␣strawberry</code>, with a leading space, is the single
    token #73700; wrap it in quotes and the same word splits into the subwords
    below; put a comma in front and it splits yet again. The individual
    letters stay buried <em>inside</em> the chunks the model treats as atomic.
    Edit the phrase, pick a letter, and watch the boundaries shift:
  </p>

  <div class="controls">
    <label>phrase <input data-testid="spell-word" bind:value={word} /></label>
    <div class="letters">
      letter:
      {#each uniqueLetters as l (l)}
        <button
          type="button"
          class:active={letter === l}
          onclick={() => (letter = l)}>{l}</button
        >
      {/each}
    </div>
  </div>

  <p class="count">
    The letter <strong>{letter}</strong> appears
    <strong data-testid="letter-count">{letterCount}</strong>
    time{letterCount === 1 ? '' : 's'}, but it’s spread across the tokens below,
    which is all the model sees.
  </p>

  <div class="split" data-testid="spell-split">
    {#each tokens as tok, i (i)}
      <span class="chip" class:chip--hit={hits(tok.text) > 0}>
        {vis(tok.text)}{#if hits(tok.text) > 0}<span class="badge">{hits(tok.text)}</span>{/if}
      </span>
    {/each}
  </div>

  <label class="toggle">
    <input type="checkbox" data-testid="spell-toggle" bind:checked={spelled} />
    spell it out (one character per token)
  </label>

  <p class="note muted" data-testid="spell-note">
    Spelling the word out turns each letter into its own token, and counting
    becomes trivial: proof the information is recoverable. So this isn’t purely
    a tokenization wall: character understanding also emerges late in training
    and counting is its own difficulty (arXiv:2505.14172, arXiv:2412.18626).
    Tokenization just makes the model spelling-blind <em>by default</em>.
  </p>
</div>

<style>
  .spell p {
    line-height: 1.6;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center;
    margin: 1rem 0;
  }
  .controls input {
    font: inherit;
    padding: 0.3rem 0.5rem;
    min-width: 18rem;
    max-width: 100%;
  }
  .letters {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    align-items: center;
  }
  .letters button {
    font: inherit;
    width: 1.7rem;
    height: 1.7rem;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .letters button.active {
    background: var(--rust);
    color: var(--parchment-light);
    border-color: var(--rust);
  }
  .split {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    font-family: var(--mono, monospace);
    margin: 0.5rem 0 1rem;
  }
  .chip {
    position: relative;
    display: inline-block;
    padding: 0.15em 0.4em;
    border: 1px solid var(--line);
    border-radius: 3px;
    background: var(--parchment-light);
  }
  .chip--hit {
    border-color: var(--rust);
    background: var(--parchment-dark);
  }
  .badge {
    font-size: 0.6rem;
    color: var(--parchment-light);
    background: var(--rust);
    border-radius: 50%;
    padding: 0 0.3em;
    margin-left: 0.25em;
    vertical-align: super;
  }
  .toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }
  .note {
    font-size: 0.85rem;
    line-height: 1.5;
    margin-top: 1rem;
  }
  .muted {
    color: var(--ink-soft);
  }
</style>
