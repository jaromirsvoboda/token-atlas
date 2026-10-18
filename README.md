# token-atlas

An interactive, Distill-style web explainer about how large language models tokenize text.

## Overview
`token-atlas` explains what tokens are, where they come from (BPE training), how different models see the same text, why non-English languages cost more, and what causes famous "anomalous tokens" (like ` SolidGoldMagikarp`). The goal is to provide developers with practical token-economic literacy (understanding API costs and context-window consumption) through a beautiful interactive essay.

*Related: [minbpe issue #11](https://github.com/karpathy/minbpe/issues/11), “Steal token visualisation code” (open since February 2024), suggests showing BPE’s intermediate steps visually; the merge animation in §3 is one answer to that suggestion.*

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
- "Language Model Tokenizers Introduce Unfairness Between Languages", Petrov et al., arXiv:2305.15425 (2023).
- "Do All Languages Cost the Same?", Ahia et al., arXiv:2305.13707 (2023).
- "The Token Tax: Systematic Bias in Multilingual Tokenization", Lundin et al., arXiv:2509.05486 (2025).

Further reading (not cited in the essay):
- "Tokenization efficiency of current foundational large language models for the Ukrainian language", Maksymenko & Turuta, Frontiers in AI (2025).
- "The Script Tax: Measuring Tokenization-Driven Efficiency and Latency Disparities in Multilingual Language Models", Dixit & Dixit, arXiv:2602.11174 (2026).

## License
MIT
