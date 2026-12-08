<script lang="ts">
  import { untrack } from 'svelte'
  import type { Token } from './tokenize'

  // The site-wide token chip row: flush chips (no inter-chip gap),
  // alternating parchment fills marking the boundaries. The parent supplies
  // the tokens and feeds the inspected one into a TokenInspector strip.
  // `label` names the row for screen readers (tokenizer or sample); the
  // token count is appended. Chips inherit `lang` from their container, so
  // a passage tagged lang="ko" is drawn and voiced as Korean.
  let {
    tokens,
    label,
    onhover,
  }: { tokens: Token[]; label?: string; onhover?: (token: Token | null) => void } = $props()

  let hovered = $state<number | null>(null)
  let pinned = $state<number | null>(null)
  let focusIndex = $state(0)
  const inspected = $derived(hovered ?? pinned)
  // The one chip in the tab order. Clamped: after the text gets shorter,
  // focusIndex can point past the end, and then no chip would be tabbable.
  const tabStop = $derived(Math.min(focusIndex, Math.max(tokens.length - 1, 0)))
  const rowName = $derived(
    `${label ? `${label}: ` : ''}${tokens.length} token${tokens.length === 1 ? '' : 's'}`,
  )

  // A new text means a new token list, and a pin on chip i would then
  // describe a token that is no longer there. Compared by id sequence, so a
  // parent that re-creates an equal list keeps the pin.
  let lastIds: string | null = null
  $effect(() => {
    const ids = tokens.map((t) => t.id).join(',')
    untrack(() => {
      if (lastIds !== null && ids !== lastIds && (pinned !== null || hovered !== null)) {
        pinned = null
        hovered = null
        onhover?.(null)
      }
      lastIds = ids
    })
  })

  function setHovered(i: number | null) {
    hovered = i
    onhover?.(inspected === null ? null : (tokens[inspected] ?? null))
  }
  function togglePin(i: number) {
    pinned = pinned === i ? null : i
    hovered = null
    onhover?.(pinned === null ? null : (tokens[pinned] ?? null))
  }
  function moveFocus(event: KeyboardEvent, i: number) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      togglePin(i)
      return
    }
    let next = i
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown': next = Math.min(i + 1, tokens.length - 1); break
      case 'ArrowLeft':
      case 'ArrowUp': next = Math.max(i - 1, 0); break
      case 'Home': next = 0; break
      case 'End': next = tokens.length - 1; break
      default: return
    }
    event.preventDefault()
    focusIndex = next
    const row = (event.currentTarget as HTMLElement).parentElement
    row?.querySelectorAll<HTMLElement>('[role="option"]')[next]?.focus()
  }

  // Show whitespace as glyphs so each token reads as one chip (a bordered box
  // around a bare space looks empty, and pre-wrap would break lines mid-token).
  const vis = (t: string) => t.replaceAll(' ', '␣').replaceAll('\n', '⏎')

  // Screen readers trim the spaces a name starts or ends with, so " the" and
  // "the" would sound the same, and the essay's point is that they differ.
  // Say the whitespace in words instead: "leading space", "2 spaces", "tab".
  const WS_NAMES: Record<string, [string, string]> = {
    ' ': ['space', 'spaces'],
    '\n': ['newline', 'newlines'],
    '\t': ['tab', 'tabs'],
    '\r': ['carriage return', 'carriage returns'],
  }
  function speakWhitespace(run: string): string {
    const parts: string[] = []
    for (const m of run.matchAll(/(\s)\1*/g)) {
      const [one, many] = WS_NAMES[m[1]] ?? ['whitespace', 'whitespace']
      parts.push(m[0].length === 1 ? one : `${m[0].length} ${many}`)
    }
    return parts.join(', ')
  }
  function chipName(token: Token): string {
    const t = token.text
    if (t === '') return `Token ${token.id}: partial UTF-8 byte sequence`
    if (/^\s+$/.test(t)) return `Token ${token.id}: ${speakWhitespace(t)}`
    const lead = t.match(/^\s+/)?.[0]
    const trail = t.match(/\s+$/)?.[0]
    const before = lead ? `, leading ${speakWhitespace(lead)}` : ''
    const after = trail ? `, trailing ${speakWhitespace(trail)}` : ''
    return `Token ${token.id}${before}: ${t.trim()}${after}`
  }
</script>

<span
  class="tokenized"
  data-testid="tokenized"
  role="listbox"
  aria-orientation="horizontal"
  aria-label={rowName}>{#each tokens as token, i (i)}<span
      class="token"
      class:token--alt={i % 2 === 1}
      class:token--hover={inspected === i}
      class:token--bytes={token.text === ''}
      data-token-id={token.id}
      role="option"
      aria-selected={inspected === i}
      tabindex={i === tabStop ? 0 : -1}
      aria-label={chipName(token)}
      onkeydown={(event) => moveFocus(event, i)}
      onclick={() => togglePin(i)}
      onmouseenter={() => setHovered(i)}
      onmouseleave={() => {
        if (hovered === i) setHovered(null)
      }}
      onfocus={() => { focusIndex = i; setHovered(i) }}
      onblur={() => {
        if (hovered === i) setHovered(null)
      }}>{vis(token.text)}</span>{#if token.text.includes('\n')}<br />{/if}{/each}</span>

<style>
  .tokenized {
    display: inline;
    font-family: var(--mono, ui-monospace, monospace);
    line-height: 2.1;
  }
  .token {
    display: inline-block;
    white-space: pre;
    border-radius: 3px;
    padding: 0.05em 0.2em;
    /* No inter-chip gap: with margins here, the chip row read as spaced
       buttons and amplified the hover wobble. Alternating backgrounds and
       borders keep the boundaries legible. */
    margin: 0;
    background: var(--parchment-light);
    border: 1px solid var(--line);
    cursor: pointer;
  }
  .token--alt {
    background: var(--parchment-dark);
  }
  /* Byte-fallback fragment: a token whose bytes don't form a whole character on
   * their own (the tokenizer had no merge for this char, so it spilled to raw
   * UTF-8 bytes). Marked so the fragmentation is visible. */
  .token--bytes {
    min-width: 0.7em;
    background: repeating-linear-gradient(
      45deg,
      var(--parchment-dark),
      var(--parchment-dark) 3px,
      transparent 3px,
      transparent 6px
    );
    border-style: dashed;
    border-color: var(--rust);
  }
  .token--bytes::after {
    /* Decoration only: the chip's name already says "partial UTF-8 byte". */
    content: '◌';
    content: '◌' / '';
    color: var(--rust);
    opacity: 0.7;
  }
  .token--hover {
    border-color: var(--rust);
    box-shadow: 0 0 0 1px var(--rust);
  }
</style>
