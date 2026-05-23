# Persistent claims ledger

Schema, conventions, and rationale: see `README.md` in this directory.

Append claims as `## C-NNN · short title` blocks. Verbatim quotes are
mandatory in the `quote:` field. Append-only history. Archived entries move
to the `## Archived` section at the bottom; never delete.

**Status:** initialized 2026-05-23, awaiting pass #6 to populate.
The editor agent will fill this file on its first run after this commit.

---

<!--
Example entry (delete once real entries exist):

## C-001 · GPT-4o input price is $2.50 per 1M tokens
- claim: OpenAI's published API price for GPT-4o input is USD 2.50 per 1M tokens (standard tier, as of the verified date).
- locations:
  - src/lib/data/pricing.ts:67
  - src/lib/CachingSimulator.svelte:10
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://openai.com/api/pricing
- quote: |
    GPT-4o ... Input $2.50 / 1M tokens
- history:
  - 2026-05-23 pass-6 · TRUE · initialized; matches PRICING_VERIFIED bump
-->

## Archived

<!-- Archived claims move here with full history preserved. Empty for now. -->
