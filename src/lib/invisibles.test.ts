import { describe, it, expect } from 'vitest'
import { escapeInvisibles, speakInvisibles, splitInvisibles } from './invisibles'

describe('invisibles', () => {
  it('splits a zero-width joiner out of the surrounding text', () => {
    expect(splitInvisibles('a‍b')).toEqual([
      { text: 'a' },
      { text: '‍', invisible: { abbr: 'ZWJ', name: 'zero-width joiner' } },
      { text: 'b' },
    ])
    expect(splitInvisibles('plain')).toEqual([{ text: 'plain' }])
    expect(splitInvisibles('')).toEqual([])
  })
  it('names invisible characters for screen readers', () => {
    expect(speakInvisibles('‍')).toBe('zero-width joiner')
    expect(speakInvisibles('❤️')).toBe('❤ emoji-style variation selector')
  })
  it('escapes invisible characters in quoted text', () => {
    expect(escapeInvisibles(JSON.stringify('‍'))).toBe('"\\u200d"')
    expect(escapeInvisibles('"ab"')).toBe('"ab"')
  })
})
