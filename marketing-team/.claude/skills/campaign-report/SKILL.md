---
name: campaign-report
description: Produce a written KickOracle campaign performance report — channel breakdown, KPI tracking, what worked / what didn't, next moves. Use after a campaign or for a periodic marketing review. Owned by @data-analyst.
---

# Skill: campaign-report

Turns campaign data into a report a human can act on.

## 1. Load context

- `context/MEMORY.md` — the KPI list and baselines/targets.
- `brand-context/positioning.md` — the segments to attribute performance to.
- `context/learnings.md` → `## campaign-report`.

## 2. Establish format

Confirm: campaign/period, the data source, and the date range. Default report shape:

1. **Top line** — 3–5 headline numbers vs target, one-sentence verdict.
2. **Channel breakdown** — per ORB channel (Owned / Rented / Borrowed): reach, conversion,
   cost where known.
3. **KPI tracking** — each `MEMORY.md` KPI: baseline → current → target, with the delta.
4. **What worked / what didn't** — honest, specific, with the number behind each call.
5. **Next moves** — ranked, each with the owning agent/skill.

## 3. Execute

- Work only from real data the user supplies or points to. Never fabricate a metric. State the
  source and date range of every figure.
- If reading project data (Supabase, GA4 exports): `.select()` silently caps at 1000 rows —
  check `count` vs row length and warn on truncation before reporting aggregates.
- Distinguish transient noise from real trend — note sample size and time window.
- Calibration honesty: report misses as plainly as wins.

## 4. Wrap up

- Write to `output/reports/{YYYY-MM-DD}-report-{slug}.md`.
- If a dashboard would help, hand off to the `data-dashboard` skill.
- Append corrections to `context/learnings.md` → `## campaign-report`.

## Done

Every figure sourced + date-ranged · top-line verdict first · KPIs vs target · honest
worked/didn't · ranked next moves · truncation checked · file in `output/reports/`.
