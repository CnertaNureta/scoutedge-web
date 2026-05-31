# QA Review: fa
- Overall score: 6/10
- Sub-scores: native 8/10 · SEO 8/10 · localization 8/10 · conversion 7/10 · factual 3/10 · compliance PASS

The Persian copy is, on the surface, the strongest localization in this set: it reads like genuine Varzesh3/Tarafdari sports-desk register, front-loads the primary keyword (پیش‌بینی جام جهانی ۲۰۲۶), and adds a real local hook (تیم ملی ایران / گروه G). But it ships a hard factual error that contradicts the project's OWN fixture data, plus a methodology-weight regression against the corrected English source. Both must be fixed before this can be called "done." The factual error is the kind that destroys credibility with exactly the audience the page is courting (Iranian football fans know their own group).

## Main issues

1. **CRITICAL — Wrong Group G opponents (invented "New Zealand", Portugal dropped).** The copy repeatedly states Iran's Group G is **بلژیک، مصر و نیوزیلند** (Belgium, Egypt, New Zealand). The project's authoritative data (`src/data/match-fixtures.ts:88` and `src/data/seo-meta.ts:264-275`) defines **Group G = Portugal, Iran, Belgium, Egypt**. New Zealand is NOT in this group at all; Portugal — Iran's Match-Day-1 opponent at SoFi Stadium (`portugal vs iran`, 2026-06-14) — is omitted entirely. Iran's three real opponents are **Portugal, Egypt, Belgium**. This is a hallucinated fact, and it is self-contradicting against the same site's `/group/g` and `/teams/iran` pages, which name Portugal and call it the "Group of Death." Affected in-scope keys: `hero.description`, `home.groupAnalysisDesc`, plus `hero.subtitle`, `features.teamsDesc`, `home.ctaBody`, `cta.description` (these reference "گروه G" without opponents, so they are safe, but the two that name opponents are wrong). Also out-of-scope but flagged: the long-form `fa.md` SEO doc invents the entire Iran fixture list (vs NZ 15 Jun, vs Belgium 21 Jun, vs Egypt 26 Jun) and a Taremi-captain claim — none of which match the real fixtures (vs Portugal 14 Jun, vs Egypt 18 Jun, vs Belgium 26 Jun). The doc-level invention is the root cause that leaked into the JSON.

2. **HIGH — Methodology weights contradict the corrected English source.** `predictionsPage.methodFifa` = "رده‌بندی FIFA (۴۰٪)" and `methodStability` = "ثبات و آشنایی (۱۵٪)". The English source was deliberately corrected in commit `3b0400f` to **FIFA 35% / Stability+Familiarity 20%** to match the authoritative compute in `src/lib/power-rankings-stub.ts`. That commit explicitly lists "18 locale FAQ files still claim 40%/5%" as deferred — fa.json is one of them. These keys are OUT of my patch scope (not in the in-scope list), so they cannot be patched here, but they are a real factual regression and should be routed to the deferred locale-weights follow-up. (Note: the four FA weights still sum to 100%, so it is internally consistent — just inconsistent with the source of truth.)

3. **MEDIUM — `hero.kickoffBadge` is untranslated English.** Value is still `"Kicks off {days} days · June 11, 2026"`. Out of in-scope keys, but it is a visible hero element rendering raw English on a fully-Persian page. Flag for the team. (Several other non-home surfaces also leak English: `oddsPage.heading/description`, `auth.signOut`, `formationsPage.selectTeam`…, `pwa.*`, `chat.*` — all out of scope but worth a cleanup pass.)

4. **LOW — `meta.description` is 153/155 chars — right at the ceiling.** It works, but leaves no margin and the "گروه G" reference there is the safe (no-opponent) form, so it's fine factually. A tighter rewrite buys safety margin and lets the snippet lead harder on the AI-prediction value prop.

5. **LOW — `home.countdownTitle` = "شمارش معکوس جام جهانی"** is slightly redundant with the section context, but acceptable. Not worth churning.

## Revised version (recommended edits)

- **Revised SEO title:** `پیش‌بینی جام جهانی ۲۰۲۶ با هوش مصنوعی | KickOracle` — KEEP AS-IS (50 chars, primary keyword front-loaded, brand suffix). No change needed.

- **Revised meta description (≤155):**
  `پیش‌بینی هوش مصنوعی و احتمال پیروزی برای هر ۴۸ تیم جام جهانی ۲۰۲۶. تحلیل گروه‌ها، تیم ملی ایران در گروه G، برنامه بازی‌ها و گزارش روزانه — رایگان.`
  (Drops the risky "شانس صعود … در گروه G" phrasing that pairs with the wrong-opponent body copy; keeps the safe "تیم ملی ایران در گروه G" mention. ~140 chars.)

- **Revised H1 (hero.headlineLine1):** `بازی را قبل از شروعش بخوان.` — KEEP. This is an excellent native imperative recast, strong editorial register. No change.

- **Revised H2s (home tool-cards / sections):**
  - `home.groupAnalysisDesc` — FIX OPPONENTS: `بررسی عمیق هر ۱۲ گروه با جدول رده‌بندی و احتمال صعود — از جمله گروه G ایران، پرتغال، بلژیک و مصر.` (Portugal added, New Zealand removed — matches `match-fixtures.ts`.)
  - `home.compareTeamsDesc`, `home.fullScheduleDesc`, `home.countdownDesc` — KEEP (strong, "به وقت تهران" is a great local touch).

- **Rewritten weak sections (quote old → new):**

  - `hero.description`
    OLD: `… شانس صعود تیم ملی ایران در گروه G مقابل بلژیک، مصر و نیوزیلند — همه‌چیز یک‌جا، هر روز به‌روز می‌شود.`
    NEW: `… شانس صعود تیم ملی ایران در گروه G مقابل پرتغال، مصر و بلژیک — همه‌چیز یک‌جا، هر روز به‌روز می‌شود.`
    (New Zealand → Portugal; reorders to match-day order. This is the single highest-value fix — it both removes the hallucination AND surfaces the marquee Iran-vs-Portugal opener, which is the strongest local search/relevance hook.)

  - `hero.subtitle`
    OLD: `… از گروه G ایران تا مدعیان اصلی قهرمانی. ساخته تحلیل‌گرانی که عاشق فوتبال‌اند.`
    NEW: KEEP — it says "گروه G ایران" without naming opponents, so it is factually safe. No change.

  - `features.teamsDesc` / `home.ctaBody` / `cta.description`
    These say "تیم ملی ایران در گروه G" / "بازی‌های تیم ملی ایران در گروه G" without listing opponents → factually safe. KEEP.

## SEO checklist

- **Primary keyword** (پیش‌بینی جام جهانی ۲۰۲۶ / پیش بینی جام جهانی 2026): PASS — present and front-loaded in `meta.title`, `meta.description`, `hero.title1`+`title2`, and throughout. Matches the brief's head term.
- **Secondary keywords** (تیم ملی ایران, گروه G, هوش مصنوعی فوتبال, برنامه بازی‌ها, تحلیل گروه‌ها, رنکینگ قدرت): PASS — all the brief's Cluster A/B/C terms appear naturally. "به وقت تهران" (Tehran time) is a smart long-tail capture for schedule intent.
- **Intent match**: PASS — brief flags intent as Informational + Navigational; the page leads with analysis/predictions/schedule, de-emphasizes travel (correct call for a remote-viewing audience).
- **No keyword stuffing**: PASS — keyword density reads natural, no awkward repetition.
- **title + meta + H1 + H2 + FAQ optimized**: PARTIAL — title/meta/H1/H2 are strong; FAQ (in `fa.md`, not JSON) is well-structured BUT contains the invented Iran fixture list and Taremi-captain claim (FAQ s۲/س۴). FAQ must be corrected for opponents/dates before publish.
- **Keyword-data caveat**: the Semrush brief is `websearch_fallback` with `volume: null` across the board (Semrush has no Iran DB). All volume assumptions are **needs-validation**; do not treat the keyword priorities as confirmed demand.

## Native speaker review notes

- **Register**: Excellent. `بازی را قبل از شروعش بخوان`, `تحلیل درست، نه سروصدای بی‌معنی`, `همین الان تهیه کن ←` all read as native sports-desk Persian, not translated English. The informal 2nd-person (`بخوان`, `خواستی`, `خودت قضاوت کن`) is consistent and appropriate for the editorial voice.
- **هماهنگی تیمی** (squad chemistry): correct native term per the brief; preferred over calque "شیمی تیم." Confirmed good.
- **بک‌تست** (backtest): used in `trustStrip.transparencyDesc` and `accuracyPage`. Specialist fans will parse it; a native reviewer may prefer "آزمون بر داده‌های گذشته" for general audience. Low priority.
- **Dari/Afghan + Tajik**: standard Farsi used throughout, comprehensible across regions. The brief's claim of "Tajikistan" coverage is aspirational — Tajik formal register is Cyrillic; Perso-Arabic web content is fine but not the same market. No action needed.
- **needs-SEO-validation**: every keyword-volume figure (Semrush returned null for Iran). The Iran-Group-G angle is the right *editorial* bet, but it must be built on the REAL group (Portugal/Egypt/Belgium), not the invented one.
- **Factual grounding for the fix**: Group G = Portugal, Iran, Belgium, Egypt (`src/data/match-fixtures.ts:88`). Iran fixtures: vs Portugal (MD1, SoFi Stadium, 14 Jun), vs Egypt (MD2, Estadio BBVA, 18 Jun), vs Belgium (MD3, Estadio BBVA, 26 Jun). The `fa.md` doc's dates (15/21/26 Jun vs NZ/Belgium/Egypt) are all wrong and should be regenerated from fixture data, not from memory.
- **Compliance**: PASS. Zero gambling vocabulary (no شرط‌بندی / ضریب-as-wager / کازینو). احتمال پیروزی used throughout for win probability. No political content despite the sensitive Iran context. Affiliate disclosure retained. Compliant for the CN/SG-operated, global-audience constraint.
