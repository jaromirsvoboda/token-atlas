import { describe, it, expect } from 'vitest'
import { FORMAT_SAMPLES, HTML_PAGE } from './formats'
import { countTokens } from './tokenize'

// Verified offline by research/editorial/format-measure-2026-12-11/measure.mjs.
const EXPECTED: Record<string, number> = { csv: 551, markdown: 669, json: 857, yaml: 1038, pretty: 1336, xml: 1552 }

describe('FORMAT_SAMPLES', () => {
  it('lists the six formats in order', () => {
    expect(FORMAT_SAMPLES.map((s) => s.id)).toEqual(['csv', 'markdown', 'json', 'yaml', 'pretty', 'xml'])
  })
  for (const [id, n] of Object.entries(EXPECTED)) {
    it(`${id} is ${n} o200k tokens`, async () => {
      const s = FORMAT_SAMPLES.find((x) => x.id === id)!
      expect(await countTokens(s.text, 'o200k')).toBe(n)
    })
  }
  it('HTML page ratio is 11.9x', () => {
    expect((HTML_PAGE.htmlTokens / HTML_PAGE.textTokens).toFixed(1)).toBe('11.9')
  })
})
