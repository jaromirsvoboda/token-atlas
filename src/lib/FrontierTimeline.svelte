<script lang="ts">
  // The arc from word→subword→byte→learned-chunking. Every milestone is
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
      what: 'Byte-pair encoding is invented to compress text by repeatedly fusing the most frequent adjacent pair, decades before anyone applies it to language models.',
      cite: 'Gage, The C Users Journal',
      url: 'https://en.wikipedia.org/wiki/Byte_pair_encoding',
    },
    {
      year: '2016',
      title: 'BPE repurposed for translation',
      what: 'Sennrich, Haddow & Birch use BPE to build subword vocabularies for neural machine translation, solving its rare-word problem. BPE becomes the most widely used subword method. (Google’s WordPiece, built for voice search in 2012, came earlier.)',
      cite: 'Sennrich et al., ACL 2016 · arXiv:1508.07909',
      url: 'https://arxiv.org/abs/1508.07909',
    },
    {
      year: '2018',
      title: 'Unigram LM + SentencePiece',
      what: 'Kudo’s Unigram model scores whole segmentations probabilistically (and enables subword regularization); SentencePiece trains directly from raw text with no pre-tokenization, in Unigram or BPE mode. T5 uses SentencePiece in Unigram mode; the Llama 1/2 line uses it in BPE mode.',
      cite: 'Kudo 2018 (arXiv:1804.10959); Kudo & Richardson 2018 (arXiv:1808.06226); T5 Unigram: google-t5/t5-small spiece.model (model_type UNIGRAM)',
      url: 'https://arxiv.org/abs/1804.10959',
    },
    {
      year: '2019',
      title: 'Byte-level BPE in GPT-2',
      what: 'GPT-2 runs BPE over the 256 raw bytes instead of characters, so every possible string is encodable without [UNK]. This becomes the template for cl100k, o200k and Llama 3.',
      cite: 'Radford et al., OpenAI',
      url: 'https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf',
    },
    {
      year: '2021',
      title: 'Tokenizer-free models',
      what: 'CANINE and ByT5 drop the vocabulary entirely and operate on characters or bytes. This makes them language-agnostic at the cost of much longer sequences.',
      cite: 'ByT5 (arXiv:2105.13626); CANINE (arXiv:2103.06874)',
      url: 'https://arxiv.org/abs/2105.13626',
    },
    {
      year: '2023',
      title: 'MEGABYTE: million-byte sequences',
      what: 'A multiscale, patchified transformer makes byte-level modeling of very long sequences practical: evidence that tokenizer-free models can be competitive.',
      cite: 'Yu et al., NeurIPS 2023 · arXiv:2305.07185',
      url: 'https://arxiv.org/abs/2305.07185',
    },
    {
      year: '2024',
      title: 'o200k and the Byte Latent Transformer',
      what: 'GPT-4o ships o200k (~200k vocab, far better at non-English). The same year, Meta’s BLT learns to group bytes into dynamic “patches” by entropy, matching Llama 3’s quality at equal training compute while using up to 50% fewer FLOPs at inference, with no fixed tokenizer.',
      cite: 'BLT, Meta 2024 · arXiv:2412.09871',
      url: 'https://arxiv.org/abs/2412.09871',
    },
    {
      year: '2025',
      title: 'H-Net: learned chunking',
      what: 'Dynamic chunking learns where to split raw bytes end-to-end, beating tokenized pipelines most on hard cases (Chinese, code, DNA). One of the strongest signs yet that the tokenizer might dissolve into the model.',
      cite: 'Hwang, Wang & Gu 2025 · arXiv:2507.07955',
      url: 'https://arxiv.org/abs/2507.07955',
    },
    {
      year: '2025',
      title: 'Bolmo: byte-level models from subword ones',
      what: 'Ai2 converts existing subword models into fully open byte-level models with little extra training, and they approach the capabilities of the subword originals. The tokenizer becomes something a model can be retrained out of.',
      cite: 'Minixhofer et al. 2025 · arXiv:2512.15586',
      url: 'https://arxiv.org/abs/2512.15586',
    },
  ]

  let selected = $state(0)

  function onTabKeydown(event: KeyboardEvent, index: number) {
    const next = event.key === 'ArrowRight' ? (index + 1) % TIMELINE.length
      : event.key === 'ArrowLeft' ? (index - 1 + TIMELINE.length) % TIMELINE.length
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
    The arc runs from compression trick to learned, tokenizer-free chunking:
  </p>

  <div class="track" role="tablist" aria-label="Tokenizer milestones">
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
        <span class="yr">{m.year}</span>
      </button>
    {/each}
  </div>

  <div class="card" id="milestone-panel" role="tabpanel" aria-labelledby={`milestone-tab-${selected}`} tabindex="0" data-testid="milestone-detail">
    <h3>{TIMELINE[selected].year} · {TIMELINE[selected].title}</h3>
    <p>{TIMELINE[selected].what}</p>
    <p class="cite muted">
      <a href={TIMELINE[selected].url} target="_blank" rel="noreferrer">{TIMELINE[selected].cite}</a>
    </p>
  </div>
</div>

<style>
  .timeline p {
    line-height: 1.6;
  }
  .track {
    display: grid;
    grid-template-columns: repeat(8, minmax(0, 1fr));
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
      grid-template-columns: repeat(4, minmax(0, 1fr));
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
    border-left: 3px solid var(--rust);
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
