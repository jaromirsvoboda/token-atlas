import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { MAX_TEXT_PARAM_LENGTH, readTextParam, syncTextParam } from './urlState'

const DEFAULT = 'default text'

beforeEach(() => {
  vi.useFakeTimers()
  history.replaceState(null, '', '/')
})

afterEach(() => {
  vi.useRealTimers()
})

describe('urlState', () => {
  it('readTextParam returns the param when present, null when absent', () => {
    expect(readTextParam('text')).toBeNull()
    history.replaceState(null, '', '/?text=h%C3%A9llo%20world')
    expect(readTextParam('text')).toBe('héllo world')
  })

  it('syncTextParam writes a non-default value after the debounce', () => {
    syncTextParam('text', 'custom input', DEFAULT)
    expect(window.location.search).toBe('') // not yet — debounced
    vi.runAllTimers()
    expect(new URLSearchParams(window.location.search).get('text')).toBe('custom input')
  })

  it('removes the param when the value returns to the default (or empty)', () => {
    history.replaceState(null, '', '/?text=something')
    syncTextParam('text', DEFAULT, DEFAULT)
    vi.runAllTimers()
    expect(window.location.search).toBe('')

    history.replaceState(null, '', '/?text=something')
    syncTextParam('text', '', DEFAULT)
    vi.runAllTimers()
    expect(window.location.search).toBe('')
  })

  it('debounces: only the last value in a burst is written', () => {
    syncTextParam('text', 'a', DEFAULT)
    syncTextParam('text', 'ab', DEFAULT)
    syncTextParam('text', 'abc', DEFAULT)
    vi.runAllTimers()
    expect(new URLSearchParams(window.location.search).get('text')).toBe('abc')
  })

  it('keys are independent (?text= and ?cost= coexist)', () => {
    syncTextParam('text', 'compare me', DEFAULT)
    syncTextParam('cost', 'price me', DEFAULT)
    vi.runAllTimers()
    const params = new URLSearchParams(window.location.search)
    expect(params.get('text')).toBe('compare me')
    expect(params.get('cost')).toBe('price me')
  })

  it('preserves the hash anchor when writing', () => {
    history.replaceState(null, '', '/#cost')
    syncTextParam('cost', 'price me', DEFAULT)
    vi.runAllTimers()
    expect(window.location.hash).toBe('#cost')
    expect(new URLSearchParams(window.location.search).get('cost')).toBe('price me')
  })

  it('rejects oversized imported text and does not mirror oversized edits', () => {
    const huge = 'x'.repeat(MAX_TEXT_PARAM_LENGTH + 1)
    history.replaceState(null, '', `/?text=${huge}`)
    expect(readTextParam('text')).toBeNull()
    history.replaceState(null, '', '/')
    syncTextParam('text', huge, DEFAULT)
    vi.runAllTimers()
    expect(window.location.search).toBe('')
    history.replaceState(null, '', '/?text=old')
    syncTextParam('text', huge, DEFAULT)
    vi.runAllTimers()
    expect(window.location.search).toBe('')
  })

  it('survives browsers that reject history writes', () => {
    const replace = vi.spyOn(history, 'replaceState').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    syncTextParam('cost', 'ok', DEFAULT)
    expect(() => vi.runAllTimers()).not.toThrow()
    replace.mockRestore()
  })
})
