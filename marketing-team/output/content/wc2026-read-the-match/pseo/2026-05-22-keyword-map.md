---
slug: 2026-05-22-keyword-map
campaign: wc2026-read-the-match
task: B1 / P0-05
owner: "@market-researcher"
sprint_day: 5
---

# Bracket-cluster keyword map — B1 / P0-05

12 PSEO landing pages, one keyword each. Intent, expected SERP, cannibalization plan. Volumes are
`[estimate]` (Ahrefs not pulled yet — see §4.1 of `docs/marketing/keyword-strategy.md`).

The /bracket page is the canonical bracket tool. **All 12 pages route their primary CTA to
`/bracket`** — no exception. The pages differ on *intent framing*: each captures a different
query type, then funnels into the same tool. That is the cannibalization defence.

| # | Keyword | Intent | Expected SERP feature | Anti-cannibal vs. `/bracket` |
|---|---|---|---|---|
| 1 | `world cup 2026 bracket` | Navigational + transactional (the tool) | LLM zero-click + Wikipedia + PAA | This **IS** the canonical page. The PSEO URL is `/world-cup-2026/bracket` and canonical points at `/bracket`. Treat as a near-duplicate hub with a richer editorial frame; or 301 if duplication risk surfaces in GSC. |
| 2 | `world cup 2026 bracket predictor` | Transactional (verb: predictor) | PAA + Reddit + tool comparisons | New page at `/world-cup-2026/bracket-predictor`; differentiates with "model-vs-you" framing — `/bracket` stays the pure tool, this page sells the *intelligence*. |
| 3 | `world cup 2026 simulator` | Transactional (run sims) | LLM zero-click + listicles | New page at `/world-cup-2026/simulator`; leads with the 10,000-Monte-Carlo angle. /bracket is interactive picks; simulator is *probability-first*. |
| 4 | `world cup 2026 bracket builder` | Transactional (build your own) | PAA + Reddit + competitor tools | New page at `/world-cup-2026/bracket-builder`; leads on UX (drag-drop, leagues). /bracket page is renamed "Predictor" internally; this is the workflow surface. |
| 5 | `world cup 2026 group stage predictions` | Informational | LLM zero-click + PAA + group-stage explainers | `/world-cup-2026/group-stage-predictions` — index page linking to all 12 group pages. No overlap with /bracket (bracket = knockouts). |
| 6 | `world cup 2026 group A predictions` | Informational | LLM zero-click + group A SERP cluster | `/world-cup-2026/group-a-predictions`. Template doc — Groups B, D, F, K share spec. Pure group-stage analysis; no bracket overlap. |
| 7 | `world cup 2026 round of 32 predictions` | Informational | PAA + Wikipedia format note | `/world-cup-2026/round-of-32-predictions`. R32 is new in 2026 (48-team format), no incumbent — high white space. /bracket shows the path, this page *explains* it. |
| 8 | `world cup 2026 quarterfinal predictions` | Informational | LLM zero-click + PAA | `/world-cup-2026/quarterfinal-predictions`. Round-specific analysis; /bracket is the full tree. |
| 9 | `world cup 2026 final prediction` | Informational + comparison | LLM zero-click + odds comparison + Reddit | `/world-cup-2026/final-prediction`. The marquee call — model + reasoning. Different intent from /bracket (full tree, not the call). |
| 10 | `world cup 2026 winner odds` | **Informational** (we reframe — see compliance note below) | LLM zero-click + odds aggregators + Wikipedia | `/world-cup-2026/winner-prediction`. **Slug deliberately avoids "odds"** to keep ad-network safety. Title carries "winner odds" for SEO match; H1 is "The Oracle's call". Different intent from /bracket. |
| 11 | `world cup 2026 dark horse` | Informational | LLM zero-click + tipster blogs | `/world-cup-2026/dark-horse`. Pure analytical opinion piece. Anti-betting framing (statistical surprise, not value pick). No /bracket overlap. |
| 12 | `world cup 2026 host cities guide` | Informational + commercial | Wikipedia + Google Travel + city pages | `/world-cup-2026/host-cities-guide`. Cross-links the 16 `/cities/[city]` pages — this is an index hub, not a duplicate. No /bracket overlap; this lives in the travel pillar. |

## Compliance note — keyword #10

The intent is "who does the model think will win", not betting. Page must:

- Not use `博彩` anywhere on the `zh` equivalent.
- H1 reframes to "World Cup 2026 winner — the Oracle's call". The `<title>` and `description`
  may carry "winner odds" for SEO match (Google reads intent, not literal headline).
- No promo codes, no bookmaker click-outs, no "bet now". Compare-to-consensus widget is allowed
  per A3 framing — "MODEL 18% / CONSENSUS 14%", no payout language.

## Cannibalization map (one paragraph)

The risk concentrates on rows 1–4 — four pages all chasing "bracket"-shaped queries while
`/bracket` already ranks. Three defences: (a) **distinct slug per page** so URLs do not compete;
(b) **canonical row 1 to `/bracket`** because the keyword `world cup 2026 bracket` is
ambiguous-to-navigational and `/bracket` is the experience that satisfies it; (c) **distinct H1
and lead paragraph per page** — predictor leads with "model vs you", simulator with "10,000
sims", builder with "drag, drop, share, league". If three months in GSC still shows duplicate-
intent suppression, fold 1 into a 301 → `/bracket`. Rows 5–12 sit on different intents and pose
no internal competition.

## Multilingual

Each of the 12 URLs needs hreflang reciprocals across all 19 locales. The PSEO build emits 12 × 19
= 228 URLs. **Native editorial paragraph** is EN-only at launch; ES + PT translation is a Week 1
follow-up (per `positioning.md` — native editorial in EN/ES/PT only). All other locales: AI
translation + reviewed for `博彩` in `zh` (compliance §5).

## Quick wins

Rows 7 (round of 32) and 11 (dark horse) are the cleanest white space — incumbents are weak,
intent is informational, model output is the differentiator. Ship those first.
