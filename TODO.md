# token-atlas — TODO

The single source of truth for open work. (CLAUDE.md's "Current status" is the
snapshot; this is the action list.) Last updated 2026-06-11.

**State:** built (18 sections incl. §10 Field Guide + embedding cloud), tests
green, editor pass-8 findings fixed. **Not deployed yet — intentionally.**
Deploy target decided: GitHub Pages (do NOT wire CI / deploy until launch prep).

---

## Done 2026-06-11 (for context)

- Editor pass-8 fixes: em-dashes to zero (ceiling 0 + invariant), §1 lede
  reframed past-tense + SpellItOut explains why modern models pass the
  strawberry test, README citations corrected.
- Pricing: Mythos preview → **Claude Fable 5 GA $10/$50** (primary-source
  verified; Fable 5 = GA of Mythos, Mythos 5 = unrestricted SKU, same price).
  New guard test: PRICING_SOURCES date must match PRICING_VERIFIED.
- **Uniform pricing source decided:** LiteLLM cost map
  (`raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json`)
  as primary + OpenRouter `/api/v1/models` as cross-check. Caveats: treat
  LiteLLM `0`-price entries as "unknown"; Gemini tiers need `*_above_200k`
  fields. → NEXT: update the weekly drift routine to fetch these first.
- App.test §1 flake fixed (15s timeouts).
- New: AtlasNav (sticky section rail), shareable URL state (?text= / ?cost=),
  §10 Field Guide, §5 RegexPlayground behind a "side expedition" disclosure.
- **Embedding cloud SHIPPED**: precompute ran (disk was freed), artifacts in
  public/cloud/ (~800 KB), Canvas viz in §7 with per-specimen neighbors.
  NOTE the honest finding (ledger C-058): the "glitch tokens crowd the
  centroid" legend reproduces only partly on GPT-2 small; prose reports our
  own measurements.
- verify_tokens.py finally executed (.venv tiktoken): all IDs verified.

---

## Now

- **Visual QA pass on the new features** — run the app, check AtlasNav
  positioning, the embedding cloud rendering (50K points, dark mode too),
  Field Guide styling, the details-disclosure. Screenshot before/after.
- **Mobile / responsive pass** — narrow-screen layout, especially the
  4-column comparison and the new nav/cloud. (Carried over.)
- **Prose flow read-through** — the new §10 + reworked §1/§7 prose in
  context; transitions between all 18 components. (Carried over, reduced.)
- **Update the weekly pricing routine** (trig_01AFf8Fss4KNCnVhbBogM9yT) to
  fetch LiteLLM + OpenRouter first, falling back to provider pages.

## Before launch (deploy is on hold)

- GitHub Pages: Vite `base: '/token-atlas/'` + deploy workflow (none exists).
- OG / Twitter-card meta tags + preview image (index.html has none).
- Re-verify pricing within a day or two of launch (volatile; weekly routine
  helps but do a manual pass).
- HN post draft per DESIGN §11 (Tuesday 8-10am US Pacific; title with the
  cost hook).

## Smaller / parked

- Claude Fable 5 tokenizer: presumably inherits the Opus 4.7+ tokenizer
  (Anthropic's pricing-page note covers "Opus 4.7 and later"); not separately
  confirmed for Fable — re-check when Anthropic documents it.
- Embedding-cloud niceties (optional): hover-nearest-token lookup, zoom,
  draw the projected centroid marker.
- `.venv/` is local-only (gitignored); precompute env documented in
  precompute/requirements.txt.
