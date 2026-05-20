// Core tokenization: a thin, encoding-agnostic wrapper over the local,
// open tokenizer lookup tables. NO API calls — tokenizers are not models;
// this is a pure local function (see DESIGN.md §2).
import cl100k from 'gpt-tokenizer/encoding/cl100k_base'
import o200k from 'gpt-tokenizer/encoding/o200k_base'
import r50k from 'gpt-tokenizer/encoding/r50k_base'

/** The tokenizers shipped in v1. `gpt2` is tiktoken's `r50k_base`. */
export type EncodingName = 'gpt2' | 'cl100k' | 'o200k'

const encoders = {
  gpt2: r50k, // GPT-2 uses the r50k_base vocabulary (50,257 tokens)
  cl100k, // GPT-3.5 / GPT-4
  o200k, // GPT-4o
} as const

export interface Token {
  /** Vocabulary id of the token. */
  id: number
  /**
   * Decoded text for this token. Empty string when the token is a partial
   * UTF-8 byte sequence whose character completes on a later token — the
   * bytes still round-trip when all token texts are concatenated.
   */
  text: string
}

/** Tokenize `text` with the given encoding, returning per-token id + text. */
export function tokenize(text: string, encoding: EncodingName): Token[] {
  const enc = encoders[encoding]
  const ids = enc.encode(text)
  const pieces = [...enc.decodeGenerator(ids)]
  return ids.map((id, i) => ({ id, text: pieces[i] ?? '' }))
}

/** Count tokens without materializing per-token text. */
export function countTokens(text: string, encoding: EncodingName): number {
  return encoders[encoding].encode(text).length
}
