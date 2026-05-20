import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/svelte'
import App from './App.svelte'

describe('App', () => {
  it('renders the §1 strawberry hook section', () => {
    const { getByTestId } = render(App)
    expect(getByTestId('section-strawberry')).toBeInTheDocument()
    expect(getByTestId('hook-callout')).toBeInTheDocument()
  })

  it('renders the §5 multilingual tax section', () => {
    const { getByTestId } = render(App)
    expect(getByTestId('section-multilingual')).toBeInTheDocument()
    expect(getByTestId('tax-ratio')).toBeInTheDocument()
  })
})
