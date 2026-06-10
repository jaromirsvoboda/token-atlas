# token-atlas — TODO

The single source of truth for open work. (CLAUDE.md's "Current status" is the
snapshot; this is the action list.) Last updated 2026-06-10.

**State:** built (17 sections), tests green (191/191), production build clean.
**Not deployed yet — intentionally, "it's not finished."** Deploy target decided:
GitHub Pages (do NOT wire CI / deploy until the items below are done).

---

## Now — chosen focus (2026-06-10)

### 1. Token-embedding cloud — the one missing storyboard feature (DESIGN §6)
The spec's centerpiece for the anomalous-tokens section: a **2D UMAP cloud of
~50K tokens on a Canvas** — click a glitch token, see it stranded near the edge,
show its neighbors. **It does not exist** (no `<canvas>`, no scatter, no data).
- **BLOCKED by disk:** needs an offline precompute (GPT-2 embeddings → UMAP 2D
  coords + L2 norms → JSON) in Python (`umap-learn` + model download). The dev
  machine's disk is full (1.6 GB free), so the pipeline can't run yet. Either
  free space first, or build the Canvas viz against a small fixture while blocked.
- Pipeline notes already drafted: `research/week0/embedding-pipeline.md`.
- `GlitchTokens.svelte:23` already references "the centroid of the whole
  embedding cloud" — wire that prose to the real viz once it exists.

### 2. Prose / editorial polish
- Distill-quality narrative pass across the 17 sections: transitions/flow between
  sections, tightening, consistent voice. DESIGN §9 calls writing "load-bearing"
  (3–4 days budgeted).
- Keep `research/editorial/claims-ledger.md` updated for any fact-bearing edits.

### 3. Mobile / responsive pass
- Fix narrow-screen layout, **especially the multi-column comparison tables**
  (`TokenizerComparison`, `FourAlgorithms`) — DESIGN §9 flags 4-column mobile as
  a hazard (collapse to stacked or horizontal-scroll).
- Cross-browser sanity check.

---

## Before launch (deploy is on hold)
- **Do not deploy yet.** Target = GitHub Pages (decided 2026-06-10).
- When ready: set Vite `base: '/token-atlas/'` + add a GitHub Actions deploy
  workflow (none exists today).
- **Share-readiness:** `index.html` has a title + favicon but **no meta
  description and no Open Graph / Twitter card tags** — add those + an OG preview
  image before posting anywhere (first impression on HN/X is the social card).

---

## Smaller carried-over items
- `verify_tokens.py` is committed but **never executed** (`tiktoken` can't be
  pip-installed — disk full). Validate the anomalous-token IDs; can cross-check
  via the already-installed JS `gpt-tokenizer` without tiktoken/disk.
- README "Script Tax — Dixit & Dixit" citation: double-check the **second
  author** (search returned "Aradhya Dixit and one other author").
- **Claude Mythos** price ($25/$125) is low-confidence (secondary sources;
  provider page blocked automated fetch). The weekly pricing routine re-checks;
  confirm at GA.
- Pricing is volatile: the weekly routine (Mon 13:00 UTC) opens a GitHub issue on
  drift — address those when they appear.

---

## Environment blocker (not a token-atlas task, but gating #1 above)
Dev machine `/home` (btrfs; `/` and `/home` share one ~464 GB pool) is **100%
full, ~1.6 GB free.** Blocks the embedding precompute and any `pip install`, and
risks git-index corruption in the OneDrive vault. Biggest reclaimable space:
~201 GB of media in `~/GoogleDrive-local/Local`; another ~220 GB is unaccounted
and likely btrfs snapshots — quantify with `sudo btrfs filesystem usage /` and
`sudo snapper list`.
