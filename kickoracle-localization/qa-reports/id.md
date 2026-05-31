# QA Review: id
- Overall score: 7/10
- Sub-scores: native 9/10 · SEO 7/10 · localization 8/10 · conversion 8/10 · factual 6/10 · compliance PASS (with one warning)

> Verdict in one line: the **copy that exists** is excellent, genuinely-native Bahasa Indonesia — but the most prominent above-the-fold element (the home H1) and ~32 other namespaces are **not translated at all**, and two factual/compliance details have drifted. The score is dragged down by coverage + factual issues, not by the quality of the translated strings.

---

## Main issues
(most important first)

### 1. SEV-1 — The visible home H1 renders in ENGLISH (missing `magazine` namespace)
This is the single biggest problem and it is invisible if you only read `id.json` in isolation.

- The home page (`src/app/[locale]/page.tsx`) renders `MagazineHomePage` → `HeroA`, and **`HeroA` reads from the `magazine.hero` namespace** (`useTranslations('magazine.hero')`, `HeroA.tsx:58`).
- `id.json` has **no `magazine` namespace at all** (id = 106 top-level keys; en = 138; `magazine` is one of the missing ones). So next-intl falls back to English.
- Result on the live Indonesian page, above the fold:
  - H1: **"Read the *match* ~~BEFORE~~ it happens."** (English)
  - Subtitle: **"…Probability you can argue with — at the pub."** (English) — this is the *exact* pub/alcohol reference the localization team deliberately removed for majority-Muslim Indonesia (see `id.md` §"Cultural Adaptations Made #4"). It is now shipping in English on the home hero.
  - Primary CTA: **"Today's Predictions →"** (English); eyebrow/stats/scroll label: English.
- The beautifully localized top-level `hero.*` block in `id.json` (lines 145–162: "48 negara. 104 pertandingan.", "Peluang yang bisa kamu debat — bareng teman-teman", etc.) is consumed by the **top-level `hero` namespace**, which is only used by `NewsletterSignup.tsx` (line 19) — i.e. it powers `emailCaptureHeadline` + `emailCaptureSub`, **not** the H1.
- Net: of all the hero work, only ~2 strings actually surface in Indonesian on the home hero. The headline a real ID user sees is English, including the banned-for-locale pub line.
- **Out of my in-scope patch keys** (`magazine.*` is not patchable here), so this must be fixed by the localization pipeline, not this patch round. It is my **top recommendation**.

### 2. Factual inconsistency — methodology weights drift vs. source (and vs. the page's own FAQ)
- `predictionsPage.methodFifa` = "Peringkat FIFA (**40%**)" and `predictionsPage.methodStability` = "Stabilitas & Keakraban (**15%**)".
- English source: FIFA **35%** / Chemistry 30% / Morale 15% / Stability **20%**.
- The recent repo commit `3b0400f "…correct FAQ weights"` already moved the FAQ to the correct split, and `id.md` FAQ Q3 correctly states **"Peringkat FIFA (35%) … Stabilitas (20%)"**. So `predictionsPage.*` is now **internally contradictory** with the localized FAQ on the same site, and wrong vs. the source.
- `predictionsPage.*` is **out of my in-scope keys**, so flagged for the team to fix (change 40→35 and 15→20).

### 3. Compliance — WARNING (not a home-surface FAIL): "odds bandar" in Scout Pass sales copy
- `pricingTiers.scoutPass.feature2` = "Mesin Edge live — probabilitas model vs **odds bandar**" and `feature5` = "Pelacakan **odds bandar** & riwayat ROI".
- "**bandar**" = bookie/bookmaker in Indonesian. This is bookmaker-odds framing inside *active marketing copy* (a paid tier), aimed at the global-but-ID-facing audience, where the brief says avoid betting framing.
- Mitigation / why this is a WARNING not a hard FAIL:
  - The home/hero/features/trust surface under review is clean.
  - `taruhan` appears only in the two **pre-existing independence disclaimers** (`trustStrip.independentDesc`, `aboutPage.wontList1`) — exactly what the brief permits.
  - Project `CLAUDE.md` bans only the term "博彩" and explicitly allows `bookmaker odds`/`ROI` globally.
- Still, for the ID locale specifically, "odds bandar" reads as a bookie reference and should be softened (e.g. "konsensus pasar"/"baseline pasar"). `pricingTiers.scoutPass.*` is **out of my in-scope keys** → flagged for the team.

### 4. SEV-2 — Large untranslated coverage gap beyond the hero
~32 namespaces present in `en.json` are absent from `id.json`, and several present namespaces have English values bleeding through, e.g.:
- `oddsPage.heading` / `oddsPage.description` / `oddsPage.valueBetsDesc` / `oddsPage.fullOddsTable` / `oddsPage.disclaimer` — still English.
- `formationsPage` (`selectTeam`, `formation`, `lineup`, `empty`, `autoFill`, `clear`, `aiSquadAnalysis`, `aiSquadDesc`) — English.
- `auth.signOut` = "Sign Out"; `pointsPage` table labels (`action`/`coins`/`frequency`/`predictions`/`challenges`/`leaderboard`/`store`) — English.
- `pwa.*`, `chat.*`, `articleSubscribe.*`, `share.*`, `teamSchedule.*`, `playerIntel.*` — English.
- All out of in-scope keys, but they hurt the overall native experience and should be batch-localized.

### 5. Minor — dead/duplicate hero keys (low impact)
- `hero.secondaryCta` = `hero.ctaTertiary` = "Tim-Tim Unggulan" (duplicate). Neither is rendered by `HeroA` (which uses `magazine.hero`), so this is cosmetic JSON hygiene, not a UX bug. Left unpatched to avoid churn.

### 6. Minor — `home.blogTitle` = "Artikel" vs `home.blogDesc` mentions "panduan Piala Dunia"
Consistent enough; `nav.blog` is also "Artikel". No action.

---

## Revised version (recommended edits)

- **Revised SEO title:** *(keep as-is — already strong)* `Prediksi Piala Dunia 2026 AI — Jadwal & 48 Tim` (46 chars; leads with the primary term "Prediksi Piala Dunia 2026", includes "Jadwal" = 135K-vol cluster). No change.
- **Revised meta description:** *(keep as-is — 154/155 chars, captures jadwal + klasemen + peluang menang + "kapan turnamen dimulai" = the 22K question intent).* No change.
- **Revised H1:** Cannot be fixed via in-scope keys. **Required action (out of scope):** add a `magazine.hero` block to `id.json`. Recommended Indonesian H1 (reuse the already-approved `id.md` direction, keyword-forward):
  - `magazine.hero.headlineLine1` → `"Baca pertandingan"`
  - `magazine.hero.headlineEmphasis` → `"SEBELUM"`
  - `magazine.hero.headlineStrike` → `"PELUIT"` (or keep the strike token consistent with design)
  - `magazine.hero.headlineLine3` → `"berbunyi."`
  - `magazine.hero.subtitleEm` → `"Peluang yang bisa kamu debat — bareng teman-teman."` (replaces the English pub line)
  - `magazine.hero.ctaPrimary` → `"Prediksi Hari Ini →"` ; `ctaSecondary` → `"Lihat Peluang Menang"`
- **Revised H2s (home tool-cards / sections):** *(already strong and keyword-aligned — keep)*
  - `home.groupAnalysisTitle` = "Analisis Grup & Klasemen" ✓ (klasemen = 135K)
  - `home.fullScheduleTitle` = "Jadwal Lengkap" ✓ (jadwal = 135K)
  - `features.matches` = "Jadwal & Klasemen" ✓
  - `nav.fullSchedule` = "Jadwal & Hasil", `nav.groupAnalysis` = "Grup & Klasemen" ✓
- **Rewritten weak sections (in-scope, the one I am patching):**
  - `hero.emailCaptureHeadline`:
    - OLD: `"Dapatkan prediksi gratis, setiap hari laga."`
    - NEW: `"Dapatkan prediksi Piala Dunia 2026 gratis, setiap hari laga."`
    - Why: this string DOES render (via `NewsletterSignup`, one of the few top-level `hero.*` strings that surfaces). Front-loading the primary keyword adds SEO/scan value with zero loss of naturalness.

That is the **only** in-scope edit worth making. Everything else in-scope is already native-quality; patching it would be churn.

---

## SEO checklist
- **Primary keyword present & front-loaded?** ✓ in meta.title/description/tagline ("Prediksi Piala Dunia 2026"). ✗ **in the rendered H1** (English fallback — see issue #1).
- **Secondary keywords natural?** ✓ Excellent grounding in the Semrush brief: `jadwal` (135K) and `klasemen` (135K) are woven into `home.*`, `features.*`, and `nav.*`; "kapan … dimulai" (22K) captured in meta.description + `home.countdownDesc`.
- **Intent match?** ✓ Informational-first (jadwal/klasemen/kapan) bridged to AI predictions, exactly per locale intelligence. WIB/WITA/WIT localization (`home.timeConverterDesc`) nails a real ID pain point.
- **No keyword stuffing?** ✓ "Piala Dunia 2026" density is reasonable; reads naturally.
- **title + meta + H1 + H2 + FAQ optimized?**
  - title ✓ · meta ✓ · **H1 ✗ (renders English)** · H2 ✓ · FAQ ✓ (in `id.md`; weights corrected there, but note `predictionsPage.*` weights still wrong — issue #2).

---

## Native speaker review notes
- **Register & fluency: 9/10.** The translated strings read like real ID sports-media copy, not MT. Strong native choices: "laga", "kekompakan skuad", "bareng teman-teman", "babak 32 besar", "kuda hitam", "preview", "update harian". `hero.description` and `features.*` are genuinely persuasive and locale-aware.
- **Terms to validate with a native football journalist (per `id.md` §"Terms Requiring Human Native Speaker Review"):**
  - `kekompakan skuad` vs `kimia tim` for Chemistry Index — confirm it doesn't read as generic "team-building". (Note: many `*.chemistry` UI labels still say "Chemistry" in English, e.g. `teamStats`, `intelligenceReport`, `teamCard` — slight inconsistency with the "kekompakan" direction; acceptable as a recognized loanword but flag for consistency.)
  - `intelijen` ("intelijen sepak bola"/"Intelijen Premium") — validate it reads as "analytical insight", not "spy agency".
  - `Peringkat Kekuatan` (Power Rankings) vs the English "Power Ranking" loanword.
  - `Papan Pertandingan` (Match Board), `Bandingkan Tim` vs `Perbandingan Tim`.
- **Needs-SEO-validation:** the decision to spend H1 line 1 on "48 negara. 104 pertandingan." (in the *intended* `hero.headlineLine1`) instead of the keyword — moot for now since the rendered H1 is English, but when the `magazine.hero` block is added, ensure the rendered H1 leads with "Baca pertandingan…" + keep "Prediksi Piala Dunia 2026" prominent in `headlineLine2`/eyebrow.
- **Compliance language:** clean on the visible surface; "odds bandar" in Scout Pass (issue #3) is the one phrase a native reviewer should rewrite for the ID market.

---

## Summary for the team (action items, by owner)
1. **Localization pipeline (P0):** add the missing `magazine` namespace (esp. `magazine.hero`) to `id.json` so the home H1/CTA/eyebrow render in Indonesian and the English "at the pub" line stops shipping.
2. **Content (P1):** correct `predictionsPage.methodFifa` 40→35 and `methodStability` 15→20 to match source + the localized FAQ.
3. **Compliance (P1, ID-specific):** soften `pricingTiers.scoutPass.feature2/feature5` "odds bandar" → "konsensus pasar"/"baseline pasar".
4. **Localization (P2):** batch-translate the remaining English-bleeding namespaces (`oddsPage`, `formationsPage`, `pwa`, `chat`, `share`, `articleSubscribe`, `pointsPage` table labels, `auth.signOut`).
5. **Hygiene (P3):** de-dupe `hero.secondaryCta`/`hero.ctaTertiary`.

Applied this round (in-scope): 1 patch — `hero.emailCaptureHeadline` (keyword front-load on a string that actually renders).
