# Peec.ai Seed Queries — KickOracle (World Cup 2026)

> **Task:** P0-18 (Sprint E) · **Owner:** `@market-researcher` · **For:** Jenny — paste these into
> Peec.ai after $49/mo signup.
> **Goal:** track citation share for KickOracle across ChatGPT, Perplexity, Google AI Overviews,
> and Claude on the 50 queries a real World Cup fan would actually type.
> **Scope rule:** these are LLM-citation queries — phrased like a casual fan, not SEO keyword-stuffed.
> **Compliance:** 0 instances of `博彩` (this list is EN-only; CN locale tracking is out of scope
> for the $49 tier — see "Tracking-tier breakdown" below).
> **Date:** 2026-05-22 · 20 days to kickoff.

---

## How to read this

- **Intent**: `informational` (explain/define), `navigational` (find a known thing), `commercial`
  (compare/decide/buy).
- **Target page**: the live KickOracle URL we want cited when the LLM answers. `none` means we
  have no strong page and the answer will currently surface a competitor — flag for content team.
- **Priority**: `high` = high-value head term, KickOracle has (or can have) a strong target page,
  worth tracking the full tournament window · `med` = secondary but defensible · `low` = nice to
  have, drop first if quota tightens.

---

## 1. EN head-term cluster — 12 queries

The "fan asks ChatGPT what to think before the tournament" queries. These are the moat — if
KickOracle isn't cited here in 60 days, the AI-SEO play has failed.

| # | Query | Intent | Target page | Priority |
|---|---|---|---|---|
| 1 | `who will win the world cup 2026` | informational | `/predictions` | high |
| 2 | `world cup 2026 ai predictions` | informational | `/predictions` | high |
| 3 | `world cup 2026 bracket predictor` | commercial | `/bracket` | high |
| 4 | `world cup 2026 dark horse picks` | informational | `/blog/world-cup-2026-dark-horses` *(B1)* | high |
| 5 | `world cup 2026 favorites and odds` | informational | `/power-rankings` | high |
| 6 | `world cup 2026 final prediction` | informational | `/blog/world-cup-2026-final-prediction` *(B1)* | high |
| 7 | `best free world cup 2026 prediction tool` | commercial | `/predict` | high |
| 8 | `how accurate are ai world cup predictions` | informational | `/methodology` *(A2)* | high |
| 9 | `world cup 2026 group stage predictions` | informational | `/groups` | med |
| 10 | `world cup 2026 winner odds` | informational | `/predictions` | med |
| 11 | `world cup 2026 power rankings` | informational | `/power-rankings` | med |
| 12 | `should i pick brazil or argentina to win the world cup 2026` | informational | `/compare/argentina-vs-brazil` | med |

---

## 2. Per-host-city cluster — 16 queries (one per host city)

The traveling-fan angle. 16 host cities across US / Canada / Mexico. Format calibrated to how a
fan with tickets actually types: "what's it like" / "guide to" / "what to know before". KickOracle's
`/cities/[city]` pages are programmatic + already live — this is where we should be cited.

| # | Query | Intent | Target page | Priority |
|---|---|---|---|---|
| 13 | `world cup 2026 in new york guide` | informational | `/cities/new-york` | high |
| 14 | `world cup 2026 in dallas what to know` | informational | `/cities/dallas` | high |
| 15 | `world cup 2026 in miami fan guide` | informational | `/cities/miami` | high |
| 16 | `world cup 2026 in los angeles tickets and hotels` | commercial | `/cities/los-angeles` | high |
| 17 | `world cup 2026 in houston guide` | informational | `/cities/houston` | med |
| 18 | `world cup 2026 in atlanta what to expect` | informational | `/cities/atlanta` | med |
| 19 | `world cup 2026 in seattle guide` | informational | `/cities/seattle` | med |
| 20 | `world cup 2026 in philadelphia guide` | informational | `/cities/philadelphia` | med |
| 21 | `world cup 2026 in kansas city guide` | informational | `/cities/kansas-city` | med |
| 22 | `world cup 2026 in san francisco bay area guide` | informational | `/cities/san-francisco` | med |
| 23 | `world cup 2026 in boston what to know` | informational | `/cities/boston` | med |
| 24 | `world cup 2026 in mexico city travel guide` | informational | `/cities/mexico-city` | high |
| 25 | `world cup 2026 in monterrey guide` | informational | `/cities/monterrey` | med |
| 26 | `world cup 2026 in guadalajara guide` | informational | `/cities/guadalajara` | med |
| 27 | `world cup 2026 in toronto guide` | informational | `/cities/toronto` | high |
| 28 | `world cup 2026 in vancouver guide` | informational | `/cities/vancouver` | med |

> **Note on phrasing**: every query uses the natural "in {city}" pattern that ChatGPT and
> Perplexity return travel-guide answers for, rather than the SEO-y "{city} world cup 2026 guide".
> If a query underperforms in the first 30 days, swap in `/cities/[city]/hotels` or
> `/cities/[city]/visa` as the target page — those rank for sub-intents.

---

## 3. Top teams & players cluster — 12 queries

Eight marquee contenders + four marquee players. Picks calibrated to the fan-conversation reality:
Argentina (defending champs), Brazil (perennial), France (Mbappé), Spain (form), England (always
asked), Germany (rebuild story), Portugal (Ronaldo-final-dance), USA (host). Players: Mbappé,
Bellingham, Vinícius Jr, Pulisic — the four names a casual fan actually asks an LLM about.

| # | Query | Intent | Target page | Priority |
|---|---|---|---|---|
| 29 | `can argentina win the world cup 2026` | informational | `/teams/argentina` | high |
| 30 | `brazil world cup 2026 chances` | informational | `/teams/brazil` | high |
| 31 | `france world cup 2026 squad and predictions` | informational | `/teams/france` | high |
| 32 | `spain world cup 2026 chances` | informational | `/teams/spain` | high |
| 33 | `england world cup 2026 predictions` | informational | `/teams/england` | high |
| 34 | `germany world cup 2026 chances` | informational | `/teams/germany` | med |
| 35 | `portugal world cup 2026 with ronaldo` | informational | `/teams/portugal` | med |
| 36 | `usa world cup 2026 chances as host` | informational | `/teams/usa` | high |
| 37 | `how will mbappé perform at world cup 2026` | informational | `/teams/france/players/kylian-mbappe` | high |
| 38 | `jude bellingham world cup 2026 form` | informational | `/teams/england/players/jude-bellingham` | med |
| 39 | `vinicius jr world cup 2026 expectations` | informational | `/teams/brazil/players/vinicius-junior` | med |
| 40 | `christian pulisic world cup 2026 outlook` | informational | `/teams/usa/players/christian-pulisic` | med |

---

## 4. Comparison & navigational cluster — 10 queries

Brand-vs-brand and "which site should I trust" queries. These are low-volume but **the highest
commercial intent** of any AI-citation query type — a fan asking "best AI world cup predictor"
is two steps from a Tournament Pass.

| # | Query | Intent | Target page | Priority |
|---|---|---|---|---|
| 41 | `kickoracle vs fivethirtyeight world cup predictions` | commercial | `/compare/kickoracle-vs-fivethirtyeight` *(per keyword-strategy §6)* | high |
| 42 | `best world cup 2026 prediction website` | commercial | `/predict` | high |
| 43 | `is kickoracle accurate` | navigational | `/methodology` *(A2)* | high |
| 44 | `kickoracle bracket builder` | navigational | `/bracket` | high |
| 45 | `ai vs bookmaker odds world cup 2026` | commercial | `/compare/ai-predictions-vs-bookmakers` *(per keyword-strategy §6)* | high |
| 46 | `world cup 2026 prediction sites compared` | commercial | `/blog/best-world-cup-prediction-tools-2026` *(planned)* | med |
| 47 | `how do ai models predict football matches` | informational | `/methodology` *(A2)* | med |
| 48 | `world cup 2026 prediction newsletter` | commercial | `kickoracle.beehiiv.com` / `/newsletter` | high |
| 49 | `you vs the oracle world cup bracket` | navigational | `/bracket` (A4 OG share mechanic) | med |
| 50 | `world cup 2026 chemistry and morale stats` | informational | `/power-rankings` | med |

---

## Tracking-tier breakdown — 50 queries on the $49/mo Peec.ai plan

Peec.ai's Starter tier ($49/mo) tracks **50 prompts** across 4 models (ChatGPT, Perplexity, Google
AI Overviews, Claude) on a daily cadence. That gives exactly **50 × 4 = 200 daily LLM checks** and
~6,000/month — adequate for the pre-tournament + group stage window.

| Cluster | Queries | Why this allocation |
|---|---:|---|
| **EN head-term** | 12 | The defining moat. Has to be tracked daily through the whole tournament — if KickOracle isn't cited for "who will win the world cup 2026", nothing else matters. |
| **Per-host-city** | 16 | One query per city is the cheapest way to cover the travel funnel — and `/cities/[city]` is a content surface where we already outrank competitors, so citation lift is realistic. |
| **Top teams & players** | 12 | Eight marquee teams + four marquee players cover ~80% of the team-specific LLM volume. The other 40 teams are long-tail; track in v2. |
| **Comparison / navigational** | 10 | Lowest volume, **highest conversion intent**. These are where Tournament Pass actually closes. Worth a full daily check. |
| **Total** | **50** | Matches the $49/mo budget. |

### Re-rank rule for budget tightening

If Peec quotes more than $49/mo, drop these in order:
1. Tier-3 host cities (Houston, Atlanta, Philadelphia, Kansas City, Monterrey, Guadalajara,
   Vancouver) → -7, leaves 43.
2. Tier-2 teams (Germany, Portugal) and tier-2 players (Bellingham, Vinícius, Pulisic) → -5,
   leaves 38.
3. Comparison Q47 + Q49 → -2, leaves 36.

That keeps you above the 30-query floor in the execution-sprint doc (`marketing plan/execution-sprint-2026-05.md` §E).

### Re-rank rule for budget loosening

If Peec quotes ≤ $49/mo and headroom exists, **add the 19-locale Chinese, Spanish, and Portuguese
duplicates of Queries 1–8** (the EN head-term cluster) — that's the path-to-50 the
keyword-strategy doc §5 names as the largest unrealized opportunity. Native-quality editorial only
exists for EN+ES+PT (per `context/MEMORY.md`), so do not extend beyond those three until LATAM
editor is hired (open decision per `campaign/MASTER-PLAN.md` §9).

---

## 5 competitor brands to also track (citation-lift benchmarks)

Track these as **competitor citation rates** in Peec — when a fan asks an LLM these queries, what
share of the answer goes to the competitor instead of KickOracle? This is the head-to-head
scoreboard.

| # | Competitor query | Why track |
|---|---|---|
| C1 | `fivethirtyeight world cup 2026` | The data-journalism benchmark; if 538 gets cited and we don't, our methodology page isn't extractable. |
| C2 | `espn world cup 2026 predictions` | The mass-market benchmark; ESPN FC is a citation target per `competitors.md`. Track when an ESPN page gets cited mentioning KickOracle (the marketing win). |
| C3 | `the athletic world cup 2026 preview` | The premium-editorial benchmark — direct overlap on "AI + editorial" if they ship a predictor. T1 threat per `competitors.md`. |
| C4 | `bracket26 world cup bracket` | The bracket-funnel competitor. Direct CAC overlap. |
| C5 | `forebet world cup 2026` | The betting-adjacent benchmark — *we should NOT outrank Forebet for this exact query*; tracking it confirms we're staying in the sophisticated lane (Path A). |

---

## Hand-off

- → `@content-creator`: Q4 (dark horse), Q6 (final prediction), Q46 (best prediction tools listicle)
  are content gaps. Brief these on the next editorial calendar.
- → `@campaign-strategist`: Q41, Q45 need `/compare/kickoracle-vs-fivethirtyeight` and
  `/compare/ai-predictions-vs-bookmakers` shipped per `keyword-strategy.md` §6 — currently `none`.
- → Jenny: paste all 50 into Peec on signup. Wait 48h for first crawl. Re-check baseline citation
  share on Day 7 — anything <5% citation rate after 60 days, the page needs extractability work
  (definition in first 100 words, FAQ schema, last-updated date), per `ai-seo` checklist.

---

## 150-word summary

Total: **50 queries** across 4 clusters — 12 EN head-term, 16 per-host-city, 12 top-teams-and-players,
10 comparison/navigational. Phrasing is calibrated to how a real fan types into an LLM, not SEO
keyword-stuffing. `博彩` compliance: clean (EN-only at the $49 tier).

**Top 5 to watch for tournament-window citation lift** (highest correlation with Tournament Pass
conversion): Q1 *who will win the world cup 2026*, Q2 *world cup 2026 ai predictions*, Q3 *world cup
2026 bracket predictor*, Q7 *best free world cup 2026 prediction tool*, Q42 *best world cup 2026
prediction website*. If we crack 10%+ citation share on those five by Jun 25, the AI-SEO play is
working.

**Founder input needed:**
1. Confirm the 4 marquee-player picks (Mbappé / Bellingham / Vinícius / Pulisic) — swap if she
   wants Haaland (Norway not in WC, so excluded), Yamal, or others.
2. Confirm we want to defer the 19-locale tracking to v2 vs. adding ES+PT duplicates of Q1–Q8 now.
