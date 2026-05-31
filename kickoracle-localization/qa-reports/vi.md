# QA Review: vi
- Overall score: 8.4/10
- Sub-scores: native 9/10 · SEO 8/10 · localization 9/10 · conversion 8/10 · factual 6/10 · compliance PASS (home page) / FAIL (sitewide: 3 out-of-scope keys)

This page already went through one SEO pass and the homepage surfaces (hero, trustStrip, features, home tool-cards, cta, footer) are genuinely strong, native-sounding, and well-differentiated from the "soi kèo" affiliate category. Most of my findings are out-of-scope leakage/compliance issues that I am flagging for the team but cannot patch. The in-scope home page needs only ONE meaningful edit.

## Main issues
(most important first)

1. **COMPLIANCE — banned betting term `kèo nhà cái` ships in live copy (OUT of homepage patch scope, but a sitewide FAIL).** The vi.md SEO brief itself bans `nhà cái`, `tỷ lệ kèo`, `kèo`. Yet `vi.json` still contains:
   - `pricingTiers.scoutPass.feature2`: "Engine Edge trực tiếp — xác suất mô hình vs **kèo nhà cái**"
   - `pricingTiers.scoutPass.feature5`: "Theo dõi **kèo nhà cái** & lịch sử ROI"
   - `predictionsPage.oddsComparison`: "So sánh **tỷ lệ kèo**"
   These are bookmaker/odds framing aimed at the exact Vietnamese audience the brief says to protect. `ROI` and `Edge engine` are allowed per the project compliance rules, so the fix is narrow: replace only `kèo nhà cái` → `tỷ lệ thị trường` / `xác suất thị trường`, and `tỷ lệ kèo` → `xác suất`. **None of these three keys are in the allowed in-scope list**, so they cannot be patched here — escalating to the team. (The in-scope `nav.oddsComparison` = "So sánh tỷ lệ" is the one I CAN and DO fix → "So sánh xác suất", which is exactly the compliance-safe alternative the vi.md author already recommended in their own review notes.)

2. **FACTUAL — methodology weights disagree across three places (OUT of scope).** Source `en.json` and the vi.md FAQ both state FIFA 35% / Chemistry 30% / Morale 15% / Stability 20%. But `vi.json predictionsPage` ships **FIFA 40% / Stability 15%** (Chemistry 30% / Morale 15% unchanged). This is an internal contradiction (the vi.md the team wrote says 35/20; the shipped JSON says 40/15) and a deviation from product truth. `predictionsPage.method*` keys are out of the homepage patch scope, but this should be corrected to match the source: `methodFifa` → "Xếp hạng FIFA (35%)", `methodStability` → "Ổn định & Quen thuộc (20%)". Also note the four `method*Desc` strings present in EN are entirely missing from VI.

3. **English leakage on secondary surfaces (OUT of scope).** Fully untranslated: all of `testimonials.*` ("What early readers are saying"…), `subscribePage.metaTitle/metaDescription/leaguesHeading/leaguesIntro/league*/ctaFinePrint`, `accuracyPage.metaTitle` + several `accuracyPage` table/axis labels, `oddsPage.heading` ("Win Probability Analysis"), `oddsPage.description`, `oddsPage.disclaimer`, `oddsPage.fullOddsTable/bestOdds/avgOdds/howOddsWork/valueBets`, `formationsPage` controls, `pointsPage` table headers, `auth.signOut`, `pwa.*`, `chat.*`. None are in the homepage patch scope, but the daily-briefing/odds/subscribe pages are visibly half-English to a VI user.

4. **SEO — the 40K head modifier `vòng loại world cup 2026` is captured but thin on the homepage (IN scope, minor).** It appears in `meta.description` and `home.fullScheduleTitle/Desc` + `features.matchesDesc` — good. It is correctly absent from the H1/title (the homepage is a hub, not a qualifiers page, so over-stuffing would be wrong). I recommend NOT forcing it further; the current placement is the right altitude. No patch.

5. **`meta.title` does not include `giờ Việt Nam` or `nhận định` (IN scope, judgment call → no patch).** Title is 43/60 chars and front-loads the exact primary term "Dự Đoán World Cup 2026 bằng AI". Adding modifiers risks diluting the clean primary match for marginal gain. The description already carries `giờ Việt Nam` + `nhận định` + `vòng loại`. Leaving title as-is.

## Revised version (recommended edits)
- **Revised SEO title:** No change. `Dự Đoán World Cup 2026 bằng AI | KickOracle` (43 chars) is strong, primary-term-front-loaded, and within limit.
- **Revised meta description:** No change. `Dự đoán AI 48 đội tuyển, nhận định từng trận, vòng loại và lịch thi đấu World Cup 2026 giờ Việt Nam. Độc lập, có dữ liệu kiểm chứng.` (132 chars) cleanly stacks primary + the 40K `vòng loại` + the `giờ Việt Nam` local modifier + trust. Do not churn.
- **Revised H1:** No change. `hero.headlineLine1` = "48 đội tuyển. 104 trận đấu." + `headlineLine2` = "Dự đoán AI World Cup 2026 cho từng trận, cập nhật mỗi ngày." This is concrete, native, and contains the primary keyword in line 2. (Note: the vi.md proposed a different, punchier H1 — "Đọc trận đấu TRƯỚC khi còi khai cuộc vang lên." — which is more distinctive editorially, but the shipped numeric H1 is more SEO-direct and factually safe. Keeping shipped version.)
- **Revised H2s (home tool-cards / sections):** Largely keep. Strong as-is: `groupAnalysisTitle` "Phân Tích Bảng Đấu", `fullScheduleTitle` "Lịch Thi Đấu & Vòng Loại" (smart — folds the 40K modifier into a card title), `compareTeamsTitle` "So Sánh Đội Tuyển", `countdownTitle` "Đếm Ngược Khai Mạc". No edits needed.
- **Rewritten weak sections (quote old → new):**
  - `nav.oddsComparison`: old "So sánh tỷ lệ" → new **"So sánh xác suất"**. Rationale: removes the gambling-adjacent `tỷ lệ` (odds) framing on a primary nav anchor; aligns with KickOracle's independent-intelligence positioning and the vi.md author's own flagged recommendation. (Compliance + brand, in scope.)

## SEO checklist
- **Primary kw (`dự đoán World Cup 2026`):** PASS — front-loaded in title, in tagline, in hero line 2, in multiple nav/footer anchors. Density natural, not stuffed.
- **Secondary kw:** PASS — `vòng loại world cup 2026` (40K) in meta description + 2 home cards + features; `lịch thi đấu ... giờ Việt Nam` in `home.fullScheduleDesc` + `features.matchesDesc`; `nhận định`, `phân tích`, `bảng xếp hạng` all present and natural. `AI dự đoán bóng đá` angle well covered.
- **Intent match:** PASS — informational + navigational (schedule/timezone + AI prediction credibility), exactly matching the VN search landscape described in the brief. `giờ Việt Nam` modifier honored.
- **No stuffing:** PASS — keywords read as native marketing prose, not repetition.
- **title + meta + H1 + H2 + FAQ optimized:** PASS for title/meta/H1/H2 (homepage). FAQ lives only in vi.md (not in JSON) — it is well-built and intent-matched, but note its methodology weights (35/20) contradict the shipped `predictionsPage` JSON (40/15); reconcile before publishing the FAQ.

## Native speaker review notes
- **`tỷ lệ` vs `xác suất`:** The brief and vi.md both treat `tỷ lệ` (odds/ratio) as gambling-adjacent on this platform. Confirmed: `nav.oddsComparison` should move to `xác suất`. `coachProfile.winRate`/`historicalPerformance.winRate` = "Tỷ lệ thắng" (win rate) are fine — that's a stat, not odds.
- **`kèo nhà cái`** (in `pricingTiers.scoutPass`) is unambiguous bookmaker-odds language and contradicts the project's own VN compliance rule. Native + compliance review required; suggested replacement `xác suất thị trường` keeps the Edge/ROI value prop intact without betting framing.
- **`Chỉ số hòa hợp` / `sự gắn kết đội bóng`** (Chemistry Index) — consistent across the file; reads naturally. The vi.md flags `gắn kết` for review vs `hòa hợp`; both ship and are internally consistent (hero/features use `gắn kết`, predictionsPage/teamStats use `hòa hợp`). Minor: consider standardizing on one for brand consistency. Not blocking.
- **`Gói dịch vụ`** (Pricing nav) — natural for a digital-content product; fine.
- **Register:** Confident, specific, `chúng tôi` voice — matches bongda24h/thethao247 editorial tone. No `Quý khách` over-formality, no slang. Good.
- **Needs-SEO-validation:** keyword brief only confirms the head term `world cup 2026` (VN 49.5K) and the `vòng loại` cluster (40.5K/22.2K). `dự đoán/nhận định World Cup 2026` volumes are asserted in vi.md but not in the Semrush brief — directionally sound for intent, but treat exact volumes as unvalidated.
