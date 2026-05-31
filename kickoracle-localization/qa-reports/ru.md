# QA Review: ru
- Overall score: 8.5/10
- Sub-scores: native 9/10 · SEO 7/10 · localization 9/10 · conversion 9/10 · factual 9/10 · compliance PASS

## Main issues

1. **[SEO — HIGH] `meta.title` abbreviates the head term.** Current: `Прогнозы на ЧМ по футболу 2026 — ИИ-аналитика | KickOracle`. The locale intelligence is explicit: *use the full `чемпионат мира по футболу 2026`, not bare ЧМ*, because Yandex rewards exact-match. The keyword brief confirms `чемпионат мира по футболу 2026` is the 880-volume / KD 37 head term — the highest-value phrase available — and the bare `чм по футболу 2026` form is only 140 volume. The title tag is the single highest-leverage SEO field on the page, and it is the one place where the abbreviated form is most damaging. Body copy already uses the full phrase 6× (good), so the page itself is well-optimized; the title is the outlier. A 60-char rewrite lands the full exact-match phrase without losing the brand suffix.

2. **[Conversion/UX — MEDIUM] Two hero CTAs now share the same label.** `hero.secondaryCta` = `Главные фавориты` and `hero.ctaTertiary` = `Главные фавориты` are identical. The EN source differentiates them (`Top Contenders` vs `Explore All 48 Teams`), and `hero.cta` was already localized to `Смотреть все 48 сборных`, so the "all 48 teams" intent is covered by the primary button. Having a duplicate tertiary label wastes a CTA slot and looks like a copy bug. Repoint the tertiary to a distinct destination (e.g. daily briefing or predictions). *Note: this depends on what the three hero buttons actually link to in the component — flagged for the implementer to confirm before applying.*

3. **[SEO — LOW] `meta.description` is strong but could front-load commercial intent.** Current description is clean, on-brand, and 145 chars. The brief's highest commercial-intent long-tail is `прогноз на матч ЧМ 2026 бесплатно` / `бесплатные прогнозы на каждый матч`. Adding `Бесплатные` to the front of the description matches that intent and improves CTR without keyword stuffing. Low priority — current copy is acceptable.

4. **[Factual — LOW, OUT OF SCOPE] Methodology weights drifted from source.** `predictionsPage.methodFifa` = `Рейтинг FIFA (40%)` and `predictionsPage.methodStability` = `Стабильность и сыгранность (15%)`, but the EN source is FIFA **35%** and Stability **20%**. The RU weights sum to 100% internally (40+30+15+15), so it is self-consistent, but it does not match the English source numbers. These keys are **not in the patchable scope**, so no patch is emitted — flagged for a separate data-consistency pass.

5. **[Native — VERY LOW] `мораль` for "morale".** `predictionsPage.methodMorale` / `powerRankingsPage` use `Мораль`, which in Russian skews toward "morals/ethics"; `боевой дух` or `настрой` reads more naturally as team-morale. Out of patchable scope (and arguably fine as a metric label) — noted for native review only.

## Revised version (recommended edits)

- **Revised SEO title:** `Прогнозы на чемпионат мира по футболу 2026 — ИИ | KickOracle` (60 chars — lands the full 880-vol head term verbatim; drops `аналитика` from the title since the body and tagline already carry it, freeing room for the exact-match phrase).
- **Revised meta description:** `Бесплатные ИИ-прогнозы на каждый матч чемпионата мира по футболу 2026: разбор 48 сборных, расписание, группы и аналитика с открытой методологией.` (145 chars — adds `Бесплатные` for commercial-intent CTR, keeps the full head term, keeps open-methodology trust signal).
- **Revised H1 (hero):** Keep as-is. The split headline `48 сборных. 104 матча.` / `ИИ-прогнозы на каждый матч чемпионата мира по футболу 2026.` already front-loads the exact-match head term in line 2 and the concrete-numbers hook in line 1 — this is strong and on-strategy. No change.
- **Revised H2s (home tool-cards / sections):** No changes needed. `Группы чемпионата мира 2026`, `Расписание ЧМ по футболу 2026`, `Сравнение сборных ЧМ 2026`, `Когда стартует ЧМ 2026` are well-localized and naturally varied (full phrase used where it matters most, on Group Analysis). Mixing full-form and ЧМ across H2s is the correct Yandex strategy (variation > repetition).
- **Rewritten weak sections:**
  - `hero.ctaTertiary`: old `Главные фавориты` → new `Читать ежедневный обзор` *(only if the three hero buttons link to distinct destinations — see issue #2; if the component intentionally renders only two buttons, leave as-is. Emitted as a patch but marked conditional.)*

## SEO checklist

- **Primary kw (`чемпионат мира по футболу 2026`, 880 vol):** PRESENT in body, tagline, hero line 2, group-analysis H2 — but ABBREVIATED in `meta.title`. Fixed by patch. ✓ after patch
- **Secondary kw (`прогнозы`, `аналитика`, `разбор`, `группы`, `расписание`, `составы`, `химия`, `вероятность победы`):** Naturally integrated across features, home, trust strip. No stuffing. ✓
- **Intent match:** Mixed informational + transactional handled well — free-daily-prediction hook (`Бесплатный прогноз на каждый матчевый день`) + analytical depth. Free-tier commercial intent strengthened in revised meta description. ✓
- **No keyword stuffing:** Density is natural; full head term appears 6× across ~20 visible strings, with case variation. ✓
- **Title + meta + H1 + H2 + FAQ optimized:** H1 ✓ · H2s ✓ · FAQ (in ru.md, targets Yandex Палитра) ✓ · Title needs patch · Meta improved by patch.

## Native speaker review notes

- **Register is excellent.** `Аналитика вместо шума`, `Создано аналитиками, которые живут футболом`, `Утром — уже в твоём ящике`, `без форумного мусора и платных стен` all read as native Russian sports-media copy, not translation. Informal `ты`-address is used consistently and is appropriate for the болельщик audience.
- **`болельщик` (not `фанат`) used throughout** — correct, respectful sports-journalism register. Consistent across surfaces. ✓
- **`командная химия` / `индексы командной химии`** — borrowed analytical concept; reads fine in copy but a native football journalist should confirm `индексы` vs `показатели` in the analytical-metric context (flagged in ru.md §5 too).
- **`мораль`** (morale metric) — skews "ethics"; consider `боевой дух`/`настрой` on a future pass (out of current scope).
- **needs-SEO-validation:** Semrush coverage for ru is `semrush_good` but volumes for the head/prediction terms came back `null` in the brief (only `top_related` carries numbers). The 880-vol figure for `чемпионат мира по футболу 2026` is the firm anchor; the bare-ЧМ and prediction-phrase volumes are unvalidated. Treat the title fix as high-confidence (it targets the validated 880-vol term); treat description long-tail tuning as a reasonable-but-unvalidated bet.
- **Compliance:** PASS. No gambling-affiliate framing on any visible homepage surface. `букмекерских аффилиаций` (trust strip) and `букмекерам` (about page wont-list) are *anti-bookmaker positioning* — exactly the differentiation the locale spec requires, not promotional. `коэффициенты букмекеров` appears only on the out-of-scope Scout Pass tier (`pricingTiers.scoutPass`) and `oddsPage`, which the spec explicitly permits as a context word ("present as context word elsewhere is fine; do not use in hero or titles"). Hero/title/CTAs are clean. `ставки` does not appear as a product feature anywhere. ✓
- **Untranslated leakage (out of homepage scope, flag for backlog):** `oddsPage.heading/description` and several `oddsPage.*` / `formationsPage.*` / `pointsPage.*` / `auth.signOut` / `leaderboardPage.anonymous` / `predictionsPage.longShots` values are still in English. None are in the patchable in-scope set, but they hurt the localized experience and should be queued for a separate fill pass.
