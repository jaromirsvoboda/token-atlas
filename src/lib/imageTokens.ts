// Input-token cost of one image, ported from the rules validated in
// research/editorial/image-token-rules-2026-12-11/img_tokens.py (every worked
// example in the providers' docs reproduces). Pure functions, no network.

const ceil = Math.ceil

// Python's round() takes exact halves to the even neighbour; Math.round takes
// them up. The Claude resize rounds m / ar, so we keep Python's rule to stay
// identical to the validated script (it makes no difference to the figure's
// four images, but it costs one line).
function roundHalfEven(x: number): number {
  const f = Math.floor(x)
  const d = x - f
  if (d < 0.5) return f
  if (d > 0.5) return f + 1
  return f % 2 === 0 ? f : f + 1
}

export type ClaudeTier = 'high' | 'standard'
export interface ClaudeImage { tokens: number; width: number; height: number }

const claudeTok = (w: number, h: number) => ceil(w / 28) * ceil(h / 28)

// Largest size with the image's aspect ratio that fits both caps, found by
// binary search on the long edge; the long edge is the width (tall images are
// solved transposed).
function claudeSize(w: number, h: number, maxEdge: number, maxTokens: number): [number, number] {
  const fits = (a: number, b: number) => ceil(a / 28) * 28 <= maxEdge && ceil(b / 28) * 28 <= maxEdge && claudeTok(a, b) <= maxTokens
  if (fits(w, h)) return [w, h]
  if (h > w) {
    const [rh, rw] = claudeSize(h, w, maxEdge, maxTokens)
    return [rw, rh]
  }
  const ar = w / h
  let lo = 1, hi = w
  while (lo + 1 < hi) {
    const m = Math.floor((lo + hi) / 2)
    if (fits(m, Math.max(roundHalfEven(m / ar), 1))) lo = m
    else hi = m
  }
  return [lo, Math.max(roundHalfEven(lo / ar), 1)]
}

export function claudeTokens(w: number, h: number, tier: ClaudeTier): ClaudeImage {
  const [maxEdge, maxTokens] = tier === 'high' ? [2576, 4784] : [1568, 1568]
  const [width, height] = claudeSize(w, h, maxEdge, maxTokens)
  return { tokens: claudeTok(width, height), width, height }
}

export type OpenAiDetail = 'high' | 'original' | 'low'

const PATCH = 32
const MULTIPLIER = 1.2
const MAX_DIM = 65535
const MAX_PATCHES = 30000

// gpt-6-astra family: 32 px patches, tokens = ceil(patches x 1.2). `high`
// shrinks to a 2,500-patch budget, `original` has none (and refuses above
// 30,000 patches: null), `low` fits within 512 x 512.
export function openaiTokens(w: number, h: number, detail: OpenAiDetail): number | null {
  const maxDim = detail === 'low' ? 512 : MAX_DIM
  const budget = detail === 'high' ? 2500 : 0
  const sc = Math.min(1, maxDim / Math.max(w, h))
  let W = w * sc, H = h * sc
  if (sc < 1) { W = Math.floor(W); H = Math.floor(H) }
  let patches = ceil(W / PATCH) * ceil(H / PATCH)
  if (budget && patches > budget) {
    const sf = Math.sqrt((PATCH ** 2 * budget) / (W * H))
    const adj = sf * Math.min(Math.floor((W * sf) / PATCH) / ((W * sf) / PATCH), Math.floor((H * sf) / PATCH) / ((H * sf) / PATCH))
    W = Math.floor(W * adj)
    H = Math.floor(H * adj)
    patches = ceil(W / PATCH) * ceil(H / PATCH)
  }
  if (patches > MAX_PATCHES) return null
  return ceil(patches * MULTIPLIER - 1e-9)
}

// Gemini 4 charges a flat amount per image at the default media resolution.
export const GEMINI_DEFAULT_TOKENS = 1120
