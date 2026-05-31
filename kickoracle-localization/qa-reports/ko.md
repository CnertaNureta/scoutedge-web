# QA Review: ko
- Overall score: 8/10
- Sub-scores: native 8/10 · SEO 8/10 · localization 9/10 · conversion 8/10 · factual 6/10 · compliance PASS

This is a strong, already-optimized localization. It is genuinely rewritten (not translated), front-loads the primary keyword, and deploys the Son Heung-min / 대한민국 16강 / 한국시간(KST) locale hooks exactly as the locale intelligence prescribes. The second-round work is therefore narrow: it fixes one factual over-promise (invented Asian-qualifier coverage), one literal mistranslation (`형태 분석`), and reclaims meta real-estate that is currently spent on a search intent that is past its peak.

## Main issues

1. **FACTUAL — Invented "Asian qualifier" coverage (HIGH).** The product is a **World Cup finals** platform: the EN source describes "all 48 *qualified* nations," the 104-match finals (June 11–July 19), and group-stage "qualification odds" (i.e. advancing *out of the group*). It does **not** publish Asian-qualifier standings or qualifier fixtures. Yet the KO copy promises exactly that:
   - `meta.description`: "아시아 최종예선 순위 · 예선 일정" → promises Asian final-qualifier standings + qualifier schedule the product does not have.
   - `home.fullScheduleDesc`: "**아시아 최종예선부터** 2026 월드컵 본선까지" → promises a schedule that starts at the Asian final qualifiers.
   - `home.groupAnalysisTitle` "조편성 & 조별 분석" + `groupAnalysisDesc` "12개 조 **조편성** 분석" → drifts toward draw/qualifier framing and drops the source's "standings + predictions."
   The keyword (아시아 예선) is sanctioned by the locale brief as a sub-intent, but the *copy must not claim coverage that doesn't exist*. Fix: keep the World-Cup keyword gravity, reframe the deliverable to what is real — 조별리그 순위 / 16강 진출 확률 / 본선 일정(한국시간).
   - **Temporal angle:** today is 2026-05-31; the Asian final qualifiers are essentially concluded and the finals are ~11 days out. Searchers are pivoting from "예선" to the finals, so spending the meta description on "아시아 최종예선 순위/일정" is also weak SEO timing, not just a factual risk.

2. **NATIVE — `형태 분석` is a literal mistranslation of "form analysis" (HIGH for fluency).** In `hero.description`, "form" (recent match form / 최근 경기력) is rendered `형태`, which means *physical shape/form*. No Korean football reader says `형태 분석`; the natural term is `폼` or `경기력`. This is internally inconsistent too — `features.powerRankingsDesc` already correctly uses `폼·케미·스쿼드 깊이`. One-token fix: `형태 분석` → `폼 분석`.

3. **FACTUAL — Methodology weights diverge from source (MEDIUM, out of patch scope).** EN `predictionsPage`: FIFA **35%** / Chemistry 30% / Morale 15% / Stability **20%** (=100). KO ships FIFA **40%** / Chemistry 30% / Morale 15% / Stability **15%** (=100). Both sum to 100 so it's not a typo — it's a different model spec. The strategy doc's own FAQ Q1 also states "35% … 20%," contradicting the shipped JSON. `predictionsPage.method*` keys are **not in the patch-scope list**, so this is flagged for a separate fix, not patched here. Align KO to 35/30/15/20.

4. **SEO — meta description keyword allocation (MEDIUM).** Independent of the factual issue, the description currently spends two of its highest-value slots on "아시아 최종예선 순위 · 예선 일정." Reallocating to 승률 / 조별 분석 / 본선 일정(한국시간) keeps the 12,100-vol head term `2026 월드컵` and the player/national hooks while pointing at intent that converts now.

5. **MINOR (leave as-is).** `hero.secondaryCta` "우승 후보 확률" and `hero.ctaTertiary` "우승 확률 랭킹 보기" both target title-odds intent and lightly overlap; not worth churning. `meta.title` keeps "예선 분석," which is borderline (can read as qualifier-analysis) but the dominant token `예측` carries the title and a rewrite would push past the 32-char CJK cap — so it is intentionally left untouched.

## Revised version (recommended edits)

- **Revised SEO title:** unchanged — `2026 월드컵 예측·예선 분석 | KickOracle` (30 chars; already well-tuned, dominant term `예측` front-loaded; any finals-explicit rewrite exceeds the 32-char cap).
- **Revised meta description (78 chars):**
  `2026 월드컵 AI 예측·48개국 승률·조별 분석·본선 일정(한국시간). 손흥민의 마지막 무대, 대한민국 16강 확률을 무료로 확인하세요.`
  (was: `…아시아 최종예선 순위·예선 일정·조별 분석…` — replaced the unsupported qualifier claims; kept head term + Son + 대한민국 16강 hooks.)
- **Revised H1 (hero.headlineLine1):** unchanged — `경기가 시작되기 전, AI가 먼저 읽는다` (original, idiomatic, strong editorial voice).
- **Revised H2s (home tool-cards):**
  - `home.groupAnalysisTitle`: `조편성 & 조별 분석` → **`조별 분석`** (drop draw-framing; matches source "group analysis")
  - `home.groupAnalysisDesc`: `12개 조 조편성 분석과 16강 진출 확률을 팀별로 심층 정리.` → **`12개 조 전체의 순위·예측과 16강 진출 확률을 팀별로 심층 정리. 대한민국 A조 포함.`** (restores source "standings, predictions"; adds Korea hook)
  - `home.fullScheduleDesc`: `아시아 최종예선부터 2026 월드컵 본선까지 — 경기장·날짜·한국시간(KST) 일정 한눈에.` → **`2026 월드컵 본선 104경기 전체 일정 — 경기장·날짜·한국시간(KST)을 한눈에.`** (removes invented qualifier scope; keeps KST hook + adds 104경기 fact)
- **Rewritten weak section:**
  - `hero.description`: `…스쿼드 케미 지수, **형태 분석**, 승률 예측…` → `…스쿼드 케미 지수, **폼 분석**, 승률 예측…` (fix literal "form" mistranslation; rest of sentence unchanged)

## SEO checklist
- **Primary keyword (`2026 월드컵 예측`):** PASS — front-loaded in `meta.title`, present in `meta.tagline`, hero context, and FAQ (strategy doc). Head term `2026 월드컵` (12,100 vol) leads title and description.
- **Secondary keywords:** PASS — `48개국`, `승률`, `조별 분석`, `16강 진출`, `한국시간(KST)`, `손흥민`, `대한민국` all present and natural. After fix, `본선 일정` replaces the off-product `아시아 최종예선`. (Note: targeting the qualifier keyword is fine in *content*, but homepage *promises* must match product scope.)
- **Intent match:** PASS after fix — national-team emotional layer (Son, 대한민국 16강, 태극전사 via features) + finals fixture/probability intent. Pre-fix the qualifier promise mismatched the finals product.
- **No keyword stuffing:** PASS — keyword density reads natural; CTAs and descriptions are not over-stuffed.
- **title + meta + H1 + H2 + FAQ optimized:** PASS — title 30/32, description 78/80 (post-fix), H1 original and clean (good for Naver Smart Block extraction), H2 tool-cards keyworded, FAQ (in ko.md) is question-format with 손흥민/16강/배팅 독립성 coverage.

## Native speaker review notes
- **`형태 분석` → `폼 분석` (must-fix):** confirmed non-native; football "form" is `폼`/`최근 경기력`, never `형태`. Already inconsistent with `powerRankingsDesc`.
- **`인텔리전스` (needs validation):** transliterated "Intelligence" is used heavily (hero.description, cta.title, footer, trustStrip). It reads as a deliberate brand register and is understood by the tech-aware segment, but a native editor may prefer `정보 분석`/`분석` in some surfaces. Left as-is to preserve brand consistency; flag for native pass.
- **`아시아 최종예선` term itself:** the term is correct and high-volume — the problem is only that the *homepage claims coverage of it*. If qualifier content is ever added, the term can return to body copy (not the meta promise).
- **Register:** consistent 해요체/합쇼체 mix appropriate for sports editorial; CTAs use imperative (`받아보세요`, `시작하세요`) — natural. No change needed.
- **Compliance — `배팅`:** appears only in negation/independence context (`missionBody` "배팅 유도" = what we *don't* do; `wontList1` = won't sell to betting cos; `trustStrip.independentDesc` = "배팅 사이트와 무관"). This matches the locale rule "배팅 사이트 only in independence-disclaimer context." PASS — do not remove.
- **Compliance — `배당` (odds):** only in the product-real `nav.oddsComparison` (배당률 비교), the Scout Pass / accuracy bookmaker-comparison surfaces, all of which are out-of-scope keys and are explicitly allowed by product truth (bookmaker-odds comparison is a real feature). No gambling-affiliate framing anywhere. PASS.
- **Out-of-scope factual flag for editors:** methodology weights (40/30/15/15) must be reconciled with the source (35/30/15/20) in `predictionsPage.method*`.
