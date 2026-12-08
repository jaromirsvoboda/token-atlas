import { describe, it, expect, afterEach } from 'vitest'
import { sharedLinkSection } from './sharedLink'

afterEach(() => window.history.replaceState({}, '', '/'))

describe('sharedLinkSection (final QA P3-12)', () => {
  it('opens a ?text= link at §4 and a ?cost= link at §8', () => {
    window.history.replaceState({}, '', '/?text=hello')
    expect(sharedLinkSection('')).toBe('comparison')
    window.history.replaceState({}, '', '/?cost=hello')
    expect(sharedLinkSection('')).toBe('cost')
  })

  it('stays put without a parameter, or when the link names a #section', () => {
    expect(sharedLinkSection('')).toBeNull()
    window.history.replaceState({}, '', '/?text=hello#bpe')
    expect(sharedLinkSection('#bpe')).toBeNull()
  })
})
