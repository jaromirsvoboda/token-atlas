// §5 "tokenization tax": how many tokens the SAME passage costs across
// languages, computed live from the local tokenizers. The ratio vs English
// is the cost/context multiplier a non-English user pays. Backed by the
// academic fertility evidence in research/week0/multilingual-tax.md.
import { countTokens, type EncodingName } from './tokenize'
import { UDHR_ARTICLE1, type UdhrLanguage } from './data/udhr'

export interface LangStats {
  code: string
  name: string
  script: string
  /** Unicode code-point count of the passage. */
  chars: number
  /** Tokens the passage costs in the given encoding. */
  tokens: number
  /** tokens(lang) / tokens(English) — the cost multiplier vs English. */
  ratioVsEnglish: number
}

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
  return {
    code: lang.code,
    name: lang.name,
    script: lang.script,
    chars: [...lang.text].length,
    tokens,
    ratioVsEnglish: tokens / englishTokens,
  }
}

export async function allStats(encoding: EncodingName): Promise<LangStats[]> {
  return Promise.all(UDHR_ARTICLE1.map((l) => tokenStats(l.code, encoding)))
}
