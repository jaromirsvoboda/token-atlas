// §7 "tokenization tax": how many tokens the SAME passage costs across
// languages, computed live from the local tokenizers. The ratio vs English
// is the cost/context multiplier a non-English user pays. Backed by the
// academic fertility evidence in research/week0/multilingual-tax.md.
import { countTokens, type EncodingName } from './tokenize'
import { UDHR_ARTICLE1, type UdhrLanguage } from './data/udhr'

// Scripts without spaces between words — "tokens per word" (fertility) is not
// well defined for these, so we report it as null and footnote the method.
const NON_SEGMENTED = new Set(['Han', 'Kana+Han', 'Thai', 'Khmer'])

// Word boundaries: whitespace, plus the Ethiopic wordspace (U+1361) that
// Amharic writes between words instead of a space.
const WORD_BREAK = /[\s\u1361]+/

export interface LangStats {
  code: string
  name: string
  script: string
  /** Unicode code-point count of the passage. */
  chars: number
  /** Word count at whitespace or the Ethiopic wordspace (informational;
   *  ill-defined for CJK/Thai/Khmer). */
  words: number
  /** Tokens the passage costs in the given encoding. */
  tokens: number
  /** tokens/word — the standard cross-lingual efficiency metric. null for
   *  non-space-delimited scripts where word count is undefined. */
  fertility: number | null
  /** tokens(lang) / tokens(English) — the cost multiplier vs English. */
  ratioVsEnglish: number
}

// The §7 lede quotes this band. It counts ratios as the language buttons
// show them, rounded to one decimal, so the sentence agrees with what a reader
// counts under it. taxBand.test.ts checks it against the rendered buttons.
export const O200K_BAND = { count: 31, low: 1.2, high: 1.9 } as const

const find = (code: string): UdhrLanguage | undefined =>
  UDHR_ARTICLE1.find((l) => l.code === code)

export async function tokenStats(
  code: string,
  encoding: EncodingName,
): Promise<LangStats> {
  const lang = find(code)
  if (!lang) throw new Error(`Unknown language code: ${code}`)
  const english = find('en')! // present by construction
  const [tokens, englishTokens] = await Promise.all([
    countTokens(lang.text, encoding),
    countTokens(english.text, encoding),
  ])
  const words = lang.text.trim().split(WORD_BREAK).filter(Boolean).length
  const fertility = NON_SEGMENTED.has(lang.script) ? null : tokens / words
  return {
    code: lang.code,
    name: lang.name,
    script: lang.script,
    chars: [...lang.text].length,
    words,
    tokens,
    fertility,
    ratioVsEnglish: tokens / englishTokens,
  }
}

export async function allStats(encoding: EncodingName): Promise<LangStats[]> {
  return Promise.all(UDHR_ARTICLE1.map((l) => tokenStats(l.code, encoding)))
}
