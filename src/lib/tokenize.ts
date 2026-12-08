// Core tokenization: a thin, encoding-agnostic wrapper over the local,
// open tokenizer lookup tables. NO API calls — tokenizers are not models;
// this is a pure local function (see DESIGN.md §2).
//
// Lazy-loaded: each tokenizer's tables are pulled in via dynamic import() the
// first time it is used, so Vite code-splits them into separate chunks and the
// initial page load only pays for the encodings it touches (cached after load).
//
// Unified shape: every loader exposes encode() + bytesOf(id) (exact bytes for a
// token). Each token is decoded on its own so byte fragments stay visible.

/** The tokenizers shipped in v1. `gpt2` is tiktoken's `r50k_base`. */
export type EncodingName = 'gpt2' | 'cl100k' | 'o200k' | 'llama3'

/** A loaded tokenizer: how to encode text and how to get a token's exact bytes. */
interface Loaded {
  encode(text: string): number[]
  bytesOf(id: number): number[]
}

const utf8 = new TextEncoder()

// --- tiktoken family (gpt-tokenizer): id -> bytes via the rank table, whose
// entries are either the token's text or a raw byte array. ---
type RankTable = readonly (string | number[])[]

// Text a reader types is never a control sequence: "<|endoftext|>" is encoded
// as the characters it is made of, as tiktoken does with disallowed_special=().
// gpt-tokenizer's default throws on it instead.
const AS_PLAIN_TEXT = { disallowedSpecial: new Set<string>() }

async function tiktokenLoaded(
  importEncoder: () => Promise<{
    default: { encode(t: string, o?: { disallowedSpecial?: Set<string> }): number[] }
  }>,
  importRanks: () => Promise<{ default: RankTable }>,
): Promise<Loaded> {
  const [{ default: encoder }, { default: ranks }] = await Promise.all([
    importEncoder(),
    importRanks(),
  ])
  return {
    encode: (text) => encoder.encode(text, AS_PLAIN_TEXT),
    bytesOf: (id) => {
      const entry = ranks[id]
      if (entry === undefined) return [] // special tokens are outside the table
      return typeof entry === 'string' ? [...utf8.encode(entry)] : entry.slice()
    },
  }
}

// --- LLaMA-3 (llama3-tokenizer-js): vocabById holds the GPT-2-style
// byte->unicode-remapped string; invert that mapping to recover real bytes. ---
const UNICODE_TO_BYTE: ReadonlyMap<string, number> = (() => {
  const bs: number[] = []
  const range = (a: string, b: string) => {
    for (let i = a.codePointAt(0)!; i <= b.codePointAt(0)!; i++) bs.push(i)
  }
  range('!', '~')
  range('¡', '¬')
  range('®', 'ÿ')
  const cs = [...bs]
  let n = 0
  for (let b = 0; b < 256; b++) {
    if (!bs.includes(b)) {
      bs.push(b)
      cs.push(256 + n++)
    }
  }
  const inv = new Map<string, number>()
  bs.forEach((b, i) => inv.set(String.fromCodePoint(cs[i]), b))
  return inv
})()

async function llamaLoaded(): Promise<Loaded> {
  const llama = (await import('llama3-tokenizer-js')).default
  return {
    // bos/eos are sentinels, not part of the text — exclude them.
    encode: (text) => llama.encode(text, { bos: false, eos: false }),
    bytesOf: (id) => {
      const remapped = llama.vocabById[id]
      if (remapped === undefined) return []
      return [...remapped].map((ch) => UNICODE_TO_BYTE.get(ch) ?? 0)
    },
  }
}

const loaders: Record<EncodingName, () => Promise<Loaded>> = {
  gpt2: () =>
    tiktokenLoaded(
      () => import('gpt-tokenizer/encoding/r50k_base'),
      () => import('gpt-tokenizer/bpeRanks/r50k_base'),
    ),
  cl100k: () =>
    tiktokenLoaded(
      () => import('gpt-tokenizer/encoding/cl100k_base'),
      () => import('gpt-tokenizer/bpeRanks/cl100k_base'),
    ),
  o200k: () =>
    tiktokenLoaded(
      () => import('gpt-tokenizer/encoding/o200k_base'),
      () => import('gpt-tokenizer/bpeRanks/o200k_base'),
    ),
  llama3: () => llamaLoaded(),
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
      return loaded
    }).finally(() => {
      inflight.delete(name)
    })
    inflight.set(name, pending)
  }
  return pending
}

/** Preload a tokenizer's tables (e.g. on tab hover) so later calls are instant. */
export function loadEncoding(name: EncodingName): Promise<void> {
  return ensure(name).then(() => undefined)
}

/** Whether a tokenizer's tables are already loaded (a call would be instant). */
export function isEncodingLoaded(name: EncodingName): boolean {
  return cache.has(name)
}

export interface Token {
  /** Vocabulary id of the token. */
  id: number
  /**
   * Decoded text for this token. Empty string when its own bytes are not a
   * complete UTF-8 sequence. Join the bytes to reconstruct the source text.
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
  const { encode, bytesOf } = await ensure(encoding)
  const ids = encode(text)
  const decoder = new TextDecoder('utf-8', { fatal: true })
  return ids.map((id) => {
    const bytes = bytesOf(id)
    let piece = ''
    try {
      piece = decoder.decode(Uint8Array.from(bytes))
    } catch {
      // A byte-fallback fragment cannot be displayed as a complete glyph.
    }
    return { id, text: piece, bytes }
  })
}

/** Count tokens without materializing per-token text. */
export async function countTokens(
  text: string,
  encoding: EncodingName,
): Promise<number> {
  const { encode } = await ensure(encoding)
  return encode(text).length
}
