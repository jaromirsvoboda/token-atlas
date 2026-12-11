// The chat meter's math (§8): every turn resends the whole history, so the
// billed input grows with the square of the turn count. Pure functions; the
// rates come from a ModelPrice row (data/pricing.ts).
import { minimumCacheTokens } from './cost'
import type { ModelPrice } from './data/pricing'

/** The conversation's shape: S system-prompt tokens, U per user message, R per reply. */
export interface ChatShape {
  S: number
  U: number
  R: number
}

/** The widget defaults and the turn range. */
export const DEFAULT_CHAT: ChatShape = { S: 1000, U: 300, R: 700 }
export const DEFAULT_TURNS = 40
export const MIN_TURNS = 1
export const MAX_TURNS = 200

/** Input tokens sent on turn t (t = 1..T): system prompt, whole history, new message. */
export function prompt(c: ChatShape, t: number): number {
  return c.S + (t - 1) * (c.U + c.R) + c.U
}

/** Tokens in the chat after T turns: system prompt plus every exchange. */
export function chatLength(c: ChatShape, T: number): number {
  return c.S + T * (c.U + c.R)
}

/** Input tokens billed over T turns: the sum of every turn's prompt, in closed form. */
export function billedInput(c: ChatShape, T: number): number {
  return T * (c.S + c.U) + ((c.U + c.R) * T * (T - 1)) / 2
}

/** The whole chat priced as if nothing were cached. */
export function costNoCache(m: ModelPrice, c: ChatShape, T: number): number {
  return (billedInput(c, T) * m.inputPerM) / 1e6 + (T * c.R * m.outputPerM) / 1e6
}

/** Cost of turn t alone (its input plus its reply). Warm: later turns read the previous prompt from the cache and write only the new U+R. Cold (or turn 1, or the previous prompt too short to cache): the whole prompt is written to the cache, at plain input price when it is below the model's minimum, since nothing is cached then. */
export function turnCost(m: ModelPrice, c: ChatShape, t: number, warm: boolean): number {
  const min = minimumCacheTokens(m)
  const write = m.cacheWritePerM ?? m.inputPerM
  const whole = (n: number) => (n * (n >= min ? write : m.inputPerM)) / 1e6
  const input =
    warm && t > 1 && prompt(c, t - 1) >= min
      ? (prompt(c, t - 1) * (m.cachedInputPerM ?? m.inputPerM) + (c.U + c.R) * write) / 1e6
      : whole(prompt(c, t))
  return input + (c.R * m.outputPerM) / 1e6
}

/** The whole chat with a warm cache: the sum of the warm per-turn costs. */
export function costWarmCache(m: ModelPrice, c: ChatShape, T: number): number {
  let usd = 0
  for (let t = 1; t <= T; t++) usd += turnCost(m, c, t, true)
  return usd
}

/** Token count for an axis label: 832K, 20.2M (one decimal, no trailing .0). */
export function compactTokens(n: number): string {
  const f = (v: number) => String(Math.round(v * 10) / 10)
  if (n >= 1e9) return f(n / 1e9) + 'B'
  if (n >= 1e6) return f(n / 1e6) + 'M'
  if (n >= 1e3) return f(n / 1e3) + 'K'
  return String(Math.round(n))
}

/** Above this many tokens in one request, several models change rate or refuse. */
export const LONG_CONTEXT_TOKENS = 200_000
