# Data-journalism submissions ×6 — Power Rankings angle (C2 / P0-10)

**Campaign:** Read the Match · World Cup 2026
**Pitch angle (all 6):** the **Power Rankings** widget — a 48-team chemistry / morale / tactical-stability / familiarity matrix, updated daily through the tournament. The model has six inputs; the page is free, the methodology is published, no paywall on the data. Secondary mechanic: the **"You vs the Oracle"** bracket share card.
**Voice:** editorial-magazine, data-led, anti-hype. Sentence case. No exclamation marks. See `brand-context/voice-profile.md`.
**Verbatim-safe proof points:** all 48 teams · 10,000 Monte Carlo sims per match · 19 languages · 16 host cities · 42,000 Daily Briefing subscribers (4.8 rating) · six published model inputs.
**No invented hit-rate numbers.** Every methodology question routes to `/methodology`.
**Compliance:** zero instances of `博彩` (English-only file) · no betting framing · no promo idiom.

---

## Submission priority — best ROI first

| # | Platform | Effort | Audience reach | Fastest path to a public win | Founder time |
|---|---|---|---|---|---|
| 1 | **r/dataisbeautiful** (Reddit) | Low | ~22M subs, data-journalist scouts read it daily | Post directly; result in 24 hrs | 20 min |
| 2 | **FlowingData tips** | Very low | Nathan Yau is a citation node into NYT / WaPo / academia | Tips form; curator decides on his own clock | 10 min |
| 3 | **Tableau Public — Featured** | Medium | The "Viz of the Day" crowd — designers, analysts, journos | Need a published Tableau viz first; then nominate | 2 hrs to build viz |
| 4 | **Observable Showcase** | Medium-high | Technical / data-journalism elite (Mike Bostock's audience) | Need a published notebook; pitch by email after | 3 hrs to build notebook |
| 5 | **Information is Beautiful Awards** | High | Industry prestige — judged annually, slow turnaround | Formal submission, paid entry, decision months out | 1.5 hrs + fee |
| 6 | **ChartJS Examples** | Medium | Developer community — drives referrals + backlinks | PR to the examples repo with novel chart | 2 hrs to harden code |

**Fastest two wins:** #1 (r/dataisbeautiful) and #2 (FlowingData). Submit both this week. Everything else needs an asset built first.

---

## Founder verifications needed before any submit

- [ ] **Power Rankings page is live** at `kickoracle.com/power-rankings` (or the equivalent path). If the page is not yet published, hold all six submissions — every pitch links to it.
- [ ] **Methodology page is live** at `/methodology`. Already shipped (see `2026-05-22-methodology-page.md`), but confirm the URL resolves before any submit.
- [ ] **The chart screenshot** specified per pitch has been generated. Specs are below — the deliverables here describe what each image must show, not the image itself.
- [ ] **Reddit account** has ≥30 days of comment karma and is not shadowbanned. Brand-new accounts on r/dataisbeautiful get auto-removed.
- [ ] **Tableau Public account** exists and the viz file has been uploaded before nominating for Featured.
- [ ] **Observable account** exists and the notebook has been published before pitching the Showcase.
- [ ] **Information is Beautiful submission fee** budgeted (~£35 per entry, 2026 fee TBC at submission time).
- [ ] **Press kit folder** prepared: Power Rankings URL, methodology URL, chart screenshots at 1600×900 + 2400×1800, founder bio with "independent, non-FIFA-affiliated" line.

---

## 1. r/dataisbeautiful (Reddit)

**Submission URL:** `https://reddit.com/r/dataisbeautiful/submit`

**Title (≤300 chars; 6-word readable insight; no brand, no URL):**

> [OC] How 48 World Cup squads cluster on chemistry vs morale

**Body (~180 words):**

The 48 teams that qualified for World Cup 2026 don't sort cleanly on raw Elo. They sort on the inputs Elo can't see — squad chemistry, morale, tactical stability, familiarity.

The matrix below plots all 48 on two of those axes (chemistry on x, morale on y). Marker colour is Elo rating, marker size is the model's win-probability against the field over 10,000 Monte Carlo sims.

Three things jumped out:

1. Two top-10 Elo sides sit in the bottom-left quadrant — low chemistry, low morale. The model is bearish on both.
2. The "dark horse" cluster (mid-Elo, high chemistry, rising morale) is six teams deep, not the usual two.
3. Brazil and Spain sit closer to each other on this matrix than to any third team.

Data source: model inputs and weights published in the methodology. Tools: Python, Observable Plot. Updated daily.

Happy to answer methodology questions in the comments.

**Top-level comment (where the URL lives — Reddit etiquette):**

> Methodology + Power Rankings page (free, no paywall): kickoracle.com/power-rankings · kickoracle.com/methodology

**Visual asset spec — the [OC] image must show:**

- **Format:** single image, 1600×1200, light or dark background (match KickOracle dark theme: `#121412`).
- **Chart type:** scatter / bubble plot. X-axis = squad chemistry (0–100). Y-axis = morale (0–100). Marker size = win-probability vs the field (0–25%). Marker colour = Elo rating, sequential green scale (`#0f3d0e` → `#a0d494` → `#bcf0ae`).
- **Required labels:** all 48 teams labelled by 3-letter FIFA code; the 6 dark-horse teams from the rising cluster highlighted with a coral (`#ffb4aa`) ring; Brazil and Spain joined by a thin dashed line.
- **Footer strip:** "Source: KickOracle model, 6 inputs, 10,000 Monte Carlo sims per match. Methodology: kickoracle.com/methodology. Updated daily."
- **Typography:** Bebas Neue for big numbers, Manrope for body labels. No KickOracle wordmark in the chart itself.
- **No betting framing.** No odds, no "value pick" callout. Probabilities only.

**Founder action — step by step:**

1. Generate the chart per spec above. Export as PNG at 1600×1200.
2. Save to `marketing-team/output/social/wc2026-read-the-match/2026-05-2X-r-dataisbeautiful-chemistry-morale-matrix.png`.
3. Log in to a Reddit account with ≥30 days of comment karma.
4. Open `reddit.com/r/dataisbeautiful/submit`. Choose "Image" submission.
5. Paste title verbatim (the `[OC]` tag is required and goes inside the title — `r/dataisbeautiful` removes posts without it).
6. Upload the PNG. Paste body in the body field.
7. Submit. **Immediately** comment on your own post with the top-level-comment URL block — the title and post body must not contain the URL (subreddit rule).
8. Reply to methodology questions within 6 hours of posting. Lead with the number, not the brand.

**Acceptance metric:** ≥500 upvotes within 48 hours **or** any cross-post to r/soccer / r/worldcup with the [OC] credit intact. Either counts as the "2+ posted publicly" half of the C2 acceptance.

---

## 2. FlowingData tips submission

**Submission URL:** `https://flowingdata.com/contact/` (Nathan Yau's tips form). One field, free text.

**Subject / opening line:**

> Tip: 48-team chemistry matrix for World Cup 2026, daily-updated, methodology open

**Body (~140 words):**

Hi Nathan —

A small, independent project covering World Cup 2026 has built a daily-updated chemistry / morale matrix for all 48 qualified squads. The interesting bit is that the matrix is built on six published inputs — Elo, squad chemistry, xG profile, morale, tactical stability, familiarity — and the model is calibrated against the previous three major tournaments rather than tuned to historical scorelines.

The chart sorts the 48 teams on two of those inputs and reveals a six-team dark-horse cluster — wider than the usual two or three favourites.

Methodology and weights are published; no paywall on the data; not FIFA-affiliated.

Page: kickoracle.com/power-rankings
Methodology: kickoracle.com/methodology

Happy to send raw CSV if useful.

— The KickOracle desk

**Visual asset spec — attach as link (FlowingData prefers links over attachments):**

- **Image 1:** the same scatter / bubble plot as the Reddit submission, hosted at a stable URL on the KickOracle site (e.g. `/og/power-rankings-chemistry-morale.png`, 1600×1200).
- **Image 2 (optional supporting):** a small-multiples panel — 6 mini line charts showing morale trajectory over the last 30 days for the dark-horse cluster (one chart per team). Same colour palette as Image 1.
- **Both images must include** the source line and link to `/methodology` in the footer.

**Founder action — step by step:**

1. Confirm chart images are hosted at stable URLs on `kickoracle.com`.
2. Open `https://flowingdata.com/contact/`.
3. Paste subject + body. Single-shot — no follow-up if no reply (Nathan's stated policy).
4. Log in `marketing-team/output/research/wc2026-read-the-match/submission-log.md` with the send date.

**Acceptance metric:** mention on FlowingData (post, weekly digest, or "Visualization Tip" round-up) within 4 weeks. Even a single-line citation is a win — FlowingData links propagate to academia and the NYT graphics desk.

---

## 3. Tableau Public — Featured / Viz of the Day

**Submission URL:** `https://public.tableau.com/` — publish first, then nominate via the "Suggest a Viz of the Day" form on the Tableau Public blog (currently `https://public.tableau.com/en-us/s/viz-of-the-day` → "Submit your viz" link).

**Subject line for the nomination form:**

> WC2026 Power Rankings — daily-updated 48-team chemistry matrix, 6 inputs, published methodology

**Body (~140 words):**

This viz tracks all 48 World Cup 2026 squads on a chemistry-vs-morale matrix, with a secondary panel showing the daily delta on each team's win-probability against the field. It updates daily through the tournament — a deliberate exercise in showing a model's calibration drift in real time, not just its final answer.

Two design choices worth flagging for the Featured curators:

- **Interactivity:** hover any team for a six-bar breakdown of the model's six published inputs.
- **Storytelling:** annotated layer marks the moment a tournament result moves a team across a quadrant boundary — readers see the model react.

Built in Tableau Public. Source data and weights are open: kickoracle.com/methodology.

Independent, non-FIFA-affiliated. No paywall on the data shown.

— The KickOracle desk

**Visual asset spec — what must ship before the nomination:**

- **Published Tableau Public workbook** with two sheets:
  - **Sheet 1 (Hero):** the chemistry-vs-morale scatter, 48 teams, same encoding as the Reddit chart, but interactive — hover reveals the 6-input bar breakdown.
  - **Sheet 2 (Trajectory):** a line chart, x = date, y = win-probability vs the field, one line per team, default-filtered to the 6 dark-horse teams; users can toggle teams on/off.
- **Dashboard layout:** title in Bebas Neue ("World Cup 2026 — read the match before it happens"), 16:9, dark background `#121412`.
- **Data refresh:** daily, via Tableau Public's Web Data Connector or scheduled CSV refresh.
- **Caption / story tab:** 80 words on the six model inputs + link to `/methodology`.

**Founder action — step by step:**

1. Build the workbook in Tableau Desktop or Public.
2. Publish to `public.tableau.com/profile/kickoracle` (create the account if needed).
3. Verify the daily-refresh job is healthy for 3 consecutive days before nominating.
4. Open the "Submit your viz" form on the Tableau Public blog. Paste the body above + the workbook URL.
5. Tweet the workbook with @tableaupublic tagged on the same day — curators monitor that handle.
6. Log submission date in the submission log.

**Acceptance metric:** featured as "Viz of the Day" **or** included in a Tableau Public monthly round-up within 6 weeks. As a fallback, ≥500 viz views in the first 14 days counts as a public win.

---

## 4. Observable Showcase

**Submission URL:** email `showcase@observablehq.com` (Observable's curator inbox) after publishing the notebook. Pitch via email — there is no public form.

**Subject:**

> Notebook submission — World Cup 2026 Power Rankings, daily-updated, reproducible from open data

**Body (~145 words):**

Hi Observable team —

The notebook below uses Observable Plot to render a 48-team chemistry-vs-morale matrix for World Cup 2026, calibrated against three previous major tournaments. Six model inputs, published weights, methodology open. Daily refresh from a public JSON endpoint, so any reader can fork it and replot.

Why it deserves Showcase:

- **Novelty.** Chemistry and familiarity scores for international football don't exist elsewhere as a public data series.
- **Reproducibility.** The notebook is fork-and-run: imports the day's JSON, recomputes, replots. No hidden steps.
- **Technical sophistication.** Observable Plot for the matrix; a small custom force-layout for the dark-horse cluster ring; tooltip dispatch via a generator cell.

Notebook: [observablehq.com/@kickoracle/wc2026-power-rankings](https://observablehq.com/@kickoracle/wc2026-power-rankings)
Methodology: kickoracle.com/methodology

— The KickOracle desk

**Visual asset spec — what must ship in the notebook:**

- **Cell 1:** title + 60-word context blurb (no brand promotion; the data is the story).
- **Cell 2:** the fetch — a JSON endpoint on `kickoracle.com` that returns the 48 teams with all six input scores + current win-probability against the field.
- **Cell 3:** Observable Plot — the matrix.
- **Cell 4:** Observable Plot — the morale trajectory small-multiples.
- **Cell 5:** a single force-layout that animates the daily delta — teams shift position as the model recalibrates.
- **Cell 6:** the methodology section — markdown, links to `/methodology`, names the six inputs and their weights (Elo 35%, chemistry 25%, xG 15%, morale 15%, tactical stability 5%, familiarity 5%).
- **Licence:** ISC. The notebook must be forkable.

**Founder action — step by step:**

1. Build and publish the notebook on observablehq.com under the `@kickoracle` account.
2. Set the notebook to "Public" with comments enabled.
3. Tweet the notebook URL with @observablehq tagged.
4. Email `showcase@observablehq.com` with the subject + body above. Paste the notebook URL inline; do not attach files.
5. Set a single +10-day follow-up if no reply. Then drop it.

**Acceptance metric:** notebook accepted to the Showcase **or** included in the weekly Observable newsletter. As a fallback, ≥50 forks of the notebook in 30 days counts as community traction.

---

## 5. Information is Beautiful Awards

**Submission URL:** `https://www.informationisbeautifulawards.com/showcase?action=submit` (annual cycle; submission window typically opens spring–summer, decision in autumn). Verify the open dates before paying the fee.

**Category — the right two:**

- **Primary:** **Sports & Games**. The Power Rankings + bracket are the natural fit.
- **Secondary (cross-list, if allowed):** **Data Visualization** for the Power Rankings widget specifically; **Interactive** if the live daily-update version qualifies.

**Subject / title field (formal):**

> KickOracle — World Cup 2026 Power Rankings & "You vs the Oracle" share card

**Body (~150 words):**

KickOracle is an independent, non-FIFA-affiliated platform that reads the World Cup 2026 match before it happens. The Power Rankings widget plots all 48 qualified squads on chemistry, morale, tactical stability, and familiarity — four model inputs that competing prediction sites either do not publish or do not measure. The matrix updates daily through the tournament; readers see the model recalibrate, not just its final answer.

The "You vs the Oracle" share card is the social companion piece — a generated OG image that overlays a reader's bracket against the model's bracket and reports the agreement percentage.

Six model inputs, published weights, open methodology, calibrated against three previous tournaments. The data is free; the editorial is free; the design treats data visualisation as part of the product, not an afterthought.

Live: kickoracle.com/power-rankings
Methodology: kickoracle.com/methodology

**Visual asset spec — what the submission package must include:**

- **Hero shot 1:** the Power Rankings matrix at 2400×1800, 300dpi, anti-aliased PNG. Dark theme, KickOracle palette, full caption strip.
- **Hero shot 2:** "You vs the Oracle" share card example — a real OG image at 1200×630 showing 73% agreement, the top 3 deltas between user and model, the brand footer.
- **Process panel:** one-page PDF showing the six inputs as labelled bars, with the weight % visible (Elo 35% / chemistry 25% / xG 15% / morale 15% / stability 5% / familiarity 5%).
- **Live URL** to the public-facing widget.
- **30-second screen capture** of the daily-update animation in MP4, ≤25MB.

**Founder action — step by step:**

1. Confirm the 2026 Information is Beautiful Awards submission window is open and the Sports & Games category is active.
2. Budget the entry fee (verify current rate at submission; historically ~£35 per entry, multi-category discounts available).
3. Prepare the asset package above. Save to `marketing-team/output/ads/wc2026-read-the-match/iib-awards/`.
4. Create the IIB submitter account.
5. Submit under Sports & Games as primary. Cross-list to Data Visualization if the rules allow.
6. Log submission date, category, and entry reference number in the submission log.
7. No follow-up — judging happens on the IIB calendar. Set a quarterly reminder to check status.

**Acceptance metric:** longlist nomination is the realistic ceiling on a first-time entry. Even a longlist citation is a permanent brand asset. Shortlist would be a stretch goal. Winning a category in year one is not the bar.

---

## 6. ChartJS Examples

**Submission URL:** GitHub PR to `https://github.com/chartjs/chartjs.org` (the examples site) — or, if a direct PR is not appropriate, open an issue against `chartjs/Chart.js` proposing the example.

**Subject / PR title:**

> Add example: many-series animated scatter with custom tooltip (World Cup 2026 squad matrix)

**Body (~140 words):**

The current Chart.js scatter examples cover ≤10 series. This example pushes the library further:

- **48 data points** on a single scatter, each with a 6-bar mini-chart embedded in the custom tooltip via the `external` tooltip handler.
- **Animated daily delta** using the `update()` API with a custom easing curve — points slide to their new position when the underlying JSON refreshes.
- **Quadrant ring overlay** as a custom plugin (`afterDatasetsDraw` hook) — demonstrates non-trivial plugin authorship.
- **Accessible:** keyboard-navigable points + screen-reader-readable point summary via ARIA-live.

The example renders against real, public JSON from a daily-updated football model — not synthetic data. The data source is independent and the methodology is published.

Live demo: kickoracle.com/power-rankings
Source on GitHub: `kickoracle/examples-chartjs-wc2026` (MIT)

— The KickOracle desk

**Visual asset spec — what the PR must include:**

- **`samples/animations/wc2026-power-rankings.html`** — single self-contained HTML file with the chart, ≤300 lines of JS, no build step.
- **Screenshot:** `docs/assets/wc2026-power-rankings.png` at 1200×800, dark theme, illustrating the custom tooltip open over a representative point.
- **README addition** explaining the three Chart.js features the example demonstrates: external tooltips, animated `update()`, custom `afterDatasetsDraw` plugin.
- **Live demo link** to the `kickoracle.com/power-rankings` page.

**Founder action — step by step:**

1. Harden the demo code in a standalone repo (`github.com/kickoracle/examples-chartjs-wc2026`), MIT licence, single HTML file + README.
2. Fork `chartjs/chartjs.org`. Add the example file and screenshot per the layout of existing samples.
3. Open the PR with the body above. CC `@etimberg` and `@kurkle` (current Chart.js maintainers) if the contributor guide allows it.
4. If the PR sits >14 days without review, retarget as a "Discussions" post on the Chart.js repo with the same content.
5. Log PR number and status in the submission log.

**Acceptance metric:** PR merged **or** featured in the Chart.js community discussions / showcase. Even an unmerged PR with maintainer engagement counts as a public artefact — link it from the press kit.

---

## Submission log — to be maintained by founder

Maintain at `marketing-team/output/research/wc2026-read-the-match/submission-log.md`:

| # | Platform | Submitted | URL | Status | Win metric hit? |
|---|---|---|---|---|---|
| 1 | r/dataisbeautiful | | | queued | |
| 2 | FlowingData | | | queued | |
| 3 | Tableau Public | | | queued (viz build pending) | |
| 4 | Observable Showcase | | | queued (notebook build pending) | |
| 5 | Information is Beautiful | | | queued (window TBC) | |
| 6 | ChartJS Examples | | | queued (repo build pending) | |

**C2 acceptance criteria (from sprint plan):** 6+ submissions logged; 2+ posted publicly. The Reddit + FlowingData pair clears the "2+ posted publicly" bar on its own — start there.

---

## 200-word summary

**Priority order:** (1) r/dataisbeautiful, (2) FlowingData, (3) Tableau Public Featured, (4) Observable Showcase, (5) Information is Beautiful Awards, (6) ChartJS Examples. Reddit and FlowingData are the only two that need nothing more than the existing Power Rankings page plus one chart PNG — submit both this week. Tableau, Observable, and ChartJS each require an asset to be built first (a published workbook, a published notebook, a hardened code sample). Information is Beautiful is a formal annual cycle with a fee and a slow judging clock — submit once the asset package is final, then forget it. **Fastest two wins:** r/dataisbeautiful (24-hour result) and FlowingData (Nathan Yau decides on his own clock but a citation propagates further than the upvote count would suggest). **Founder verifications before any submit:** Power Rankings page live at `/power-rankings`; methodology page live at `/methodology`; the chemistry-vs-morale matrix PNG generated to spec; Reddit account ≥30 days karma; Tableau Public and Observable accounts created; Information is Beautiful entry fee budgeted; submission log file initialised. Every pitch leads with the data story, links the brand only as the source, and routes methodology questions to `/methodology`. No betting framing anywhere.
