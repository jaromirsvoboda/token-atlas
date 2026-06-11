import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/svelte'
import App from './App.svelte'

// Rendering <App> mounts all 18 section components at once, which kicks off
// several lazy tokenizer loads. Under full-suite parallel load the default
// 1s findByTestId timeout flakes (observed 5s+ for the §1 callout), so every
// async lookup gets a generous explicit timeout — AND the enclosing tests
// need their own timeout raised, because vitest's 5s default test timeout
// would otherwise fire before the 15s findBy timeout ever could.
const SLOW = { timeout: 15_000 }
const TEST_OPTS = { timeout: 30_000 }

describe('App', () => {
  it('renders the §1 strawberry hook section', TEST_OPTS, async () => {
    const { getByTestId, findByTestId } = render(App)
    expect(getByTestId('section-strawberry')).toBeInTheDocument()
    expect(await findByTestId('hook-callout', {}, SLOW)).toBeInTheDocument()
  })

  it('renders the §3 BPE animation section', () => {
    const { getByTestId } = render(App)
    expect(getByTestId('section-bpe')).toBeInTheDocument()
    expect(getByTestId('bpe-scrubber')).toBeInTheDocument()
  })

  it('renders the §4 tokenizer comparison section', async () => {
    const { getByTestId } = render(App)
    expect(getByTestId('section-comparison')).toBeInTheDocument()
    expect(getByTestId('col-llama3')).toBeInTheDocument()
  })

  it('renders the §6 multilingual tax section', TEST_OPTS, async () => {
    const { getByTestId, findByTestId } = render(App)
    expect(getByTestId('section-multilingual')).toBeInTheDocument()
    expect(await findByTestId('tax-ratio', {}, SLOW)).toBeInTheDocument()
  })

  it('renders the §8 cost calculator section', TEST_OPTS, async () => {
    const { getByTestId, findByTestId } = render(App)
    expect(getByTestId('section-cost')).toBeInTheDocument()
    expect(await findByTestId('cost-gpt-4o', {}, SLOW)).toBeInTheDocument()
  })
})
