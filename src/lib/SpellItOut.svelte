<script lang="ts">
  import { tokenize, type Token } from './tokenize'

  // §1 companion: make the "why can't it count the R's" failure tangible, then
  // show it's recoverable (spell it out → counting becomes trivial).
  let word = $state('strawberry')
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
    Wait — didn’t we just say <strong>strawberry</strong> is <em>one</em> token?
    It is, but only with its leading space: <code>␣strawberry</code>, exactly as
    it sits in the sentence above, is the single token #73700. The bare word on
    its own splits into the subwords below — that leading space is its own
    tokenization quirk. Either way, the individual letters stay buried
    <em>inside</em> chunks the model treats as atomic. Pick a word and a letter
    and see:
  </p>

  <div class="controls">
    <label>word <input data-testid="spell-word" bind:value={word} /></label>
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
    time{letterCount === 1 ? '' : 's'} — but it’s spread across the tokens below,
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
    becomes trivial — proof the information is recoverable. So this isn’t purely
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
