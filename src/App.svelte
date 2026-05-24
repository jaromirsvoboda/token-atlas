<script lang="ts">
  import StrawberryHook from './lib/StrawberryHook.svelte'
  import SpellItOut from './lib/SpellItOut.svelte'
  import WhatIsAToken from './lib/WhatIsAToken.svelte'
  import BpeAnimation from './lib/BpeAnimation.svelte'
  import FourAlgorithms from './lib/FourAlgorithms.svelte'
  import TokenizerComparison from './lib/TokenizerComparison.svelte'
  import NumberTokens from './lib/NumberTokens.svelte'
  import TokenizerInternals from './lib/TokenizerInternals.svelte'
  import RegexPlayground from './lib/RegexPlayground.svelte'
  import VocabTradeoff from './lib/VocabTradeoff.svelte'
  import MultilingualTax from './lib/MultilingualTax.svelte'
  import GlitchTokens from './lib/GlitchTokens.svelte'
  import CostCalculator from './lib/CostCalculator.svelte'
  import StructuredTax from './lib/StructuredTax.svelte'
  import CachingSimulator from './lib/CachingSimulator.svelte'
  import ByteVsSubword from './lib/ByteVsSubword.svelte'
  import FrontierTimeline from './lib/FrontierTimeline.svelte'
  import Plate from './lib/Plate.svelte'
  import Credits from './lib/Credits.svelte'
</script>

<main class="atlas">
  <header class="masthead">
    <img
      class="compass"
      src="/imagery/compass-rose-1607.svg"
      alt=""
      aria-hidden="true"
      width="56"
      height="56"
    />
    <h1>Token Atlas</h1>
    <p class="subtitle">An interactive map of how language models read text.</p>
  </header>

  <article>
    <section id="strawberry" data-testid="section-strawberry">
      <h2>1 · The Strawberry</h2>
      <p class="lede">
        Why can’t a frontier model count the R’s in “strawberry”? Because it
        doesn’t see the letters by default; it sees tokens.
      </p>
      <StrawberryHook />
      <SpellItOut />
    </section>

    <section id="what-is-a-token" data-testid="section-what">
      <h2>2 · What Is a Token?</h2>
      <p class="lede">
        Not a letter, not a word: a chunk the tokenizer learned. Underneath, all
        of it is just bytes.
      </p>
      <WhatIsAToken />
    </section>

    <section id="bpe" data-testid="section-bpe">
      <h2>3 · Where Tokens Come From</h2>
      <p class="lede">
        Tokens aren’t designed; they’re <em>learned</em>. Byte-pair encoding
        starts from the smallest units (characters here, raw bytes in real GPT
        tokenizers; see §2) and repeatedly fuses the most frequent adjacent
        pair. Scrub through it building a vocabulary from scratch.
      </p>
      <Plate
        mode="hero"
        src="/imagery/amman-buchdrucker.webp"
        alt="Sixteenth-century woodcut of a printer in his workshop selecting individual metal letters from a type case and assembling them on a composing stick."
        caption="The compositor builds words letter by letter from a tray of metal type, much as a tokenizer learns to merge bytes into ever-larger subword units."
        credit="Jost Amman, Der Buchdrucker (1568), from Das Ständebuch. Public domain."
        width={600}
        height={702}
      />
      <BpeAnimation />
      <FourAlgorithms />
    </section>

    <section id="comparison" data-testid="section-comparison">
      <h2>4 · The Same Text, Four Mapmakers</h2>
      <p class="lede">
        GPT-2, GPT-4, GPT-4o and Llama 3 carve the same string into different
        pieces. Watch the token counts diverge, especially on numbers and
        non-English text.
      </p>
      <TokenizerComparison />
      <NumberTokens />
    </section>

    <section id="internals" data-testid="section-internals">
      <h2>5 · Under the Hood: Why the Counts Differ</h2>
      <p class="lede">
        Two tokenizers from the same lab can split the same text very
        differently. The reason is mostly the vocabulary, and what happens to
        characters it never learned.
      </p>
      <TokenizerInternals />
      <RegexPlayground />
      <VocabTradeoff />
    </section>

    <section id="multilingual" data-testid="section-multilingual">
      <h2>6 · The Multilingual Tax</h2>
      <p class="lede">
        The same sentence costs far more tokens in some languages than others:
        a hidden surcharge on non-English text, in both money and context.
      </p>
      <MultilingualTax />
    </section>

    <section id="anomalous" data-testid="section-anomalous">
      <h2>7 · Terra Incognita: Glitch Tokens</h2>
      <p class="lede">
        Every map has a ragged edge. Some tokens were learned by the tokenizer
        but never trained into the model, and the model cannot read its own
        alphabet there.
      </p>
      <Plate
        mode="hero"
        src="/imagery/lenox-dragons.webp"
        alt="Detail of the Hunt-Lenox Globe (c. 1510) showing the inscription HC SVNT DRACONES (“here be dragons”) along the eastern coast of Asia."
        caption="The Hunt-Lenox Globe (c. 1510): the only surviving historical map known to bear the literal inscription HC SVNT DRACONES at the edge of the known world."
        credit="NYPL Rare Book Division. CC0."
        width={365}
        height={253}
      />
      <GlitchTokens />
      <Plate
        mode="ornament"
        src="/imagery/carta-marina-serpent.jpeg"
        alt="Sea serpent illustrated on Olaus Magnus’s Carta Marina (1539)."
      />
    </section>

    <section id="cost" data-testid="section-cost">
      <h2>8 · What It Costs You</h2>
      <p class="lede">
        Tokens are the unit of the bill. The same text, priced across models.
        The gap between them is enormous.
      </p>
      <CostCalculator />
      <StructuredTax />
      <CachingSimulator />
    </section>

    <section id="frontier" data-testid="section-frontier">
      <h2>9 · Is Tokenization on Its Way Out?</h2>
      <p class="lede">
        Tokenization is a compression trick, not a law of nature. A wave of
        “tokenizer-free” models reads raw bytes instead. So why do we still
        tokenize?
      </p>
      <FrontierTimeline />
      <ByteVsSubword />
    </section>

    <Credits />
  </article>
</main>
