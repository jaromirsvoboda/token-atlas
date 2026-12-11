// Characters that draw nothing on screen but are still tokens. A chip that
// holds one would otherwise be an empty sliver (the zero-width joiner that
// glues 👨‍👩‍👧‍👦 into one family emoji), so chips show a short label
// instead, much as they show ␣ for a space.

export const INVISIBLES: Record<string, { abbr: string; name: string }> = {
  '​': { abbr: 'ZWSP', name: 'zero-width space' },
  '‌': { abbr: 'ZWNJ', name: 'zero-width non-joiner' },
  '‍': { abbr: 'ZWJ', name: 'zero-width joiner' },
  '⁠': { abbr: 'WJ', name: 'word joiner' },
  '︎': { abbr: 'VS15', name: 'text-style variation selector' },
  '️': { abbr: 'VS16', name: 'emoji-style variation selector' },
  '﻿': { abbr: 'BOM', name: 'byte order mark' },
  '­': { abbr: 'SHY', name: 'soft hyphen' },
}

const RE = new RegExp(`[${Object.keys(INVISIBLES).join('')}]`, 'g')

export type Segment = { text: string; invisible?: { abbr: string; name: string } }

/** Split text into plain runs and single invisible characters. */
export function splitInvisibles(text: string): Segment[] {
  const out: Segment[] = []
  let last = 0
  for (const m of text.matchAll(RE)) {
    const i = m.index ?? 0
    if (i > last) out.push({ text: text.slice(last, i) })
    out.push({ text: m[0], invisible: INVISIBLES[m[0]] })
    last = i + m[0].length
  }
  if (last < text.length) out.push({ text: text.slice(last) })
  return out
}

/** Replace each invisible character with its spoken name, for aria labels. */
export function speakInvisibles(text: string): string {
  return text.replace(RE, (c) => ` ${INVISIBLES[c].name} `).replace(/ {2,}/g, ' ').trim()
}

/** JSON.stringify leaves these characters raw, so the quoted text in the
 *  inspector would look empty: write them as \u escapes instead. */
export function escapeInvisibles(text: string): string {
  return text.replace(RE, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`)
}
