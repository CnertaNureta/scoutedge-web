# QA Review: en
- Overall score: 8.6/10
- Sub-scores: native 9/10 · SEO 9/10 · localization 10/10 (SOURCE — N/A) · conversion 8/10 · factual 7/10 · compliance PASS

> Note: `en` is the SOURCE locale. There is no separate localized `en.md` artifact — the "first SEO pass" was applied directly to `messages/en.json`, so this is a pure SEO + conversion + fluency audit of the source page. The "too close to English" dimension is skipped and localization depth is scored 10 by convention.

## Main issues
1. **HIGH — Model-weight numbers contradict each other across the page (factual consistency).** The same prediction model is described with three different weightings:
   - `predictionsPage.methodFifa` etc. (lines 484–491): FIFA **35%** + Chemistry 30% + Morale 15% + **Stability & Familiarity 20%** = 100%.
   - `geo.methodologyFormulaBody` (line 2411): FIFA **35%** + Chemistry 30% + Morale 15% + Stability **10%** + Familiarity **10%** = 100%.
   - `geo.homeFaqsAnswer2` (line 2369): FIFA **40%** + Chemistry 30% + Morale 15% + Stability **10%** + Familiarity **5%** = 100%.
   The "40% FIFA / 5% familiarity" line in the home FAQ is the outlier and disagrees with the canonical methodology page (35% / 10%). For a product whose entire trust pitch is "public, transparent weights," a self-contradicting weight table is the single biggest credibility risk on the page. **This key (`geo.homeFaqsAnswer2`) is OUT of the in-scope patch list, so it is flagged here only — fix it in the same pass that owns `geo.*` / `predictionsPage.*` and pick ONE canonical split (recommend the methodology-page 35/30/15/10/10).**
2. **MEDIUM — Home primary CTA is generic SaaS copy and mildly off-positioning.** `cta.title` "Premium Intelligence Awaits" + `cta.button` "Subscribe to Premium Intel" reads like a template and the word *Subscribe* implies a recurring plan, which rubs against the product's own "unbundled, no subscription traps" pricing story (the in-tournament product is a one-time **Tournament Pass $39.99**). Tightening this to the concrete Pass is both a conversion win (price anchor + objection pre-empt) and a consistency fix.
3. **LOW — `home.blogTitle` = "Blog" is an SEO-dead H2.** The literal word "Blog" carries zero keyword value as a section heading; the page's own `blogPage.heading` is "World Cup 2026 Blog." The home tool-card H2 and its description can front-load "World Cup 2026 analysis/guides" with no downside.
4. **LOW — `meta.description` "who-will-win reads, updated daily" is slightly unidiomatic.** "reads" is in-house jargon; "who-will-win **picks**" matches how the *2026 fifa world cup winner prediction* (260) / *who will win 2026 world cup predictions* (210) clusters are actually phrased, at no length cost (current 154 → 150 chars).
5. **NOTE — minor redundancy between `features.matches` ("Match Schedule") and `home.fullScheduleTitle` ("Full Schedule").** Both target schedule intent; not worth churning, but if a future pass consolidates the home grid, differentiate them (e.g. "Match Schedule" → fixtures-with-predictions; "Full Schedule" → dates/venues).

## Revised version (recommended edits)
- **Revised SEO title:** *(no change — already 59/60 chars and front-loads the primary term)* `World Cup 2026 Predictions & AI Group Analysis | KickOracle`
- **Revised meta description:** `World Cup 2026 predictions and win probabilities for all 48 nations. AI match forecasts, group analysis, full schedule, and who-will-win picks, daily.` (150 chars)
- **Revised H1:** *(no change — strong)* `World Cup 2026 predictions.` / `AI win probabilities for all 48 nations, updated daily.`
- **Revised H2s (home tool-cards / sections):**
  - `home.blogTitle`: "Blog" → **"Analysis & Guides"**
  - All other home H2s (Group Analysis, Full Schedule, Countdown, Compare Teams) are already keyword-led and **kept as-is**.
- **Rewritten weak sections (quote old → new):**
  - `cta.title`: "Premium Intelligence Awaits" → **"Go deeper with a Tournament Pass"**
  - `cta.button`: "Subscribe to Premium Intel" → **"Get the Tournament Pass — $39.99"**
  - `cta.description`: "Get full AI predictions, scouting reports, real-time fitness tracking, and win-probability analytics for every match of the World Cup 2026." → **"Unlock full AI predictions for all 104 matches, plus team dossiers and win-probability analytics — one Tournament Pass, no subscription, through the final."**
  - `home.blogDesc`: "Plain-English analysis, tournament essays, and World Cup 2026 guides." → **"Plain-English World Cup 2026 analysis, tournament essays, and matchday guides — written for fans, not algorithms."**

## SEO checklist
- **Primary kw ("world cup 2026 predictions", US 590 / KD 23):** PASS — front-loaded in `meta.title`, `meta.description`, `hero.headlineLine1`, and repeated naturally across home tool-cards. Exact-match phrase leads the H1.
- **Secondary kws (groups / schedule / who-will-win / when-is / where-is):** PASS — `home.groupAnalysisDesc` ("group analysis: all 12 groups… qualification odds"), `home.fullScheduleTitle/Desc`, `home.countdownDesc` opens with "When is the World Cup 2026?" (8,100 vol), `features.predictionsDesc` carries "pick who will win the World Cup." Good bridge-term coverage for an analysis page that can't realistically rank the 90k-vol *tickets* head terms.
- **Intent match:** PASS — informational/transactional hybrid handled correctly: free predictions/briefing lead, paid Tournament Pass is the secondary ask (reinforced by the proposed `cta` rewrite).
- **No keyword stuffing:** PASS — "World Cup 2026" density is high but reads naturally; each repetition sits in a distinct tool-card context. No awkward exact-match cramming.
- **Title + meta + H1 + H2 + FAQ optimized:** MOSTLY PASS — title/meta/H1 strong; H2s strong except the generic "Blog" (fixed above). The `geo` home FAQ is well-built for AI/featured-snippet capture (covers what/how/accuracy/free/cadence/coverage/independence/data) — but see factual issue #1 for the weight contradiction inside `homeFaqsAnswer2`.

## Native speaker review notes
- **"who-will-win reads/picks":** "reads" is borderline insider jargon (common in betting/analyst Twitter, less so in mainstream US/UK fan English). "picks" or "predictions" is safer for the meta surface. Recommended change is low-risk; validate against CTR if tracked.
- **"qualification odds" (`home.groupAnalysisDesc`):** reads as a neutral analytic phrase in US-UK-CA-AU English (= chance of advancing), NOT a sportsbook offer — keep. No compliance concern.
- **"coupons" / "forum clutter" (`hero.subtitle`, `home.ctaBody`):** strong, idiomatic, on-brand differentiator copy. Keep verbatim.
- **Register:** consistently confident-editorial, fan-facing, lightly contrarian ("context, not coupons"). Coherent across hero, trust strip, and FAQ — no register drift in the in-scope keys.
- **Needs-SEO-validation:** the proposed `cta` price anchor ("— $39.99") assumes the Tournament Pass price stays $39.99 through launch; if pricing is volatile, drop the figure from the button and keep it in the description only.
- **Compliance:** PASS for all in-scope home surfaces. The product is correctly framed as independent analysis ("not a sportsbook," "qualification odds," "win probability"). "Bookmaker odds / serious bettors / betting desks" language exists only in out-of-scope Scout-Pass/pricing blocks and is explicitly permitted per product positioning (analysis tool comparing against market benchmarks, not an affiliate sportsbook). No CN ban term applies (English locale).
