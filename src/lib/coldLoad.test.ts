import { describe, it, expect, vi } from 'vitest'
import { render, waitFor } from '@testing-library/svelte'
import App from '../App.svelte'
import { isEncodingLoaded } from './tokenize'

class WaitingObserver {
  observe() {}
  disconnect() {}
  unobserve() {}
}

describe('top-of-page cold load', () => {
  it('defers GPT-2, Llama, cloud artifacts and price data while sections stay out of view', async () => {
    vi.stubGlobal('IntersectionObserver', WaitingObserver)
    const fetchFn = vi.fn()
    vi.stubGlobal('fetch', fetchFn)
    try {
      render(App)
      await waitFor(() => {
        expect(isEncodingLoaded('cl100k')).toBe(true)
        expect(isEncodingLoaded('o200k')).toBe(true)
      })
      expect(isEncodingLoaded('gpt2')).toBe(false)
      expect(isEncodingLoaded('llama3')).toBe(false)
      expect(fetchFn).not.toHaveBeenCalled()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
