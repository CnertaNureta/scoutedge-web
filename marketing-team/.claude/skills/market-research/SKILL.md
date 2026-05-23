---
name: market-research
description: Produce a decision-oriented market or competitive intelligence report for KickOracle — competitor teardowns, audience/segment analysis, trend scans, opportunity sizing. Use when a campaign needs evidence before copy is written. Owned by @market-researcher.
---

# Skill: market-research

Turns a research question into a sourced, decision-ready report. Quality comes from real
sources and a clear "so what" — not volume.

## 1. Load context

- `brand-context/positioning.md` — the ICP segments every finding maps to.
- `brand-context/competitors.md` — the current competitive landscape, threats, battle-card.
- `context/MEMORY.md` — product, strategy (Path A), tournament timeline, ORB channels.
- `context/learnings.md` → `## market-research` — apply prior corrections.
- Source material in the parent repo (read-only): `../kickoracle-competitive-brief.md`,
  `../docs/marketing/marketing-plan.md`.

## 2. Establish format

Confirm with the requester (or infer from the brief): research question, scope (which
competitors / segments / geographies), and the decision it informs. Default report shape:

1. **Decision summary** — 3–5 bullets: what we found, what to do about it.
2. **Findings** — each with evidence and a source link/citation.
3. **Competitor table** (if applicable) — name · positioning · what they do well · the gap.
4. **Segment implications** — map findings to `positioning.md` ICP segments.
5. **Recommended next moves** — ranked, with the owning agent/skill named.
6. **Open questions / data gaps** — what to instrument or research next.

## 3. Execute

- Use WebSearch / WebFetch for current evidence. Cite every external claim.
- Never invent traffic numbers, market sizes, or competitor stats. Label any estimate
  `[estimate]` with the assumption behind it.
- Compare against KickOracle's real differentiators (all 48 teams, 19 locales, host-city layer,
  free tools, Daily Briefing) — find the gaps competitors leave open.
- Stay decision-oriented: every section ends in an implication, not a data dump.

## 4. Wrap up

- Write to `output/research/{YYYY-MM-DD}-{slug}.md`. For a campaign, nest under the campaign slug.
- In the closing summary, name which agent should consume the output (`@content-creator`,
  `@campaign-strategist`).
- If the requester corrected scope, sourcing, or framing, append a dated entry to
  `context/learnings.md` under `## market-research`.

## Done

Sourced · estimates labeled · findings mapped to ICP segments · ranked next moves · file in
`output/research/`.
