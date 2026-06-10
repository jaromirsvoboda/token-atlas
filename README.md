# token-atlas

An interactive, Distill-style web explainer about how large language models tokenize text.

## Overview
`token-atlas` explains what tokens are, where they come from (BPE training), how different models see the same text, why non-English languages cost more, and what causes famous "anomalous tokens" (like ` SolidGoldMagikarp`). The goal is to provide developers with practical token-economic literacy (understanding API costs and context-window consumption) through a beautiful interactive essay.

*Note: This project serves as the interactive visualization companion requested in **[Karpathy's minbpe issue #11](https://github.com/karpathy/minbpe/issues/11)**.*

## Running Locally

There is NO backend. All tokenizers and visualizers run 100% locally in your browser.

```bash
npm install
npm run dev      # start local dev server
npm run build    # build for production
npm run check    # type checking
npm run test     # run test suite
```

## Academic References
The multilingual tokenization tax section relies on findings from:
- "The Script Tax: Measuring Tokenization-Driven Efficiency and Latency Disparities in Multilingual Language Models" — Dixit & Dixit, arXiv:2602.11174 (2026).
- "Tokenization efficiency for the Ukrainian language" — Frontiers 2025.
- "Language Model Tokenizers Introduce Unfairness Between Languages" — arXiv:2305.15425 (2023).

## License
MIT
