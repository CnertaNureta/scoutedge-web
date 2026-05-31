# QA Review: hu
- Overall score: 8.4/10
- Sub-scores: native 9/10 · SEO 7/10 · localization 9/10 · conversion 8/10 · factual 8/10 · compliance PASS

This is a strong, genuinely-localized page (not a translation). The localization-rationale work is real: "kupon" correctly dropped (it reads as a Tippmix bet-slip, not clickbait), the neutral-spectator framing for non-qualified Hungary is handled with respect, "magyar idő szerint" is woven in as a genuine local pain-point, and the anti-`fogadóiroda` independence angle is well-judged for a Tippmix-dominated market. The second-round work is therefore **narrow**: one real spelling bug, one duplicate-CTA UX defect, two keyword gaps on the highest-value surfaces, and one out-of-scope factual inconsistency to flag for the owner.

## Main issues
1. **SEO — "tippek" is missing from meta.title and meta.description.** The brief flags `foci VB 2026 tippek` as the high-volume *transactional* term and the strategy doc lists "foci VB 2026 tippek" as a primary cluster member. The current title/description target `foci vb 2026` + `előrejelzések` + `csapatelemzés` + `magyar idő szerint` well, but never use the word Hungarians actually type when they want picks: **tippek**. This is the single biggest second-round lever. (in scope: `meta.title`, `meta.description`)
2. **Bug — spelling: "kerétmélység" → "keretmélység"** in `features.powerRankingsDesc` (é for e). Visible homepage copy with a typo. (in scope: `features.powerRankingsDesc`)
3. **Conversion/UX — duplicate hero CTA.** `hero.cta` and `hero.ctaTertiary` are the *identical* string "Mind a 48 csapat elemzése". In the EN source these are two distinct buttons (`cta` = "See AI Predictions", `ctaTertiary` = "Explore All 48 Teams"). Shipping two buttons with the same label is a real conversion defect, and it wastes the most prominent button on the page — the primary CTA no longer drives to predictions and drops the `AI előrejelzések` / `tippek` keyword. Fix `hero.cta`; leave `hero.ctaTertiary` as the teams button. (in scope: `hero.cta`)
4. **Native — "mérkőzésnapra" is the calque the brief told us to avoid.** `hero.emailCaptureHeadline` uses "minden mérkőzésnapra" — the strategy doc's "Terms to AVOID" list explicitly flags "mérkőzésnap" (calque of *match day*) and recommends "forduló". Easy native upgrade. (in scope: `hero.emailCaptureHeadline`)
5. **Factual — methodology weights diverge from source (OUT OF SCOPE, flag only).** `predictionsPage.methodFifa` = "FIFA-rangsor (40%)" and `methodStability` = "Stabilitás és összeszokottság (15%)". The EN source is **35%** FIFA + **20%** stability (chemistry 30% + morale 15% unchanged). The HU file invented 40/15. Note this matters given the recent repo commit *"correct FAQ weights"* — the EN source is the truth. These keys are **not** in my patch scope, so I am flagging rather than patching. Owner should correct to 35% / 20%.
6. **Minor (no change recommended) — `meta.tagline` carries no SEO weight.** "Olvasd el a meccs forgatókönyvét — még a kezdőrúgás előtt" is a lovely brand line and works as the hero H1, but it is keyword-free. That is fine *because* the real H1 (`hero.headlineLine1`) is keyword-rich ("Foci VB 2026: 48 csapat, 104 mérkőzés"). Leaving the tagline poetic is the right call; noting only so it isn't mistaken for an SEO surface.

## Revised version (recommended edits)
- **Revised SEO title:** `Foci VB 2026 előrejelzések és AI tippek | KickOracle` (52 chars — adds the transactional "tippek" while keeping front-loaded `Foci VB 2026 előrejelzések`)
- **Revised meta description:** `Foci VB 2026 előrejelzések és napi AI-tippek: csapatelemzés, menetrend magyar idő szerint, győzelmi esélyek. Mind a 48 csapat, 104 meccs — ingyen.` (146 chars — adds "tippek", keeps `magyar idő szerint`, `csapatelemzés`, 48/104, ingyen)
- **Revised H1:** No change. `hero.headlineLine1` ("Foci VB 2026: 48 csapat, 104 mérkőzés.") is already strong and keyword-front-loaded.
- **Revised H2s (home tool-cards / sections):** No churn recommended — they are already keyword-aligned and natural. Specifically keeping as-is: `home.groupAnalysisTitle` ("Csoportelemzés és csoportok esélyei"), `home.fullScheduleTitle` ("Foci VB 2026 menetrend és helyszínek" — captures `foci vb 2026 helyszín`, vol 110), `home.countdownTitle` ("Mikor kezdődik a foci VB 2026?" — strong question-intent capture), `home.compareTeamsTitle`, `home.ctaHeadline` ("Lényegre törő foci VB 2026 elemzés"). These are good; do not touch.
- **Rewritten weak sections (quote old → new):**
  - `hero.cta`: `"Mind a 48 csapat elemzése"` → `"AI előrejelzések és tippek"` (de-duplicates the two hero buttons and restores the EN primary-CTA intent + keyword)
  - `hero.emailCaptureHeadline`: `"Kapj ingyenes előrejelzést minden mérkőzésnapra."` → `"Kapj ingyenes előrejelzést minden fordulóra."` (removes the flagged *match day* calque)
  - `features.powerRankingsDesc`: `"...forma, csapatkémia és kerétmélység kombinációjából..."` → `"...forma, csapatkémia és keretmélység kombinációjából..."` (spelling fix)

## SEO checklist
- **Primary kw (`foci vb 2026` / `vb 2026 előrejelzések`):** PASS — front-loaded in title, hero headline, and tool-cards. Patch keeps it first.
- **Secondary kw (`tippek`, `csapatelemzés`, `menetrend magyar idő szerint`, `foci vb 2026 helyszín`, `szorzók összehasonlítása`):** PARTIAL → FIXED by patch. `csapatelemzés` and `magyar idő szerint` already present; `helyszín` covered in `fullScheduleDesc`/`fullScheduleTitle`; `szorzók összehasonlítása` covered in nav. **`tippek` was missing on meta surfaces** — added in the patch.
- **Intent match (mixed informational + transactional):** PASS — informational is well covered; the patch closes the transactional gap by surfacing "tippek" on title/description and the primary CTA.
- **No keyword stuffing:** PASS — density is natural; "Foci VB 2026" repeats are spread across distinct surfaces, not crammed into one string.
- **title + meta + H1 + H2 + FAQ optimized:** title/meta → improved (tippek added); H1 → already optimized (no change); H2s → already optimized (no churn); FAQ (in hu.md) → strong and locally specific (time-zone, not-qualified, independence, Torna Bérlet ROI) — no change needed.

## Native speaker review notes
- **"AI előrejelzések és tippek" (new `hero.cta`)** — confirm register; "tippek" is the natural transactional word and reads cleanly on a button. Alternative if a verb is preferred: "Nézd az AI-tippeket".
- **"forduló" vs "mérkőzésnap"** — the brief is explicit; "minden fordulóra" is the native phrasing. Confirmed against the AVOID list in hu.md.
- **"keretmélység"** (one word, fixed) vs "keretmélység" — standard compound; the only change is removing the erroneous accent.
- **`fogadóiroda` usage** — all homepage instances are anti-bookmaker independence framing ("liga- és fogadóirodai kötöttség nélkül", "reklám és fogadóirodai szponzor nélkül"). Compliant with the locale rule (fogadóiroda only in independence framing). No "博彩" applies (Hungarian surface).
- **Needs-SEO-validation:** "tippek" vs "fogadási tippek" — the bare "tippek" is correct here; "fogadási tippek" would drift toward betting framing and should be avoided for compliance. Keep "tippek".
- **Out-of-scope factual flag (owner action):** correct `predictionsPage.methodFifa` to 35% and `methodStability` to 20% to match the EN source and the recent "correct FAQ weights" commit. Not patched here (key not in scope).
- **Loanword check:** "AI" (vs "MI") — the homepage hero/features mix "AI" and "MI" across the file (hero uses "AI", inner pages use "MI"). Not a homepage-blocking issue, but worth a consistency pass project-wide; left untouched to avoid churn outside the brief.
