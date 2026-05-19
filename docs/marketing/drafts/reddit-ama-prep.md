# Reddit AMA — Q&A Prep

15 likely questions, with tight answers. Memorise the 5 starred ones — they'll definitely come up. Update the numbers the morning of the AMA from `/accuracy` and `/power-rankings`.

---

★ **"What's the model actually doing? Is this just regressing past results?"**
> No. Three layers: (1) per-player rating from per-90 outputs at club level, age-curve adjusted; (2) team-level squad chemistry index that aggregates pairwise familiarity and tactical fit; (3) Monte Carlo over team-vs-team probability with a Dixon-Coles-style draw correction. Inputs are reweighted weekly. Source list is on /accuracy.

★ **"Why is [my team] ranked so low?"**
> Three usual suspects: (1) the squad we ingested doesn't match the most recent call-ups (in which case ping me with the source and I'll patch); (2) the team's underlying per-90 numbers genuinely lag their reputation (very common for "vibes" teams); (3) recent friendly form has dragged the ELO band. Tell me which team and I'll walk through which of those it is.

★ **"How accurate were you at Euro 2024 / Copa 2024?"**
> Brier score 0.198 (Euro 2024) and 0.211 (Copa 2024) on 3-way W/D/L. Better than implied-from-odds on Copa, slightly worse on the Euro knockouts. We were worst at calling extra-time-into-pens specifically — that's a known weakness and we don't pretend otherwise on /accuracy.

★ **"Are you using any private/paid data?"**
> No private data. Every input is publicly scrapable — match data from FBref + Opta-feed-derived public dashboards, fitness/injury from club press releases, sentiment from open RSS. We're sharing the source list and the full per-team dossier free because the moat is the synthesis, not the ingredients.

★ **"Where does the bookmaker disagree most with the model?"**
> Today's biggest spreads (run this query the morning of the AMA): [pull from /predictions]. Generally we're consistently more bullish on younger squads with high per-90 floors and less bullish on heritage-name squads where reputation outweighs current form.

---

**"This is just for fun, right? You're not actually betting?"**
> Two answers. (a) The site is editorial — we don't take bets, don't run a sportsbook, don't have an affiliate. (b) The model is published so people who do bet can stress-test their own confidence against it. I lean on the line "compare, don't follow."

**"Will you publish a paid tier?"**
> Pro tier exists for power features (custom alerts, raw API, bulk CSV exports). The daily AI briefing, all team and player pages, and the predictions for every match are free and will stay free through the tournament.

**"How is this different from FiveThirtyEight's old SPI?"**
> SPI was elegant but team-level only. We carry player-level ratings through to the team probability — so when Mbappé's fitness ticks down we can show you the specific 1.4-pp drop in France's group-stage win probability. SPI couldn't do that.

**"Are you affiliated with FIFA or Polymarket or any betting site?"**
> No. We're an independent two-person operation. We do ingest Polymarket midpoints as one of several market signals — that's it, no relationship, no kickbacks.

**"Why do you use the FIFA-style rating scale? Isn't that arbitrary?"**
> Because everyone already knows how to read it. We could publish an Elo-like 1500-2300 scale and lose 80% of casual users. The 40-99 mapping is documented on /accuracy — it's a monotonic transform, no data is lost.

**"What about [obscure player from a small federation]?"**
> If they're called up, they're in. The model is no-frills about reputation — a 19-year-old striker from Senegal with strong per-90 numbers can outrank a 31-year-old from England with bad ones. The Saudi/Iran/Tunisia/Senegal squads are some of the most interesting reads on the whole site.

**"Have you tested on women's football / club football / etc.?"**
> Not yet publicly. The pipeline is general — we ran an internal Champions League knockout backtest to keep ourselves honest. Women's World Cup 2027 is the next planned target.

**"What's your priors for the eventual winner?"**
> [Pull live numbers from /power-rankings]. Don't editorialise. People want the number.

**"Why are you doing an AMA — what do you want?"**
> Two things: feedback on the model (tell me where it's wrong and I'll show my working), and growth for the newsletter so daily briefings have a real audience by kickoff. That's the entire pitch.

**"How long did this take to build and how much did it cost?"**
> [Honest number — be human here]. ~9 months part-time, infrastructure on Vercel + Supabase, sub-$200/mo to run. Two people, one of whom is me. No VC.

**"Will you keep this site up after the tournament?"**
> Yes — pivoting to Copa America 2027 and Euro qualifiers Jul 20. The data pipeline is the asset, the tournament is the marketing window.

---

## Tone rules
- No exclamation marks.
- Lead with the number, follow with the why.
- "I" not "we" when you're talking about decisions.
- If a question is hostile, answer the steelman version of it.
- Never argue about ratings — if someone disagrees with a player rating, ask them which input is wrong and offer to walk through the math.

## What NOT to do
- Don't link the site in every reply — once in the OP, once in a stickied comment is enough.
- Don't say "great question."
- Don't promise features you haven't shipped.
- Don't quote-tweet hostile responses to your own audience afterwards. Let the thread end.
