// Core tokenization: a thin, encoding-agnostic wrapper over the local,
// open tokenizer lookup tables. NO API calls — tokenizers are not models;
// this is a pure local function (see DESIGN.md §2).
import cl100k from 'gpt-tokenizer/encoding/cl100k_base'
import o200k from 'gpt-tokenizer/encoding/o200k_base'
import r50k from 'gpt-tokenizer/encoding/r50k_base'
// Rank tables (id -> bytes) — the SAME modules the encoders already load,
// so referencing them adds no bundle cost. Each entry is either the token's
// text (valid-UTF-8 tokens) or a raw byte array (byte-fragment tokens). This
// is the only source of EXACT per-token bytes: the string decode API hides
// intra-character byte boundaries (a split emoji's bytes all surface on the
// completing token). Pinned by tests; an upstream shape change fails loudly.
import cl100kRanks from 'gpt-tokenizer/bpeRanks/cl100k_base'
import o200kRanks from 'gpt-tokenizer/bpeRanks/o200k_base'
import r50kRanks from 'gpt-tokenizer/bpeRanks/r50k_base'

/** The tokenizers shipped in v1. `gpt2` is tiktoken's `r50k_base`. */
export type EncodingName = 'gpt2' | 'cl100k' | 'o200k'

const encoders = {
  gpt2: r50k, // GPT-2 uses the r50k_base vocabulary (50,257 tokens)
  cl100k, // GPT-3.5 / GPT-4
  o200k, // GPT-4o
} as const

const ranks: Record<EncodingName, readonly (string | number[])[]> = {
  gpt2: r50kRanks,
  cl100k: cl100kRanks,
  o200k: o200kRanks,
}

const utf8 = new TextEncoder()

/** Exact byte sequence backing a single token id in the given encoding. */
function tokenBytes(id: number, encoding: EncodingName): number[] {
  const entry = ranks[encoding][id]
  if (entry === undefined) return [] // special tokens live outside the rank table
  return typeof entry === 'string' ? [...utf8.encode(entry)] : entry.slice()
}

export interface Token {
  /** Vocabulary id of the token. */
  id: number
  /**
   * Decoded text for this token. Empty string when the token is a partial
   * UTF-8 byte sequence whose character completes on a later token — the
   * bytes still round-trip when all token texts are concatenated.
   */
  text: string
  /** Exact UTF-8 bytes this token contributes (non-empty even for partials). */
  bytes: number[]
}

/** Tokenize `text` with the given encoding, returning per-token id, text, bytes. */
export function tokenize(text: string, encoding: EncodingName): Token[] {
  const enc = encoders[encoding]
  const ids = enc.encode(text)
  const pieces = [...enc.decodeGenerator(ids)]
  return ids.map((id, i) => ({
    id,
    text: pieces[i] ?? '',
    bytes: tokenBytes(id, encoding),
  }))
}

/** Count tokens without materializing per-token text. */
export function countTokens(text: string, encoding: EncodingName): number {
  return encoders[encoding].encode(text).length
}
