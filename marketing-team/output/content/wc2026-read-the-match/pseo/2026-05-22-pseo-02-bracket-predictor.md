---
title: "World Cup 2026 bracket predictor — pick all 104 | KickOracle"
description: "Pick the 2026 World Cup bracket against an AI model trained on 10,000 sims per match. See where you disagree. Free, no login."
slug: /world-cup-2026/bracket-predictor
canonical: https://kickoracle.com/world-cup-2026/bracket-predictor
lang: en
hreflang:
  - { lang: en,    href: https://kickoracle.com/en/world-cup-2026/bracket-predictor }
  - { lang: es,    href: https://kickoracle.com/es/world-cup-2026/bracket-predictor }
  - { lang: pt,    href: https://kickoracle.com/pt/world-cup-2026/bracket-predictor }
  - { lang: fr,    href: https://kickoracle.com/fr/world-cup-2026/bracket-predictor }
  - { lang: de,    href: https://kickoracle.com/de/world-cup-2026/bracket-predictor }
  - { lang: it,    href: https://kickoracle.com/it/world-cup-2026/bracket-predictor }
  - { lang: nl,    href: https://kickoracle.com/nl/world-cup-2026/bracket-predictor }
  - { lang: pl,    href: https://kickoracle.com/pl/world-cup-2026/bracket-predictor }
  - { lang: hu,    href: https://kickoracle.com/hu/world-cup-2026/bracket-predictor }
  - { lang: ru,    href: https://kickoracle.com/ru/world-cup-2026/bracket-predictor }
  - { lang: tr,    href: https://kickoracle.com/tr/world-cup-2026/bracket-predictor }
  - { lang: ar,    href: https://kickoracle.com/ar/world-cup-2026/bracket-predictor }
  - { lang: fa,    href: https://kickoracle.com/fa/world-cup-2026/bracket-predictor }
  - { lang: ja,    href: https://kickoracle.com/ja/world-cup-2026/bracket-predictor }
  - { lang: ko,    href: https://kickoracle.com/ko/world-cup-2026/bracket-predictor }
  - { lang: zh,    href: https://kickoracle.com/zh/world-cup-2026/bracket-predictor }
  - { lang: th,    href: https://kickoracle.com/th/world-cup-2026/bracket-predictor }
  - { lang: id,    href: https://kickoracle.com/id/world-cup-2026/bracket-predictor }
  - { lang: vi,    href: https://kickoracle.com/vi/world-cup-2026/bracket-predictor }
  - { lang: "x-default", href: https://kickoracle.com/world-cup-2026/bracket-predictor }
schema: [WebPage, BreadcrumbList, FAQPage, SoftwareApplication]
primary_keyword: world cup 2026 bracket predictor
---

# World Cup 2026 bracket predictor

A predictor is only honest if it puts its picks on the table next to yours. Our model — ELO,
expected goals, squad chemistry, morale, stability, familiarity — rolls 10,000 Monte Carlo sims
per match and arrives at one most-likely tree. Pick yours below; the disagreement count
populates live in the right margin. When you finish, the share card pairs your bracket against
the Oracle's so your group chat has something concrete to argue about. The point of a predictor
isn't to be right — it's to know where you split from the consensus, and why.

## You vs. the Oracle

<!-- model-output block: comparative predictor -->
**Component**: `<BracketPredictorComparative />`

| Data field | Source | Notes |
|---|---|---|
| `user_picks` | localStorage (shared with `/bracket`) | persists across reload |
| `model_picks` | argmax of `prob_winner` per match | refreshed nightly |
| `agreement_count` | count of identical winners in user vs model | updates on every user pick |
| `top_disagreements[3]` | matches where `prob_winner` and `user_pick` differ most | drives share card copy |
| `og_image_url` | A4 generator output | for `share` action |

Output shape feeds the `/api/og/bracket-share` route (A4).

## What the model weights heaviest

Five inputs, in roughly this order: ELO baseline, recent xG form (last 10 internationals),
squad chemistry from our dossier feed, morale (a public-signal index from media and federation
news), and tournament familiarity (manager + spine continuity). Read the full inputs on
[`/methodology`](https://kickoracle.com/methodology).

## Internal team links

- [France — title contender, chemistry score in the top 5](https://kickoracle.com/teams/france)
- [England — squad depth vs. final-third creativity](https://kickoracle.com/teams/england)
- [Portugal — Ronaldo, Bernardo, and a bracket-friendly path](https://kickoracle.com/teams/portugal)

## Bracket CTA

→ **[Pick all 104 matches in the bracket](https://kickoracle.com/bracket)**
Free. No login. Your picks save in your browser and feed the share card.

## FAQ

**How is a bracket predictor different from just predicting the winner?**
A predictor walks the full tree, match by match. Picking the winner is one decision; predicting
the bracket is 104 decisions, each one constrained by who you advanced in the round before. The
model handles that recursion automatically — every QF pick is conditional on the R16 winners it
chose. Most "winner" guesses fall apart when you check the implied path.

**Will my bracket stay private?**
Your picks live in your browser. We don't sign you in. The share card you generate at the end is
opt-in — only the OG image you choose to send leaves your device. The leaderboard (Tournament
Pass) is separate, and you join it by choice.

**How often is the model rerun?**
Every 24 hours, plus an unscheduled rerun on squad announcements or major injury news. Each
re-run is 10,000 Monte Carlo sims per remaining match. The page updates the next time you load
it; nothing changes inside your saved picks.

## Internal-link spec (inbound)

- Homepage — "Bracket Predictor" header link.
- `/predictions` hub → predictor card.
- Daily Briefing — squad-update editions link here ("the model moved — re-check your bracket").
- All blog posts in the bracket cluster.
