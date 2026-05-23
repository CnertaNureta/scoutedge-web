---
title: "World Cup 2026 group stage predictions — all 12 groups | KickOracle"
description: "Predicted standings for all 12 World Cup 2026 groups. Who advances, who finishes third, who goes home. Model probabilities, free."
slug: /world-cup-2026/group-stage-predictions
canonical: https://kickoracle.com/world-cup-2026/group-stage-predictions
lang: en
hreflang:
  - { lang: en,    href: https://kickoracle.com/en/world-cup-2026/group-stage-predictions }
  - { lang: es,    href: https://kickoracle.com/es/world-cup-2026/group-stage-predictions }
  - { lang: pt,    href: https://kickoracle.com/pt/world-cup-2026/group-stage-predictions }
  - { lang: fr,    href: https://kickoracle.com/fr/world-cup-2026/group-stage-predictions }
  - { lang: de,    href: https://kickoracle.com/de/world-cup-2026/group-stage-predictions }
  - { lang: it,    href: https://kickoracle.com/it/world-cup-2026/group-stage-predictions }
  - { lang: nl,    href: https://kickoracle.com/nl/world-cup-2026/group-stage-predictions }
  - { lang: pl,    href: https://kickoracle.com/pl/world-cup-2026/group-stage-predictions }
  - { lang: hu,    href: https://kickoracle.com/hu/world-cup-2026/group-stage-predictions }
  - { lang: ru,    href: https://kickoracle.com/ru/world-cup-2026/group-stage-predictions }
  - { lang: tr,    href: https://kickoracle.com/tr/world-cup-2026/group-stage-predictions }
  - { lang: ar,    href: https://kickoracle.com/ar/world-cup-2026/group-stage-predictions }
  - { lang: fa,    href: https://kickoracle.com/fa/world-cup-2026/group-stage-predictions }
  - { lang: ja,    href: https://kickoracle.com/ja/world-cup-2026/group-stage-predictions }
  - { lang: ko,    href: https://kickoracle.com/ko/world-cup-2026/group-stage-predictions }
  - { lang: zh,    href: https://kickoracle.com/zh/world-cup-2026/group-stage-predictions }
  - { lang: th,    href: https://kickoracle.com/th/world-cup-2026/group-stage-predictions }
  - { lang: id,    href: https://kickoracle.com/id/world-cup-2026/group-stage-predictions }
  - { lang: vi,    href: https://kickoracle.com/vi/world-cup-2026/group-stage-predictions }
  - { lang: "x-default", href: https://kickoracle.com/world-cup-2026/group-stage-predictions }
schema: [WebPage, BreadcrumbList, FAQPage, ItemList]
primary_keyword: world cup 2026 group stage predictions
---

# World Cup 2026 group stage predictions — all 12 groups

The group stage is where the 2026 format quietly stops being friendly. Twelve groups of four,
top two automatic, plus the eight best third-place finishers — meaning a 32-team knockout
round, and meaning a team can finish third in their group and still play knockout football.
That structure rewards goal difference and punishes the cagey draw. Below: predicted standings
for all 12 groups, the model's confidence per finishing position, and a flag for any group
where the model's top two and our editorial desk disagree (there are three of those this
cycle).

## All 12 groups, ranked by predicted standings

<!-- model-output block: 12 group standings tables -->
**Component**: `<GroupStageStandingsGrid />`

| Data field | Source | Notes |
|---|---|---|
| `group.id` | A through L | loop over 12 |
| `team.predicted_position` | argmax of `prob_position_n` | 1–4 |
| `prob_advance` | sum of P(position ≤ 2) + P(best-third) | 0–100% |
| `prob_top_of_group` | P(position = 1) | drives "win the group" tooltip |
| `expected_points` | E[points] over 10k sims | 0–9 |
| `expected_gd` | E[goal difference] | tiebreaker preview |
| `desk_disagreement` | boolean — model top-2 ≠ editorial top-2 | flag for editorial column |

Rendered as 12 mini-tables in a 3×4 grid on desktop, stacked on mobile. Each row links to the
team dossier; each group header links to the group's own page.

## The "best third-place" trap

Four of the eight third-place spots are decided on goal difference across groups. That sounds
fair until you notice it incentivises running up the score on the weakest opponent in your
group — and disincentivises a smart 0-0 against the favourite. The model accounts for this in
the manager's expected substitution patterns; we flag the three groups where third-place
gymnastics is most likely.

## Internal team links

- [Group A teams — the host-nation cluster](https://kickoracle.com/groups/a)
- [Group D — the "group of death" the model agrees with](https://kickoracle.com/groups/d)
- [Group K — sleeper second-place candidate](https://kickoracle.com/groups/k)

## Bracket CTA

→ **[Take your group-stage picks into the full bracket](https://kickoracle.com/bracket)**
Free, no login.

## FAQ

**How does the third-place qualification work in 2026?**
Twelve groups produce 12 third-place teams. The eight with the best record across groups
advance to the Round of 32. Tiebreakers run in this order: points, goal difference, goals
scored, head-to-head (not applicable across groups), then fair-play points, then a drawing of
lots. In practice, goal difference does most of the work.

**Has the model been calibrated on the new 12-group format?**
The 12-group format is new — the model's group-stage component was trained on 32-team
historical groups and adjusted for the new structure using simulation. We treat the first two
match days of the actual tournament as live calibration data. Expect probabilities to update
materially after match day 1. The methodology page documents the adjustment.

**Why are some groups marked "desk disagreement"?**
On three groups our editorial team's read of squad dynamics — coach instability, key-player
fitness, manager-press tension — pulls in a different direction than the model. We surface
those as a flag. The model is still the headline; the desk note is a colour box you can click
to read why.

## Internal-link spec (inbound)

- `/predictions` hub.
- All 12 `/groups/[group]` pages — "see all group predictions in one place".
- All 48 `/teams/[slug]` dossiers — "see this team's group context".
