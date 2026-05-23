---
title: "World Cup 2026 bracket — full 48-team tree | KickOracle"
description: "The full World Cup 2026 bracket with model probabilities for every match. Drag, share, argue. Free, no login."
slug: /world-cup-2026/bracket
canonical: https://kickoracle.com/bracket
lang: en
hreflang:
  - { lang: en,    href: https://kickoracle.com/en/world-cup-2026/bracket }
  - { lang: es,    href: https://kickoracle.com/es/world-cup-2026/bracket }
  - { lang: pt,    href: https://kickoracle.com/pt/world-cup-2026/bracket }
  - { lang: fr,    href: https://kickoracle.com/fr/world-cup-2026/bracket }
  - { lang: de,    href: https://kickoracle.com/de/world-cup-2026/bracket }
  - { lang: it,    href: https://kickoracle.com/it/world-cup-2026/bracket }
  - { lang: nl,    href: https://kickoracle.com/nl/world-cup-2026/bracket }
  - { lang: pl,    href: https://kickoracle.com/pl/world-cup-2026/bracket }
  - { lang: hu,    href: https://kickoracle.com/hu/world-cup-2026/bracket }
  - { lang: ru,    href: https://kickoracle.com/ru/world-cup-2026/bracket }
  - { lang: tr,    href: https://kickoracle.com/tr/world-cup-2026/bracket }
  - { lang: ar,    href: https://kickoracle.com/ar/world-cup-2026/bracket }
  - { lang: fa,    href: https://kickoracle.com/fa/world-cup-2026/bracket }
  - { lang: ja,    href: https://kickoracle.com/ja/world-cup-2026/bracket }
  - { lang: ko,    href: https://kickoracle.com/ko/world-cup-2026/bracket }
  - { lang: zh,    href: https://kickoracle.com/zh/world-cup-2026/bracket }
  - { lang: th,    href: https://kickoracle.com/th/world-cup-2026/bracket }
  - { lang: id,    href: https://kickoracle.com/id/world-cup-2026/bracket }
  - { lang: vi,    href: https://kickoracle.com/vi/world-cup-2026/bracket }
  - { lang: "x-default", href: https://kickoracle.com/world-cup-2026/bracket }
schema: [WebPage, BreadcrumbList, FAQPage]
primary_keyword: world cup 2026 bracket
---

# World Cup 2026 bracket — all 48 teams, model-graded

48 teams. 104 matches. One bracket. The 2026 format adds a Round of 32 between the group stage
and the old Round of 16, so the path to the final is two matches longer than 2022 — and the
probability of a "clean" bracket drops with it. Below: the full tree, every fixture graded by
the model, drag-and-drop your picks, and a share card that pits your tree against the Oracle's
when you're done. Free, no login. 16 host cities across the US, Canada, and Mexico.

## The bracket

<!-- model-output block: full tree -->
**Component**: `<BracketTreeFull />`

| Data field | Source | Update cadence |
|---|---|---|
| `round` | groups → R32 → R16 → QF → SF → final | static (FIFA format) |
| `fixture.kickoff_utc` | fixtures table | static once draw finalised |
| `fixture.host_city` | venues table | static |
| `prob_home` / `prob_draw` / `prob_away` | model output (10k Monte Carlo per match) | re-run daily |
| `predicted_winner` | argmax of `prob_*` | re-run daily |
| `chemistry_home` / `chemistry_away` | team dossier feed | re-run on squad updates |

Wire `user_picks` to the existing `/bracket` state so the OG-image share card (A4) reads the
same payload. Edit propagates between this page and `/bracket` — same store.

## How to read the model

Each match shows three numbers: home, draw, away. They are conditional on the squads we currently
have for each team. Squad announcements between now and June will move the model — page is
re-rendered nightly. See `/methodology` for the inputs (ELO + xG + chemistry + morale +
stability + familiarity).

## Internal team links

- [Spain dossier — chemistry, form, the press](https://kickoracle.com/teams/spain)
- [Argentina dossier — title defence, Messi's last dance](https://kickoracle.com/teams/argentina)
- [Brazil dossier — squad churn vs. ceiling](https://kickoracle.com/teams/brazil)

## Bracket CTA

→ **[Open the bracket — pick all 104 matches](https://kickoracle.com/bracket)**
Free. No login. Your picks save in your browser.

## FAQ

**How is the World Cup 2026 bracket different from 2022?**
The 2026 tournament expands to 48 teams from 32, and adds a Round of 32 between the group stage
and the Round of 16. The top two from each of 12 groups advance automatically, plus the eight
best third-place finishers. That means seven knockout rounds instead of six, and 104 matches
instead of 64. The path to the final is now two wins longer.

**Does the bracket auto-fill from the model's picks?**
Not by default. We render the model's most-likely tree on the right; your picks stay on the
left. You can copy the model's tree as a starting point with one click, then override individual
picks. The disagreement count is what the share card pulls. We think the argument is the point.

**How accurate has the model been on past tournaments?**
We backtest against the last three World Cups and several recent continental tournaments. The
calibrated hit rate sits in the mid-to-upper range for prediction systems; the exact number is
on the homepage `Hit rate · 30d` tile and refreshes every 24 hours. Treat any single bracket as
probability, not certainty — read `/methodology` for the model's known weak spots.

## Internal-link spec (inbound)

- Homepage hero CTA (`/`) → this page.
- `/predictions` hub → this page.
- All 12 group pages → "see this group in the bracket".
- All 48 team dossiers → "their path through the bracket".
- Daily Briefing newsletter — every issue links to this page.
