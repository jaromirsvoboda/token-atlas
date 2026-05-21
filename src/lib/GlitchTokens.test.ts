import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import GlitchTokens from './GlitchTokens.svelte'
import { GLITCH_TOKENS } from './data/glitchTokens'

describe('GlitchTokens (§6)', () => {
  it('renders a specimen for every verified glitch token', () => {
    const { getByTestId } = render(GlitchTokens)
    for (const g of GLITCH_TOKENS) {
      expect(getByTestId(`specimen-${g.gpt2Id}`)).toBeInTheDocument()
    }
  })

  it('shows the selected specimen GPT-2 id and documented failure', async () => {
    const { getByTestId, findByTestId } = render(GlitchTokens)
    await fireEvent.click(getByTestId('specimen-43453'))
    const detail = await findByTestId('specimen-detail')
    expect(detail).toHaveTextContent('43453')
    expect(detail).toHaveTextContent('distribute') // documented output
  })

  it('proves a classic glitch token shatters in a modern (cl100k) tokenizer', async () => {
    const { getByTestId, findByTestId } = render(GlitchTokens)
    await fireEvent.click(getByTestId('specimen-43453')) // SolidGoldMagikarp
    const split = await findByTestId('modern-split')
    await waitFor(() =>
      expect(split.querySelectorAll('.token').length).toBeGreaterThan(1),
    )
  })

  it('flags davidjl as the lone survivor in cl100k (id 99944)', async () => {
    const { getByTestId, findByTestId } = render(GlitchTokens)
    await fireEvent.click(getByTestId('specimen-23282')) // davidjl
    const detail = await findByTestId('specimen-detail')
    await waitFor(() => expect(detail).toHaveTextContent('99944'))
  })

  it('explains the undertrained-embedding mechanism (scoped to GPT-2)', () => {
    const { getByTestId } = render(GlitchTokens)
    const mech = getByTestId('glitch-mechanism').textContent ?? ''
    expect(mech).toMatch(/embedding/i)
    expect(mech).toMatch(/GPT-2/)
  })
})
