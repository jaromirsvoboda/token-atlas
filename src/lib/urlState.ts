// Shareable demo state: the interactive inputs mirror themselves into URL
// query params (?text=… for the §4 comparison, ?cost=… for the §8
// calculator), so "look how this tokenizes" is a copyable link. Uses
// history.replaceState — no history spam, no navigation, hash anchors
// (#cost etc.) unaffected.

const DEBOUNCE_MS = 300
/** Maximum imported or shareable demo text length, in UTF-16 code units. */
export const MAX_TEXT_PARAM_LENGTH = 5_000
const timers = new Map<string, ReturnType<typeof setTimeout>>()

/** The ?key= value present at page load, or null. */
export function readTextParam(key: string): string | null {
  if (typeof window === 'undefined') return null
  const value = new URLSearchParams(window.location.search).get(key)
  return value !== null && value.length <= MAX_TEXT_PARAM_LENGTH ? value : null
}

/** Debounced mirror of `value` into ?key=. At the default (or empty) value
 *  the param is removed, so untouched demos keep the URL clean. */
export function syncTextParam(key: string, value: string, defaultValue: string): void {
  if (typeof window === 'undefined' || typeof history === 'undefined') return
  clearTimeout(timers.get(key))
  timers.set(
    key,
    setTimeout(() => {
      const url = new URL(window.location.href)
      if (value === defaultValue || value === '' || value.length > MAX_TEXT_PARAM_LENGTH) {
        url.searchParams.delete(key)
      } else {
        url.searchParams.set(key, value)
      }
      try {
        history.replaceState(history.state, '', url)
      } catch {
        // Private browsing and sandboxed frames can reject history writes.
      }
    }, DEBOUNCE_MS),
  )
}
