---
title: "Methodology — how KickOracle predicts the World Cup"
description: "62% rolling hit rate on international football [stat-verify, confirm with @data-analyst]. Six inputs, published weights, public backtest — and the limits we don't hide."
slug: methodology
canonical: /methodology
lang: en
ogType: article
schema:
  - Article
  - FAQPage
---

ISSUE 15 · METHODOLOGY · KICKORACLE DESK

# How the Oracle reads the match

*Hit rate, weights, and the limits we don't hide.*

The 30-day rolling hit rate sits at **62% on international fixtures** and **53% on club football** [stat-verify, confirm with @data-analyst] as of publication — the share of completed matches where the model's most-likely outcome of the three was the one that happened. That number is the homepage headline, refreshed nightly, linked from every match brief. Hit rate is not the most important thing about a probabilistic forecast — calibration is — but it is the easiest to argue with, so we put it first.

If you came here from a fixture page, this is the document the number traces back to. The model has six inputs. We publish what they are, how they combine, where they fail.

## Contents

1. The 62% number [stat-verify, confirm with @data-analyst] — what it does and doesn't say
2. The six inputs, in order of weight
3. How the inputs combine into a probability
4. What the model is good at, and what it isn't
5. Calibration and the Brier score
6. Why we publish all of this
7. Frequently asked

## The 62% number [stat-verify, confirm with @data-analyst] — what it does and doesn't say

The hit rate counts completed fixtures over the trailing 30 days, scores them against the model's pre-match top pick across the three outcomes (home / draw / away), and divides. Both figures refresh at 02:00 UTC and live in the *Hit rate · 30d* tile on the homepage.

A floor reference helps. A naive model that always picks the home team lands near 45% on international fixtures. Open SPI-style consensus models sit in the high 50s. We are above that band, but not by much, and the gap shrinks on harder slates.

The number that matters more than hit rate is calibration — a well-calibrated 70% pick wins 70% of the time, not 90%. We track it with a reliability curve and a Brier score, refreshed nightly on the Power Rankings appendix. If the hit rate looks high but calibration is poor, the model is lucky, not good. We watch both.

## The six inputs, in order of weight

### Elo rating — 35%

We anchor every match on the World Football Elo rating, a thirty-year-old open dataset that has more out-of-sample predictive power than any other single international football metric. We do not adjust the Elo. We let it carry the long-history signal — which teams are typically better than which — and try to beat it on the other 65%.

### Squad chemistry — 25%

The input nobody else in this category publishes, and the one we believe carries the largest edge over bookmaker consensus. Tournament football is different from club football: squads assemble for two weeks, play together for six, then disband. Markets price stars. They under-price chemistry.

The Chemistry Index blends three signals: shared minutes between every pair of players in the squad (club and national-team caps, weighted), club-partnership overlap inside the back four and the midfield axis, and tactical-setup continuity across the qualifying cycle. A roster of stars who have never lined up together scores low. A roster of solid pros who have been together for three cycles scores high.

### xG profile — 15%

Expected-goals data from the last 24 months of qualifiers, friendlies, and major-tournament play, normalised by opposition Elo. We use xG-for, xG-against, and the volatility of the difference. A team posting 1.8 xG-for with low variance against mid-tier opposition is a different proposition from a team posting the same number with high variance — the second team is more likely to drop a 0–3.

### Morale — 15%

Elo smooths recent form across years. Markets sometimes price hot streaks too slowly and cold streaks too fast. Morale is the short-window correction. It combines the last six results weighted toward the most recent, qualifying margin-of-victory adjusted for opponent strength, and a sentiment overlay drawn from match-coverage and team-camp reporting.

### Tactical stability — 5%

Tournament football punishes new managers and rebuilt rosters. Tactical Stability tracks coaching tenure in years and across cycles, formation continuity, and starting-XI similarity to the squad's last tournament outing. A team that fired its head coach eight months before kickoff starts at −5%. A team that has run the same shape with the same spine for two cycles starts at +5%. Small absolute weight; meaningful edge-case correction.

### Familiarity — 5%

Closely related to Chemistry but distinct. Familiarity asks whether this exact starting eleven has played together — not just the squad, but the XI. The signal diverges from Chemistry for countries with a deep pool where the manager rotates aggressively. High Chemistry plus low Familiarity is the profile of a team that wins its group easily and then loses roughly 5% of expected performance in the knockouts, because the manager still hasn't settled.

## How the inputs combine into a probability

The composite is not a black-box neural network. The six inputs feed a weighted composite score, which is then calibrated against the Elo gap between the two teams and mapped to a three-way probability with a logistic function fit on FIFA World Cup 2022, Euro 2024, and Copa América 2024 results. We chose a logistic because it is interpretable, well-behaved at the tails, and easy to recalibrate when new tournament data lands.

For any fixture, the model publishes:

- **Outcome probabilities** — three numbers that sum to 100% (home / draw / away)
- **Goal-market probabilities** — over/under 2.5 goals, both teams to score, clean sheet
- **Pacing probabilities** — first-half goal, comeback probability if behind at half

A 60% favourite loses four times in ten. A 30% underdog wins three times in ten. Read the output as a probability, not a prediction, and the math behaves. Read it as a guarantee and it punishes you.

## What the model is good at, and what it isn't

The model does the pre-tournament long view well, handles group-stage outcomes once squads have settled, and is at its sharpest comparing teams with similar profiles. It tends to flag mid-tier sides the market under-prices because the broadsheets haven't written about them yet.

It is weaker in four places. It cannot react to in-fixture injury cascades — the composite updates daily, not minute-by-minute. It treats penalty shoot-outs as coin flips, because empirically that is what they are. It is unreliable for debutante teams without enough data history, which is roughly four of the 48 nations any given cycle. And it misses one-game upsets where psychology beats roster math; by construction we expect to miss 30–35% of these.

We will be wrong about specific matches. The honest question is how often, and whether we say so when we are. When we are, we publish the teardown under the *Where we were wrong* tag — see the 2026 cycle as it lands. That is the standard.

## Calibration and the Brier score

The reliability curve plots predicted probability against observed frequency in 10-point bins; a well-calibrated model sits on the 45-degree diagonal. The current model runs slightly conservative in the 60–80% range [stat-verify, confirm with @data-analyst] — when it says 70%, the outcome lands about 67% of the time — and we are working on it.

The Brier score is the squared error between predicted probability and observed outcome, averaged across fixtures. Lower is better. The model's rolling Brier on international football is **0.19** [stat-verify, confirm with @data-analyst], against a baseline of **0.25** for a model that picks the market favourite every time. Per-tournament backtests: **0.198 on Euro 2024 · 0.211 on Copa 2024 · ~0.205 average bookmaker baseline** [stat-verify, confirm with @data-analyst]. Both numbers and the reliability curve live on the [Power Rankings](/power-rankings) appendix, refreshed nightly.

## Why we publish all of this

Three reasons.

**Transparency converts.** When a serious fan reads how the Chemistry Index is calculated, they trust the number more, not less. The model is a model, with weights, that can be argued with — not a wizard.

**Independence is the moat.** We are not affiliated with FIFA, a bookmaker, a sportsbook, or a broadcaster. We do not earn more if you click a specific outcome. The methodology being readable is part of what makes that independence real instead of decorative.

**Publishing lets us iterate.** Readers email when the model whiffs. The Chemistry Index in 2026 weights club-partnership minutes against national-team minutes differently than it did in 2024 because a reader from Buenos Aires argued for it and was right [stat-verify, confirm with @data-analyst]. That feedback loop does not exist if the model is a black box.

The composite recalculates daily and immediately after every World Cup 2026 fixture, friendly, or significant squad announcement. Every match brief links back to this page. Every probability is yours to argue with.

[Build your bracket — free, no login →](/bracket)
[Subscribe to the daily briefing →](https://kickoracle.beehiiv.com/subscribe)

— *By M. Ribeiro · KickOracle desk*

---

## Frequently asked

### How does KickOracle predict World Cup 2026 matches?
The model weights six inputs: Elo rating (35%), squad chemistry (25%), xG profile (15%), morale (15%), tactical stability (5%), and familiarity (5%). The composite is calibrated against the Elo gap and mapped to a three-way probability via a logistic function fit on World Cup 2022, Euro 2024, and Copa América 2024 results.

### What is the model's hit rate?
62% rolling 30-day hit rate on international fixtures and 53% on club football [stat-verify, confirm with @data-analyst], as of publication. Calibration and Brier score on the Power Rankings appendix matter more than the headline number.

### Why anchor on Elo instead of the FIFA ranking?
Both work; Elo has a longer openly published history and reacts faster to recent results without losing long-run signal. The two agree most of the time.

### What is the Chemistry Index?
Squad cohesion from three signals: shared minutes between every pair of players in the squad, club-partnership overlap in the back four and midfield axis, and tactical-setup continuity across the qualifying cycle. It is the model's largest edge over bookmaker consensus — markets price stars and under-price chemistry.

### How often does the model update?
Daily at 02:00 UTC, and immediately after every World Cup 2026 fixture, friendly, or significant squad announcement.

### Where can I see the model being wrong?
The Daily Briefing's *Oracle was right / wrong* teardown runs every morning during the tournament. Misses are published on the blog under the *Where we were wrong* tag.

---

## Internal-link spec — pages that should link to /methodology

- **Homepage** — *Hit rate · 30d* tile and tooltip; "How calculated →" trailing link.
- **Every match brief at `/matches/[id]`** — small "Built on the model · methodology →" footer link beneath the probability strip.
- **Every team dossier at `/teams/[slug]`** — Chemistry Index module footer.
- **Power Rankings page** — calibration and Brier appendix links here for the long form.
- **Bracket builder at `/bracket`** — "What the model thinks" tooltip.
- **Pricing page at `/pricing`** — "Same methodology, different delivery" link from the Scout Pass column.
- **Every blog post that cites a model probability** — required inline link on first probability citation.
- **Daily Briefing footer** — every issue carries a link to methodology under *About the Oracle*.
- **Newsletter welcome sequence (email 2)** — "How the Oracle reads the match" call-out.

Schema: Article + FAQPage JSON-LD blocks. Article author: M. Ribeiro; publisher: KickOracle. FAQPage covers the six Q&A entries in the *Frequently asked* section above.
