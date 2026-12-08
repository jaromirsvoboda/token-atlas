<script lang="ts">
  // From BPE as compression to learned byte chunking. Every milestone is
  // sourced (see research/week0/expansion-research.md §3). arXiv IDs verified.
  interface Milestone {
    year: string
    title: string
    what: string
    cite: string
    url: string
  }

  const TIMELINE: Milestone[] = [
    {
      year: '1994',
      title: 'BPE as data compression',
      what: 'Philip Gage describes byte-pair encoding as a way to compress text: it repeatedly fuses the most frequent adjacent pair into a new symbol. Machine translation picks it up two decades later.',
      cite: 'Gage, The C Users Journal, 1994 (summary on Wikipedia)',
      url: 'https://en.wikipedia.org/wiki/Byte_pair_encoding',
    },
    {
      year: '2016',
      title: 'BPE repurposed for translation',
      what: 'Sennrich, Haddow & Birch use BPE to build subword vocabularies that let neural machine translation handle rare words. Google’s WordPiece, built for voice search in 2012, came earlier, but BPE becomes the most widely used subword method.',
      cite: 'Sennrich et al., ACL 2016 · arXiv:1508.07909',
      url: 'https://arxiv.org/abs/1508.07909',
    },
    {
      year: '2018',
      title: 'Unigram LM + SentencePiece',
      what: 'Kudo’s Unigram model scores whole segmentations by probability, so training can sample a different split of the same word on each pass (subword regularization). SentencePiece trains directly on raw text with no pre-tokenization, in Unigram or BPE mode. T5 uses it in Unigram mode, Llama 1 and 2 in BPE mode.',
      // T5's Unigram mode: google-t5/t5-small spiece.model (model_type UNIGRAM); kept in the claims ledger.
      cite: 'Kudo 2018 (arXiv:1804.10959); Kudo & Richardson 2018 (arXiv:1808.06226)',
      url: 'https://arxiv.org/abs/1804.10959',
    },
    {
      year: '2019',
      title: 'Byte-level BPE in GPT-2',
      what: 'GPT-2 runs BPE over the 256 possible byte values instead of characters (§2). cl100k, o200k and Llama 3 are built the same way.',
      cite: 'Radford et al., OpenAI',
      url: 'https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf',
    },
    {
      year: '2021',
      title: 'Pretrained tokenizer-free models',
      what: 'Six years after Gillick et al., CANINE reads characters and ByT5 reads bytes. Both are pretrained models with no vocabulary at all, which makes them language-agnostic, at the cost of much longer sequences.',
      cite: 'ByT5 (arXiv:2105.13626); CANINE (arXiv:2103.06874)',
      url: 'https://arxiv.org/abs/2105.13626',
    },
    {
      year: '2023',
      title: 'MEGABYTE: million-byte sequences',
      what: 'MEGABYTE is a multiscale transformer that reads bytes in patches. It handles sequences of over a million bytes and performs competitively with subword models.',
      cite: 'Yu et al., NeurIPS 2023 · arXiv:2305.07185',
      url: 'https://arxiv.org/abs/2305.07185',
    },
    {
      year: '2024',
      title: 'o200k and the Byte Latent Transformer',
      what: 'GPT-4o ships o200k, a vocabulary about twice the size of cl100k that cuts non-English text into far fewer tokens (in §7, Hindi drops from 5.5 times the English to 1.6). The same year, Meta’s Byte Latent Transformer drops the fixed tokenizer and groups bytes into patches sized by entropy. It matches Llama 3 at equal training compute and uses up to 50% less computation (FLOPs) at inference.',
      cite: 'BLT, Meta 2024 · arXiv:2412.09871',
      url: 'https://arxiv.org/abs/2412.09871',
    },
    {
      year: '2025',
      title: 'H-Net: learned chunking',
      what: 'H-Net learns where to split raw bytes into chunks as part of end-to-end training. Its lead over tokenized pipelines is widest where tokenization heuristics are weak: Chinese, code and DNA.',
      cite: 'Hwang, Wang & Gu 2025 · arXiv:2507.07955',
      url: 'https://arxiv.org/abs/2507.07955',
    },
    {
      year: '2025',
      title: 'Bolmo: byte-level models from subword ones',
      what: 'Ai2 converts existing subword models into fully open byte-level models with little extra training, and the converted models approach the capabilities of the subword originals.',
      cite: 'Minixhofer et al. 2025 · arXiv:2512.15586',
      url: 'https://arxiv.org/abs/2512.15586',
    },
  ]

  let selected = $state(0)

  function onTabKeydown(event: KeyboardEvent, index: number) {
    const next = event.key === 'ArrowRight' ? (index + 1) % TIMELINE.length
      : event.key === 'ArrowLeft' ? (index - 1 + TIMELINE.length) % TIMELINE.length
      : event.key === 'Home' ? 0
      : event.key === 'End' ? TIMELINE.length - 1
      : null
    if (next === null) return
    event.preventDefault()
    selected = next
    const tabs = (event.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    tabs?.[next]?.focus()
  }
</script>

<div class="timeline">
  <p>
    Nine milestones from 1994 to 2025; select a year to read one. The
    tokenizer-free entries start in 2021 with the first pretrained models,
    six years after the 2015 byte model named above.
  </p>

  <div class="track" role="tablist" aria-label="Tokenizer milestones" style="--n: {TIMELINE.length}">
    {#each TIMELINE as m, i (m.year + m.title)}
      <button
        type="button"
        role="tab"
        id={`milestone-tab-${i}`}
        aria-controls="milestone-panel"
        aria-selected={selected === i}
        tabindex={selected === i ? 0 : -1}
        class="node"
        class:active={selected === i}
        data-testid={`milestone-${i}`}
        onclick={() => (selected = i)}
        onkeydown={(event) => onTabKeydown(event, i)}
      >
        <span class="dot" aria-hidden="true"></span>
        <span class="yr">{m.year}</span><span class="sr-only">: {m.title}</span>
      </button>
    {/each}
  </div>

  <div class="card" id="milestone-panel" role="tabpanel" aria-labelledby={`milestone-tab-${selected}`} tabindex="0" data-testid="milestone-detail">
    <h3>{TIMELINE[selected].year} · {TIMELINE[selected].title}</h3>
    <p>{TIMELINE[selected].what}</p>
    <p class="cite muted">
      <a href={TIMELINE[selected].url} target="_blank" rel="noreferrer"
        >{TIMELINE[selected].cite}<span class="sr-only"> (opens in a new tab)</span></a
      >
    </p>
  </div>
</div>

<style>
  .timeline p {
    line-height: 1.6;
  }
  .track {
    display: grid;
    /* One column per milestone (--n), so the line of time never wraps. */
    grid-template-columns: repeat(var(--n, 9), minmax(0, 1fr));
    margin: 1.2rem 0;
    row-gap: 1rem;
  }
  .node {
    position: relative;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.3rem;
    background: transparent;
    border: none;
    border-top: 2px solid var(--line);
    color: var(--ink-soft);
    cursor: pointer;
    font: inherit;
    padding: 0.55rem 0.1rem 0.1rem;
  }
  .dot {
    position: absolute;
    top: -0.42rem;
    left: 50%;
    transform: translateX(-50%);
    width: 0.7rem;
    height: 0.7rem;
    border-radius: 50%;
    border: 2px solid var(--line);
    background: var(--parchment);
  }
  @media (max-width: 640px) {
    .track {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  .node.active .dot {
    background: var(--rust);
    border-color: var(--rust);
  }
  .yr {
    font-family: var(--display, serif);
    font-size: 0.85rem;
  }
  .node.active .yr {
    color: var(--ink);
    font-weight: 700;
  }
  .card {
    border: 1px solid var(--line);
    border-radius: 5px;
    padding: 0.8rem 1rem;
  }
  .card h3 {
    font-family: var(--display, serif);
    margin: 0 0 0.5rem;
  }
  .cite {
    font-size: 0.82rem;
  }
  .muted {
    color: var(--ink-soft);
  }
  a {
    color: var(--rust);
  }
</style>
