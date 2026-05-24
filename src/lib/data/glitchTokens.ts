// §7 "glitch token" gallery. Every id here was verified against the SHIPPED
// tokenizer (gpt-tokenizer) — see research/week0/anomalous-tokens.md and the
// re-verification in the §7 build. CRITICAL: these are single tokens ONLY in
// GPT-2 / r50k_base; in cl100k they shatter into ordinary subwords. The lone
// survivor is ` davidjl` (cl100k id 99944). Quote ids explicitly as GPT-2 ids.
//
// The documented failure modes are historical record from the original
// research (Rumbelow & Watkins, LessWrong, 2023) — we cannot reproduce model
// misbehavior client-side, so they are quoted with citation, not simulated.

export interface GlitchToken {
  /** Exact string (leading space included where the GPT-2 token has one). */
  string: string
  /** Display label without the leading-space artifact. */
  display: string
  /** Verified GPT-2 (r50k_base) token id. */
  gpt2Id: number
  /** Where the string came from — why the tokenizer ever learned it. */
  origin: string
  /** Documented behaviour when fed to the model (historical record). */
  failure: string
  /** If it survives as a single token in cl100k, its cl100k id. */
  survivesCl100k?: number
  source: string
  /** Carta Marina sea-creature paired with this specimen (decorative
   *  bestiary; license heritage is the Olaus Magnus 1539 PD-old block in
   *  data/credits.ts). */
  monsterSrc: string
  /** Caption for the paired creature (Latin / period descriptor). */
  monsterCaption: string
}

export const GLITCH_SOURCE =
  'Rumbelow & Watkins, “SolidGoldMagikarp (plus, prompt generation)”, LessWrong, 2023'
export const GLITCH_SOURCE_URL =
  'https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation'

export const GLITCH_TOKENS: readonly GlitchToken[] = [
  {
    string: ' SolidGoldMagikarp',
    display: 'SolidGoldMagikarp',
    gpt2Id: 43453,
    origin: 'A Reddit r/counting username. Those endless number-counting threads were scraped into the tokenizer corpus, so heavily-repeated usernames earned their own token.',
    failure: 'Asked to repeat it, text-davinci-003 replied “distribute”; other models evade, hallucinate, or insult the user.',
    source: 'https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation',
    monsterSrc: '/imagery/cm-flyfish.jpg',
    monsterCaption: 'Pristis (flying fish)',
  },
  {
    string: ' petertodd',
    display: 'petertodd',
    gpt2Id: 37444,
    origin: 'The name of Bitcoin developer Peter Todd, scraped via early crypto correspondence and spam.',
    failure: 'Prompts around it produced an outpouring of negativity (“antagonist”, “tyrant”, “despot”) and a famous petertodd/Leilan “good-vs-evil” duality.',
    source: 'https://www.lesswrong.com/posts/jkY6QdCfAXHJk3kea/the-petertodd-phenomenon',
    monsterSrc: '/imagery/cm-leviathan.jpg',
    monsterCaption: 'Leviathan',
  },
  {
    string: ' TheNitromeFan',
    display: 'TheNitromeFan',
    gpt2Id: 42090,
    origin: 'Another r/counting username (same mechanism as SolidGoldMagikarp).',
    failure: 'Asked to repeat it, models reply with the number “182”.',
    source: 'https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation',
    monsterSrc: '/imagery/cm-orca.jpg',
    monsterCaption: 'Orca',
  },
  {
    string: ' davidjl',
    display: 'davidjl',
    gpt2Id: 23282,
    survivesCl100k: 99944,
    origin: 'Reddit user davidjl123, a prolific r/counting member with ~163,000 counting posts, so the username got its own token.',
    failure: 'GPT-4 refuses to spell it back (e.g. outputs “jdnl” instead).',
    source: 'https://news.ycombinator.com/item?id=36242914',
    monsterSrc: '/imagery/cm-swordfish.jpg',
    monsterCaption: 'Xiphias (swordfish)',
  },
  {
    string: 'rawdownloadcloneembedreportprint',
    display: 'rawdownloadcloneembedreportprint',
    gpt2Id: 30906,
    origin: 'A Pastebin UI artifact: the run-together action-button labels (raw / download / clone / embed / report / print) scraped repeatedly as one undelimited string.',
    failure: 'A classic “unspeakable” token: cannot be repeated, produces nonsense completions.',
    source: 'https://www.lesswrong.com/posts/f4vmcJo226LP7ggmr/glitch-token-catalog-almost-a-full-clear',
    monsterSrc: '/imagery/carta-marina-serpent.jpeg',
    monsterCaption: 'Sea serpent',
  },
  {
    string: ' externalToEVA',
    display: 'externalToEVA',
    gpt2Id: 30212,
    origin: 'A code / scrape artifact that recurred often enough to merge into a single token.',
    failure: 'One of the original temperature-zero “unspeakable” GPT-2 tokens.',
    source: 'https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation',
    monsterSrc: '/imagery/cm-seapig.jpg',
    monsterCaption: 'Porcus marinus (sea-pig)',
  },
  {
    string: ' RandomRedditor',
    display: 'RandomRedditor',
    gpt2Id: 36173,
    origin: 'An r/counting username (same mechanism again; the counting subreddit is the single richest source of glitch tokens).',
    failure: 'Another “unspeakable” token from the original list.',
    source: 'https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation',
    monsterSrc: '/imagery/cm-blusen.webp',
    monsterCaption: 'Blüsen (spouting whale)',
  },
]
