# Tweet thread — 2026-05-25

**Angle**: Most football AI brags when accuracy goes *up* after adding data; we just shipped the opposite and the honesty itself is the wedge — 242-match extended backtest, top-1 accuracy fell from 50.6% to 45.5%, and we're publishing it anyway because Brier + calibration error are the only numbers that matter 17 days from kickoff.

**Hook tweet** (267 chars):
> Most football AI brags when accuracy goes up after adding more data. That's a red flag.
>
> This week we 4×'d our backtest sample. Our top-1 accuracy *fell* — from 50.6% to 45.5%.
>
> We're shipping it anyway. Here's why the number that dropped is the one you should trust. 🧵

**Tweets 2–5**:

- **Tweet 2** (243 chars):
  > Original sample: 116 matches, Euro 2024 + Copa 2024. Top-1 50.6%. Brier 0.698.
  >
  > Extended sample: 242 matches across WC22, Euro20, Copa21, AFCON21 + the 2024 set. Top-1 45.5%. Brier 0.754. Log-loss 2.94. ECE 0.222.
  >
  > More data → harder problem. That's the honest read.

- **Tweet 3** (266 chars):
  > Why does the bigger sample look worse? Different refs, different climates, different surfaces, six years of rule and style drift.
  >
  > Euro+Copa 2024 was easy mode. The full set is *honest* mode.
  >
  > Calibration is the job. Chasing hit-rate is how predictors lie to themselves.

- **Tweet 4** (260 chars):
  > Most "AI picks the winner" tools quote one accuracy number and never publish a Brier score.
  >
  > Top-1 hit-rate on one tournament is one bracket away from a coin flip.
  >
  > Brier + ECE tell you whether the model *should have been* as confident as it sounded. That's the read.

- **Tweet 5** (236 chars, with link):
  > We run this model on every WC2026 fixture from June 11 — every match, per-team, against the bookmaker line.
  >
  > If the read disagrees with you, the disagreement *is* the product. No 100% promises. Just the cleanest prior in the room.
  >
  > kickoracle.com

**Why this works**:
Pace check is red — $0 revenue, 17 days to kickoff, $1,818/day needed to hit the $100K target by July 19. The dominant content angle today is squad reveals (Spain dropped, USMNT tomorrow), and the morning draft already covers that lane. The evening slot needs a *non-reactive*, brand-defining angle that pulls signups from the "skeptical of AI picks" segment — the exact audience our editorial voice was built for. Yesterday's commit (3d2a269: extended backtest 242 matches) gives us a real, verifiable, contrarian data point: accuracy *fell* with more data. That's catnip for serious bettors and tipsters who already distrust 95%-accuracy clickbait. Citing the genuine 45.5%/0.754 numbers (per R003 — real backtest, source of truth `src/data/backtest-2024.json` + `backtest-extended.json`) is on-policy here because the *frame* of the thread is editorial honesty; puffery would defeat the angle. Last tweet drives to kickoracle.com root — the home magazine layout shipped 57a08aa already showcases the per-match editorial treatment the thread is selling. Conversion path: thread → root → tournament pass.

**Compliance check**:
- [x] No "博彩" (English-only thread; CN surfaces untouched)
- [x] No "bet" / "gambling" language; uses "predictor" / "model" / "bookmaker line"
- [x] All numbers (50.6%, 45.5%, 0.698, 0.754, 2.94, 0.222) traceable to `src/data/backtest-2024.json` and `src/data/backtest-extended.json` (commit 3d2a269)
- [x] No marketing puffery numbers (62%/53% deliberately *not* used — angle is honesty)

**Founder action**:
- [ ] Review the 5-tweet sequence; flag anything that overstates
- [ ] Confirm we want to publish real backtest numbers on social before the methodology page is finished (it's already implied by R002 that methodology page must use real numbers — social thread is a forcing function for finishing it)
- [ ] Post the thread between 19:00–21:30 SGT for max US-evening + EU-late overlap
- [ ] Pin the hook tweet to the kickoracle X profile for 48h

**Do not auto-post**. Status: DRAFT — needs founder review.
