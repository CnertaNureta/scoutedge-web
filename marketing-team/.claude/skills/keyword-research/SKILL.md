---
name: keyword-research
description: Build a buyer-stage keyword map for KickOracle — pillar topics, intent clusters, programmatic-SEO patterns, multilingual targets. Use when planning content, a landing page, or an SEO sprint. Owned by @market-researcher.
---

# Skill: keyword-research

Produces a keyword map that drives the editorial calendar and page architecture.

## 1. Load context

- `brand-context/positioning.md` — segments and differentiators.
- `context/MEMORY.md` — 19 locales, tournament timeline, key URLs.
- `context/learnings.md` → `## keyword-research`.
- Source: `../docs/marketing/keyword-strategy.md` (existing pillar/keyword work — extend it,
  do not duplicate it).

## 2. Establish format

Confirm: topic area, target locale(s), and the page type the keywords feed (blog, programmatic
template, landing page). Default deliverable:

1. **Pillar topics** — the 3–6 hubs this set belongs under.
2. **Keyword table** — keyword · search intent (informational / comparison / transactional) ·
   buyer stage · target URL/template · priority.
3. **Programmatic-SEO patterns** — repeatable URL templates (`/teams/[team]`, `/cities/[city]`,
   `/groups/[slug]`) and the variable that scales them.
4. **Multilingual notes** — which locales to localize first; flag thin-translation risk.
5. **Quick wins** — keywords rankable before the tournament traffic spike.

## 3. Execute

- Group by intent and buyer stage, not by raw volume. Long-tail "all 48 teams" terms are the
  KickOracle advantage — surface them.
- If live search-volume data is available (Ahrefs MCP, GSC), use it and cite it. Otherwise mark
  volumes `[estimate]` and prioritize by intent strength instead.
- Anchor to the calendar: anything that can't be crawled and indexed before kickoff is a
  post-tournament target — label it.
- Compliance: Chinese-locale keywords must not include `博彩`. Use `盘口` / `庄家赔率` framing.

## 4. Wrap up

- Write to `output/research/{YYYY-MM-DD}-keywords-{slug}.md`.
- Hand to `@content-creator` (calendar) and `@campaign-strategist` (page architecture).
- Append corrections to `context/learnings.md` → `## keyword-research`.

## Done

Mapped by intent + buyer stage · target URL per keyword · programmatic patterns named · locale
plan · quick wins flagged · file in `output/research/`.
