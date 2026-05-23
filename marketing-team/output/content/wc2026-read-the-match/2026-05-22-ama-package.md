# Reddit AMA Package — KickOracle × World Cup 2026

**Task IDs**: P0-20 (mod outreach) + P0-21 (AMA execution)
**Drafted**: 2026-05-22
**Mod outreach send-by**: 2026-05-25
**AMA live**: 2026-05-28, 13:00–17:00 ET (4-hour founder window)
**Owner**: founder + @content-creator
**Compliance check**: no `博彩` (English-only file, but flagged for translators)

---

## Section 1 · Modmail copy (P0-20)

### 1a. r/soccer — modmail

**Subject**: AMA request — independent AI prediction model for WC 2026 (proposed 5/28)

**Body** (171 words):

```
Hi r/soccer mods,

I'm the founder of KickOracle — an independent, non-FIFA-affiliated AI prediction
platform covering all 48 teams headed to WC 2026. 19 languages, 10K Monte Carlo sims
per match, 42K newsletter subscribers.

I'd like to host an AMA on Thursday May 28, 13:00–17:00 ET — two weeks pre-kickoff.

Important on format:
- Non-promotional. The AMA is about the model, the methodology, the misses, and the
  calibration. Not about driving signups.
- Free public methodology. /methodology and /accuracy are open, no paywall, no login.
- No off-thread linking. The kickoracle.com link sits in a stickied first comment per
  your standard pattern — never in replies.
- Verification by whatever method you prefer — DM, photo, mod-mail of the LinkedIn.
- I commit 4 hours in-thread, answering top 30 by upvote, plus a 24-hour catch-up
  sweep.

Happy to move the date if 5/28 clashes. Open to constraints on flair, post type, or
verification format.

— u/[REDDIT_USERNAME_PLACEHOLDER]
KickOracle founder
```

**If they ask** (3-bullet prep):

- **"How do we know you're not just here to push the site?"** → "Fair. The /methodology page is open, /accuracy is open, the CSVs at /data are free with no signup. The AMA body has no link — only the stickied comment, which I'm happy for you to write or pre-approve. If I link inside a reply, remove it."
- **"What if you get hostile questions about specific teams?"** → "I answer the steelman version. I won't argue back. If a player rating is wrong, I ask which input they think is off and walk through the math. I've memorised the 15 most-likely questions; the 5 starred ones include the 'why is my team ranked low' question."
- **"We've had bad experiences with prediction startups before."** → "Understood. Two safeguards: (1) I'll pre-share the AMA body for mod review; (2) zero affiliate links, zero betting/tipping framing — KickOracle is editorial. If at any point in the thread it reads otherwise, lock it."

---

### 1b. r/worldcup — modmail

**Subject**: WC 2026 AMA — AI prediction model, 4 hours in-thread, 5/28

**Body** (149 words):

```
Hi r/worldcup mods,

I built KickOracle — an independent AI prediction platform for WC 2026. All 48 teams,
1,100 called-up players, 10K Monte Carlo sims per match, 19 languages.

With kickoff two weeks out, I'd like to do an AMA on Thursday May 28, 13:00–17:00 ET.

Why now: the model's group-stage probabilities, three contrarian calls, and the
methodology are all finalised. Two weeks out is when fans actually want to argue about
brackets — not the day-of when results start landing.

Format:
- Founder in-thread for 4 hours, then a 24-hour sweep on late comments.
- Link in stickied first comment only — never in replies.
- Open data + methodology — /methodology and /data require no login.

Verification however you'd like (DM, photo, LinkedIn). Happy to flex the date.

— u/[REDDIT_USERNAME_PLACEHOLDER]
```

**If they ask** (3-bullet prep):

- **"What value does this add over the existing power-ranking threads?"** → "Two things: published calibration (Brier 0.198 on Euro 2024, 0.211 on Copa 2024 [stat-verify, confirm with @data-analyst] — visible on /accuracy) and per-team divergence from bookmaker prices. Sub regulars already debate brackets; this just adds a transparent baseline."
- **"Will you spam the sub afterwards?"** → "No. One AMA, no follow-up posts, no organic seeding. If a comment thread asks me to do another, it goes through modmail first."
- **"Are you affiliated with FIFA / a sportsbook / Polymarket?"** → "No. Independent two-person operation. We ingest public Polymarket midpoints as one market signal among several — no relationship, no payment, no affiliate."

---

### 1c. Schedule note

Send both modmails **2026-05-25 by 09:00 ET**. That gives r/soccer mods 72h to verify and r/worldcup 72h to coordinate. If r/soccer pushes back the date, hold r/worldcup until r/soccer is locked — r/soccer is the larger thread and sets the tone.

---

## Section 2 · AMA OP + stickied comment (P0-21)

### 2a. Title (3 candidates, all ≤300 chars, "AMA" required)

1. **"I built an independent AI prediction model for WC 2026 — 48 teams, 10K sims per match, 19 languages. AMA about the model, the misses, and where the consensus is wrong."** (211 chars)
2. **"AMA: founder of KickOracle, the non-FIFA AI prediction platform — methodology, calibration, the contrarian picks, and what the model is still bad at."** (155 chars)
3. **"I run KickOracle (not FIFA-affiliated). 10K Monte Carlo sims, all 48 teams, published calibration. AMA about the model — including the bits that don't work yet."** (170 chars)

**Recommend #1** — leads with the build, not the brand. Reddit reads "I built" as authentic, "founder of" as marketing.

---

### 2b. AMA post body (≤350 words)

```
Two weeks out from kickoff. I run KickOracle — an independent AI prediction platform
covering all 48 teams going to WC 2026. Built it across nine months part-time, two
people, no VC, infrastructure under $200/month.

Quick credentials so this doesn't read as a stranger on the internet:

- Not FIFA-affiliated. Won't be. Independent fan companion, descriptively referencing
  the tournament — no logos, no licensing.
- Coverage: all 48 teams, ~1,100 called-up players with FIFA-style PAC/SHO/PAS/PHY/DEF
  ratings, all 80+ group-stage matches, all knockout brackets.
- Method: 10,000 Monte Carlo sims per fixture. Three input layers — per-player
  per-90 ratings (age-curve adjusted), squad chemistry index (pairwise familiarity +
  tactical fit), team-vs-team Monte Carlo with a Dixon-Coles-style draw correction.
- Calibration: Brier 0.198 on Euro 2024, 0.211 on Copa 2024 [stat-verify, confirm with @data-analyst] — both published. Better than bookmaker-implied probability on Copa, slightly worse on Euro knockouts.
- Distribution: 19 languages, 42K newsletter subscribers, 4.8-rated daily briefing.

I'm in-thread for 4 hours starting now. Then a 24-hour sweep on late comments by
upvote.

Ask me anything about:

- The model — methodology, inputs, what we ingest, what we don't.
- The predictions — group-by-group expected outcomes, the three biggest contrarian
  calls, where we diverge most from the bookmaker line.
- The bracket — calibration on every round, how the Dixon-Coles correction works for
  the knockout extra-time problem.
- Where the model is weakest. (Extra-time-into-pens, mostly. We don't pretend
  otherwise.)
- Why your favourite team is correctly ranked exactly where I have it.
- Build & cost — nine months, two people, sub-$200/mo infra. The honest version.

No pitch. No paid tier asks in this thread. The site link sits in the stickied first
comment — per the mods.

Have at it.
```

**Word count**: 318 words.

---

### 2c. Stickied first comment (≤120 words)

```
Per mod policy — the link lives here, not in the OP, not in replies.

- The site: https://kickoracle.com
- Methodology & input list: https://kickoracle.com/methodology
- Live calibration & hit-rate: https://kickoracle.com/accuracy
- Bracket builder (free, no login): https://kickoracle.com/bracket
- Open data CSVs (no signup): https://kickoracle.com/data

Daily Briefing newsletter — 42K subscribers, 4.8 rating, free, one click to subscribe
if you want the model's morning read each match-day. No upsell sequences:
https://kickoracle.com/newsletter

I'll be in-thread answering until 17:00 ET, then a 24-hour late-comment sweep. After
that, the thread is yours.
```

**Word count**: 111 words.

---

## Section 3 · 15-Q&A bank (P0-21)

> Voice: dry, data-led, founder voice, "I" not "we" when it's a build/decision question.
> All hit-rate numbers tagged `[CONFIRM]` need @data-analyst sign-off the morning of 5/28.

### Q1. "How accurate is your model — like, actually?"

**A**: Published numbers, not vibes. Brier score 0.198 on Euro 2024 and 0.211 on Copa 2024 [stat-verify, confirm with @data-analyst], both on 3-way W/D/L. For context, perfect = 0, random = ~0.333, average bookmaker = ~0.205. So we beat bookmaker-implied probability on Copa and lagged it slightly on the Euro knockouts. Headline hit rate: 62% int'l / 53% club [stat-verify, confirm with @data-analyst]. The two specific places the model is worst: extra-time-into-pens, and high-friendly-form teams whose underlying per-90 numbers haven't caught up. Both are flagged on /accuracy. The page updates after every match.

---

### Q2. "How is this different from FiveThirtyEight, Opta, or ESPN's predictions?"

**A**: FiveThirtyEight's SPI was elegant but team-level only — when a key player got injured, SPI couldn't tell you the specific probability delta. We carry per-player ratings *through* to team probability, so when Mbappé's fitness ticks down we surface a `[~1.4pp]` drop in France's group-stage win prob. Opta has the cleanest event data on the planet but doesn't publish a public consumer prediction product. ESPN's predictor is mostly entertainment — no published methodology, no calibration page. The actual differentiator: methodology and calibration are both open. You can argue with the model because you can see what it's doing.

---

### Q3. "Why should I trust an AI over my own gut?"

**A**: You probably shouldn't, fully. The model isn't a replacement for watching the game — it's a baseline to argue against. The honest pitch: it's read every called-up player's per-90 numbers across two seasons, you haven't. It will spot age-curve regressions and chemistry mismatches faster than vibes. But it's bad at things you're good at — narrative arc, manager psychology, the gut feel of a squad on the way up vs on the way down. Use it as a sparring partner. "Compare, don't follow" is the line. If your gut disagrees, that's interesting — and probably worth a comment in this thread.

---

### Q4. "What was the model's biggest miss?"

**A**: The model's biggest miss profile is knockout-stage matches that go to extra time. The probability distribution flattens once a fixture leaves regular time, and on Euro 2024's round-of-16 weekend we under-weighted the extra-time path for a heavy favourite who eventually advanced through it [specific game + exact pre-match probabilities: confirm with @data-analyst before AMA]. We tightened the Dixon-Coles draw correction afterwards but the knockout-stage tail is still the model's worst region. The other repeat-miss profile: tournaments where a team's press intensity outruns their per-90 data — Copa 2024 surfaced one of these. Fix in the pipeline. Both miss-profiles are listed on /accuracy with the input that broke.

---

### Q5. "What's the model's biggest contrarian call for WC 2026?"

**A**: Three, ordered by spread vs the bookmaker consensus. (Pull the live numbers the morning of the AMA — these are placeholders.) [CONTRARIAN-1: model has Team X at Y% vs market implied Z% — confirm with @data-analyst]. [CONTRARIAN-2 — same format]. [CONTRARIAN-3 — same format]. The pattern across all three: the model is consistently more bullish on younger squads with high per-90 floors and less bullish on heritage-name squads where reputation outweighs current form. Whether the model or the market is right will be answered in about six weeks. I'd rather be transparently wrong than fashionably hedged.

---

### Q6. "Are you affiliated with FIFA?"

**A**: No. Independent two-person operation. No licensing, no FIFA logos, no official wordmarks — we refer to "the 2026 World Cup" descriptively because that's what it is, and that's all you need. No relationship with FIFA, no relationship with a confederation, no relationship with a sportsbook. We ingest public Polymarket midpoints as one market-signal input among several — that is the entire extent of any third-party relationship, and there is no payment in either direction. If FIFA wants to license something they're welcome to email me.

---

### Q7. "What data does the model use?"

**A**: Everything is public. Match event data from FBref and Opta-feed-derived public dashboards. Fitness and injury from club press releases plus scraped post-match presser quotes. Sentiment from open RSS — about 200 football-desk feeds across 19 languages. Market data from Polymarket midpoints and three public bookmaker close prices. Squad rosters from federation announcements. Age-curve priors from a custom regression we built on the last 12 years of European top-five league data. Full source list with refresh cadence is on /methodology. No private data, no paid feeds, no scraped logins. The moat is the synthesis, not the ingredients.

---

### Q8. "How does the chemistry / morale measurement work?"

**A**: Two layers. Chemistry is a pairwise-minutes-shared matrix — for every pair of called-up players, how many competitive minutes have they actually played alongside each other in the last two seasons, weighted by tactical similarity of the systems they were playing in. Senegal's squad scores high here; England's scores lower than people assume. Morale is sentiment-derived — a rolling 30-day score on the federation's press coverage, scaled against the federation's own historical baseline so a notoriously-grumpy press corps doesn't artificially tank a squad. Both feed into the team-rating layer at about 12% weight combined. Full math on /methodology.

---

### Q9. "Is this free or paid?"

**A**: Mostly free. The public surface — 48 team dossiers, the bracket builder, the daily briefing newsletter, every per-match prediction, the full methodology, the calibration page, the open data CSVs — all free, no signup needed for most of it. The paid tier (Tournament Pass, $39.99) gates depth: the model's per-fixture value picks, premium chemistry deep dives, post-match teardowns, ad-free briefing. The paywall is depth, not access. You can use the model end-to-end without paying. If you want the daily morning read, the newsletter is free — 42K subs already on it.

---

### Q10. "Why 19 languages?"

**A**: Because the World Cup is the only sporting event where the entire planet watches the same matches at the same time, and most fan-facing prediction sites assume English. The 19 locales — EN, ES, PT, FR, DE, IT, NL, JA, KO, AR, ZH, plus eight more — cover the federations of 36 of the 48 qualified teams. Native editorial is EN/ES/PT only; the other 16 are model + LLM-translated with native-speaker review on the team dossiers. It's a moat no competitor has — and it was cheaper to build than people assume, because the model output is structured data, not prose.

---

### Q11. "Have you considered tipping / odds / betting integration?"

**A**: No, and not planned. KickOracle is an editorial fan companion, not a tipster product. The model publishes probabilities so people can argue with them — not so people can stake on them. There's no affiliate link, no sportsbook integration, no "lock of the day" framing, no promo codes. We do show divergence from bookmaker prices because that's interesting for understanding where the market is mispricing — but the frame is "look at this", not "back this". If you bet, stress-test your own confidence against the model. That's the line, and it's a deliberate strategic choice, not a temporary stance.

---

### Q12. "What's the biggest weakness of your model?"

**A**: Two, ranked. (1) Extra-time-into-pens calibration. The probability distribution flattens too fast once a knockout match enters extra time — penalty shootouts are basically a coin flip and the model knows that, but the path *into* the shootout is poorly modelled. We're tightening it match-by-match. (2) "Vibes" teams — squads whose underlying per-90 numbers lag their reputation, or vice versa, get re-rated slowly. England under a new manager is a classic case. Both are documented on /accuracy. The honest answer is the one nobody else publishes: every prediction model has tails, and we've labelled ours.

---

### Q13. "Can I see the methodology?"

**A**: Yes — /methodology is the full version. It covers: the three-layer model (per-player rating → squad chemistry → Monte Carlo), the input list with refresh cadences, the age-curve regression, the Dixon-Coles draw correction, the calibration math, and the published Brier scores. Plus the bits I'm less proud of — the extra-time tail, the lag on "vibes" teams, the manual review step on the morale signal. If you want the raw data behind it, /data is the open CSV dump, also no signup. If something on /methodology is unclear or wrong, ping me here and I'll fix it tonight.

---

### Q14. "What happens after the tournament?"

**A**: Pivots to Copa America 2027 prep through the back half of 2026, then Euro 2028 qualifiers, then the women's World Cup 2027. The data pipeline is the durable asset; the WC 2026 tournament is the marketing window that gets it in front of enough people to build a sustainable subscriber base. The site will keep updating daily through the international break calendar — same daily briefing, same calibration page. The 42K newsletter list is the thing we're actually building.

---

### Q15. "Why a founder AMA — what's the catch?"

**A**: Two honest reasons. (1) Feedback. The model is finalised but not perfect — the comments in this thread will surface input errors I haven't caught, and I'd rather hear them now than after the group stage. (2) Newsletter growth. The daily briefing needs a real audience by kickoff for the post-tournament product to make sense, and a Reddit AMA is the highest-quality discovery channel we have. That's it. No promo code, no time-limited offer, no upsell email sequence. If you sub to the newsletter, you get the daily briefing — same one everyone gets — and nothing else.

---

## Section 4 · Execution checklist (day-of runbook, 2026-05-28)

### T-7 days (2026-05-21) — DONE
- [x] AMA package drafted (this file).
- [x] 15-Q&A bank refreshed against current `/accuracy`.

### T-3 days (2026-05-25)
- [ ] Send modmail to r/soccer (1a) by 09:00 ET.
- [ ] Send modmail to r/worldcup (1b) by 09:00 ET.
- [ ] @data-analyst lock-in for confirming the 4 placeholder numbers by 5/27 EOD.
- [ ] Founder rehearses 5 starred Q&As (Q1, Q4, Q5, Q11, Q12) aloud.

### T-1 day (2026-05-27)
- [ ] @data-analyst confirms: `[hit rate]`, `[CONTRARIAN-1/2/3]`, `[~1.4pp Mbappé delta]`, plus current /accuracy Brier numbers if updated.
- [ ] Final mod confirmation on date + verification format.
- [ ] Pre-write 5 first answers (Q1, Q6, Q9, Q12, Q15) in draft tab — these are the most-likely opener questions. Goal: post each in <2 minutes when the AMA goes live.
- [ ] Set up Reddit notification piping to founder's phone.

### T-2 hours (2026-05-28, 11:00 ET)
- [ ] Pre-write 5 first answers in draft (above) finalised against tonight's /accuracy refresh.
- [ ] /methodology, /accuracy, /bracket, /data all green-lit, no 500s, mobile-checked.
- [ ] Newsletter signup flow tested (low-friction, no upsell sequence — just the briefing).
- [ ] Founder calendar blocked 13:00–17:00 ET, do-not-disturb on.
- [ ] @content-creator on standby for the cross-post tweets at T+4h.

### T-0 (13:00 ET)
- [ ] Post AMA OP (Section 2b) to r/soccer.
- [ ] Within 2 minutes, post stickied first comment (Section 2c).
- [ ] Within 5 minutes, post mirror AMA OP to r/worldcup (same body, swap "r/soccer" mentions).
- [ ] Pin browser tab. No other browser tabs open.

### T+0 → T+4h (13:00–17:00 ET)
- [ ] Founder live in-thread.
- [ ] Answer top-upvoted comment within 4 min of it becoming top.
- [ ] Quote-reply pattern: lead with the number, then the why.
- [ ] No "great question." No exclamation marks. No drive-bys.
- [ ] If a hostile comment lands: answer the steelman version. Never quote-tweet a hostile reply to KickOracle's own audience afterwards — let the thread end.

### T+4h (17:00 ET)
- [ ] Post auto-reply pin: "I'm signing off live-thread now. Will sweep late comments by upvote in the next 24 hours. Thanks for the questions."
- [ ] Stop refreshing the thread. Walk away for 60 minutes.

### T+24h (2026-05-29, 17:00 ET)
- [ ] Sweep late comments. Answer top 10 by upvote since 17:00 yesterday.
- [ ] Cross-post 3 highlight comment threads to X (founder account + @KickOracle): the best contrarian-call question, the best methodology question, the best "I disagree with your rating" exchange.
- [ ] Update `/accuracy` with the questions that exposed an input weakness — feed into the learnings file.
- [ ] Log results to `context/memory/2026-05-29.md`.

### KPI to hit
- 50+ comments
- 30+ upvotes on the OP
- 3+ "this is interesting / I want to read more" comments from established Reddit posters (>1k karma, >1yr account age)
- 200+ /methodology page views in the 48h post-AMA window (UTM-tagged from the stickied comment)
- 100+ newsletter signups attributable to the AMA (UTM `?utm_source=reddit&utm_campaign=ama-05-28`)

---

## 200-word executive summary

**Most-likely-asked questions** (top 5 by Reddit pattern + sub topic history): Q1 (accuracy), Q6 (FIFA affiliation — Reddit always asks this), Q9 (free or paid), Q5 (contrarian calls — most upvoted in Euro 2024 AMAs), Q12 (model weakness). Founder should be able to deliver each of these in <2 minutes from memory; pre-write them in a draft tab at T-2h.

**Five risk-cases the founder must pre-rehearse**: (1) a hostile "your rating of [England/Brazil/Germany] is wrong" comment — answer the steelman, ask which input is off, offer to walk through the math; (2) a "this is gambling-adjacent" challenge — Q11's firm-but-polite no, no defensiveness; (3) a "you're just FiveThirtyEight with worse data" comment — Q2 plus the per-player→team probability carry-through demo; (4) a methodology nitpick on the Dixon-Coles correction — concede the extra-time tail openly; (5) a "you're FIFA / a sportsbook / Polymarket" accusation — Q6 verbatim, no improvisation.

**Numbers @data-analyst must confirm before 5/27 EOD**: (1) current `/accuracy` hit-rate split (int'l vs club); (2) the 3 biggest model-vs-market divergence picks with both probabilities; (3) the Mbappé-fitness-delta example number in Q2; (4) current Brier scores if /accuracy has been refreshed since the 0.198/0.211 numbers in this draft.

— The KickOracle desk
