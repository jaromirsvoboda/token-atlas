<script lang="ts">
  // A polite live region for results that change as the reader types or picks.
  // It speaks a short summary ~700 ms after the last change, never on every
  // keystroke. The first non-empty value is the baseline and stays silent, so
  // a section loading its tokenizer does not talk on scroll; empty values
  // (still loading) are never spoken.
  let { text, delay = 700 }: { text: string; delay?: number } = $props()

  let spoken = $state('')
  let armed = false

  $effect(() => {
    const t = text
    if (!t) return
    if (!armed) {
      armed = true
      return
    }
    const id = setTimeout(() => (spoken = t), delay)
    return () => clearTimeout(id)
  })
</script>

<span class="sr-only" role="status" aria-live="polite" aria-atomic="true">{spoken}</span>

<style>
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
</style>
