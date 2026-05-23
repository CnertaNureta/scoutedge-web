---
name: data-dashboard
description: Build an interactive KickOracle marketing dashboard — self-contained HTML with charts, KPI scorecards, and hover/select interactions. Use to make campaign data explorable. Owned by @data-analyst.
---

# Skill: data-dashboard

Builds a self-contained interactive dashboard — an on-brand template the team updates each
campaign, not a one-off.

## 1. Load context

- `context/MEMORY.md` — the KPI list.
- `brand-context/assets.md` — color tokens and the consistent data-viz scale.
- `brand-context/voice-profile.md` — labels and takeaways follow brand voice.
- `context/learnings.md` → `## data-dashboard`.

## 2. Establish format

Confirm: the data source, the metrics to surface, and the time grain (daily / weekly). Default
layout:

1. **Scorecard row** — the top KPIs, each: current value, delta vs target, sparkline.
2. **Channel chart** — performance by ORB channel over time.
3. **Trend chart** — week-on-week for the primary KPI (e.g. newsletter subs).
4. **Breakdown table** — sortable detail rows.
5. **Key takeaways** — 3 bullets in brand voice.

## 3. Execute

- Self-contained `index.html` — inline CSS, vanilla JS or one CDN charting lib. No build step.
- Interactions: hover tooltips, selectable series/legend, sortable table. Keep it light.
- Use the `assets.md` data-viz color scale consistently — same series, same color, every chart.
- Embed the data as a JSON block so the file refreshes by swapping that block — make this
  obvious with a comment so the team can re-run it each campaign.
- Never invent data. If a metric has no source, leave it labeled "not instrumented".
- Accessible: chart elements have text equivalents; contrast holds; works at 1024 and 1440.

## 4. Wrap up

- Write to `output/reports/{YYYY-MM-DD}-dashboard-{slug}/` (`index.html` + a `data.json` if split).
- Add `notes.md`: which metrics, the data source, how to refresh.
- Append corrections to `context/learnings.md` → `## data-dashboard`.

## Done

Self-contained + previewable · KPI scorecards + trend/channel charts · interactions work ·
brand data-viz scale · data swappable + documented · file in `output/reports/`.
