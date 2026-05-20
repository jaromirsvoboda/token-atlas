// Core tokenization: a thin, encoding-agnostic wrapper over the local,
// open tokenizer lookup tables. NO API calls — tokenizers are not models;
// this is a pure local function (see DESIGN.md §2).
//
// Lazy-loaded: each encoding's encoder + rank table (~1.6 MB gzipped for all
// three) is pulled in via dynamic import() the first time it is used, so Vite
// code-splits them into separate chunks and the initial page load only pays
// for the encodings it actually touches. Results are cached after first load.

/** The tokenizers shipped in v1. `gpt2` is tiktoken's `r50k_base`. */
export type EncodingName = 'gpt2' | 'cl100k' | 'o200k'

/** Minimal structural view of gpt-tokenizer's encoding object that we use. */
interface Encoder {
  encode(text: string): number[]
  decodeGenerator(tokens: Iterable<number>): Generator<string, void, void>
}

/** id -> bytes table: each entry is the token's text or a raw byte array. */
type RankTable = readonly (string | number[])[]

interface Loaded {
  encoder: Encoder
  ranks: RankTable
}

// Dynamic importers — each is its own async boundary, so Vite emits one lazy
// chunk per encoding (the encoder module already pulls in its rank table).
const loaders: Record<EncodingName, () => Promise<Loaded>> = {
  gpt2: async () => ({
    encoder: (await import('gpt-tokenizer/encoding/r50k_base')).default,
    ranks: (await import('gpt-tokenizer/bpeRanks/r50k_base')).default,
  }),
  cl100k: async () => ({
    encoder: (await import('gpt-tokenizer/encoding/cl100k_base')).default,
    ranks: (await import('gpt-tokenizer/bpeRanks/cl100k_base')).default,
  }),
  o200k: async () => ({
    encoder: (await import('gpt-tokenizer/encoding/o200k_base')).default,
    ranks: (await import('gpt-tokenizer/bpeRanks/o200k_base')).default,
  }),
}

const cache = new Map<EncodingName, Loaded>()
const inflight = new Map<EncodingName, Promise<Loaded>>()

function ensure(name: EncodingName): Promise<Loaded> {
  const cached = cache.get(name)
  if (cached) return Promise.resolve(cached)
  let pending = inflight.get(name)
  if (!pending) {
    pending = loaders[name]().then((loaded) => {
      cache.set(name, loaded)
      inflight.delete(name)
      return loaded
    })
    inflight.set(name, pending)
  }
  return pending
}

/** Preload an encoding's tables (e.g. on tab hover) so later calls are instant. */
export function loadEncoding(name: EncodingName): Promise<void> {
  return ensure(name).then(() => undefined)
}

/** Whether an encoding's tables are already loaded (a sync call would be instant). */
export function isEncodingLoaded(name: EncodingName): boolean {
  return cache.has(name)
}

const utf8 = new TextEncoder()

/** Exact byte sequence backing a single token id, from the rank table. */
function tokenBytes(id: number, ranks: RankTable): number[] {
  const entry = ranks[id]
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
export async function tokenize(
  text: string,
  encoding: EncodingName,
): Promise<Token[]> {
  const { encoder, ranks } = await ensure(encoding)
  const ids = encoder.encode(text)
  const pieces = [...encoder.decodeGenerator(ids)]
  return ids.map((id, i) => ({
    id,
    text: pieces[i] ?? '',
    bytes: tokenBytes(id, ranks),
  }))
}

/** Count tokens without materializing per-token text. */
export async function countTokens(
  text: string,
  encoding: EncodingName,
): Promise<number> {
  const { encoder } = await ensure(encoding)
  return encoder.encode(text).length
}
