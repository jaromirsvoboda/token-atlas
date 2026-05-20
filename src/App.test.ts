import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/svelte'
import App from './App.svelte'

describe('App', () => {
  it('renders the §1 strawberry hook section', async () => {
    const { getByTestId, findByTestId } = render(App)
    expect(getByTestId('section-strawberry')).toBeInTheDocument()
    expect(await findByTestId('hook-callout')).toBeInTheDocument()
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

  it('renders the §5 multilingual tax section', async () => {
    const { getByTestId, findByTestId } = render(App)
    expect(getByTestId('section-multilingual')).toBeInTheDocument()
    expect(await findByTestId('tax-ratio')).toBeInTheDocument()
  })

  it('renders the §7 cost calculator section', async () => {
    const { getByTestId, findByTestId } = render(App)
    expect(getByTestId('section-cost')).toBeInTheDocument()
    expect(await findByTestId('cost-gpt-4o')).toBeInTheDocument()
  })
})
