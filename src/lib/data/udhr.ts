// Parallel multilingual passage for §6 (the "tokenization tax").
//
// Source: Universal Declaration of Human Rights, Article 1 (body paragraph).
// The strings live in udhr.json, generated offline by scripts/genUdhr.ts
// (`npm run gen:udhr`) straight from the authoritative Unicode UDHR dataset
// (github.com/unicode-org/udhr) — never typed from memory. Each entry records
// its exact source-file URL. The UN permits free reproduction of UDHR text
// provided it is unaltered and the UN is credited; these strings are verbatim
// and must not be hand-edited (regenerate instead). The data carries its own
// provenance; the surrounding code stays MIT. See research/week0/demo-data.md.
import udhr from './udhr.json'

export interface UdhrLanguage {
  /** Stable app key. The original seven keep their historical codes. */
  code: string
  name: string
  /** Friendly writing-system name (e.g. "Latin", "Cyrillic", "Han"). */
  script: string
  /** ISO 15924 script code from the dataset (e.g. "Latn", "Cyrl", "Hans"). */
  scriptCode: string
  /** The Article-1 body paragraph, verbatim. Title lines are excluded so the
   *  comparison is apples-to-apples. */
  text: string
  /** Exact source file the passage was extracted from. */
  fileUrl: string
}

export const UDHR_SOURCE = udhr.source
export const UDHR_PROVENANCE = udhr.provenance
export const UDHR_DATASET = udhr.dataset
export const UDHR_RETRIEVED = udhr.retrieved

// English first — it is the baseline every ratio is measured against; the rest
// are grouped by writing system (see scripts/genUdhr.ts for the curated order).
export const UDHR_ARTICLE1: readonly UdhrLanguage[] = udhr.languages
