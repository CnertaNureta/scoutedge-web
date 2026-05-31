# QA Review: th
- Overall score: 8.4/10
- Sub-scores: native 9/10 · SEO 8/10 · localization 9/10 · conversion 8/10 · factual 6/10 · compliance PASS

This page has clearly been through a strong first SEO pass. The Thai copy reads as original sports-media writing, not translation — idiomatic mobile-first beats (ตี 3, เถียงกับเพื่อนได้, เวลาไทย), correct EPL-neutral-spectator framing, and clean compliance. The main thing dragging the score down is a **factual self-contradiction in the methodology weights**, plus a few small consistency/leak items. Most of the homepage surface is already good enough that I am emitting a SMALL patch set rather than churning it.

## Main issues

1. **[HIGH / factual] Methodology weights contradict the English source AND the page's own FAQ.**
   `predictionsPage.methodFifa` = "อันดับ FIFA (40%)" and `predictionsPage.methodStability` = "ความมั่นคง & ความคุ้นเคย (15%)".
   - English source: FIFA **35%**, Stability **20%** (`messages/en.json` lines 484/490).
   - The localized strategy doc `th.md` FAQ #3 (line 156) itself states **35% / 30% / 15% / 20%**.
   So the live Thai JSON disagrees with both the source and its own briefing copy. Both versions sum to 100%, so it is not a rounding artifact — it is a wrong number. This is the single most important fix.
   NOTE: `predictionsPage.*` is **outside the in-scope patch key list**, so I cannot ship it in `patches-v2/th.json`. Flagging for a follow-up edit by whoever owns that key: change `(40%)` → `(35%)` and `ความคุ้นเคย (15%)` → `ความคุ้นเคย (20%)`.

2. **[MED / SEO] The visible H1 line (`hero.headlineLine1` = "อ่านเกมก่อนนัดเริ่ม") carries zero primary-keyword weight.**
   The primary term "ทำนายฟุตบอลโลก 2026" only appears in `headlineLine2`/`subtitle`. The editorial hook is excellent and worth keeping, but on a page whose #1 ranking target is "ทำนายฟุตบอลโลก 2026 / วิเคราะห์บอลโลก 2026", the strongest on-page H1 line should not be keyword-empty. Recommend tightening `headlineLine2` so the kw cluster reads cleanly as the H1's second line (see revised version). Low-risk, high-SEO-value.

3. **[MED / consistency] `cta.title` over-stuffs "ฟุตบอลโลก 2026 ... ด้วย AI" where the EN is a short brand line ("Premium Intelligence Awaits").** The Thai CTA title "วิเคราะห์บอลโลก 2026 เชิงลึกด้วย AI รอคุณอยู่" is fine for SEO but reads slightly long/keyword-forward for a conversion headline near the bottom of the page (the kw is already saturated above — 50 on-page occurrences of "ฟุตบอลโลก 2026"). Minor tightening improves rhythm without losing intent.

4. **[LOW / consistency] Mixed register for "AI predictions" feature label vs nav.** Hero/meta brand the product as both ทำนาย and วิเคราะห์; the th.md QA notes (items 1–10) flag that สรุปประจำวัน vs บทวิเคราะห์รายวัน and โอกาสชนะ vs ความน่าจะเป็น are used inconsistently. The homepage itself is internally consistent enough; this is a site-wide note, not a homepage blocker.

5. **[LOW / out-of-scope leak — informational] `oddsPage` is largely untranslated English** (`oddsPage.heading`, `.description`, `.valueBetsDesc`, `.fullOddsTable`, etc. lines 447–478) and several `formationsPage`, `pointsPage`, `chat`, `articleSubscribe` keys remain in English. None are in the homepage in-scope set, but they will hurt the localized experience and should be queued. Not patched here.

6. **[LOW] Buddhist-era inconsistency is intentional but uneven.** `hero.dateRange` uses "2026" while `hero.kickoffBadge`/subscribe pages use "2569". th.md rationale (item 4 / QA item 10) already acknowledges this; leaving as-is is defensible, but pick one convention eventually.

## Revised version (recommended edits)

- **Revised SEO title:** (keep current — already optimal)
  `ทำนายฟุตบอลโลก 2026 ด้วย AI | KickOracle`  — 40 chars, primary kw front-loaded. No change needed.

- **Revised meta description:** (keep current — strong, 138 chars, kw + "เวลาไทย" + differentiators "ไม่มีโฆษณา"). No change needed.
  `ทำนายฟุตบอลโลก 2026 และวิเคราะห์บอลโลก 2026 ด้วย AI ครบ 48 ทีม 104 นัด — โอกาสชนะ ทีมเต็งแชมป์ ตารางบอลโลกเวลาไทย และสรุปรายวัน ไม่มีโฆษณา`

- **Revised H1 (`hero.headlineLine1` + `headlineLine2`):** keep the editorial hook line 1, but make line 2 the clean keyword line:
  - Line 1 (unchanged): `อ่านเกมก่อนนัดเริ่ม`
  - Line 2 (revised): `ทำนายและวิเคราะห์บอลโลก 2026 ด้วย AI ครบ 48 ทีม` → tightens the kw cluster and adds the "48 ทีม" scope signal that fans and SERPs both reward.

- **Revised H2s (home tool-cards / sections):** the existing card titles are already well-optimized and scannable on mobile:
  - `home.groupAnalysisTitle` = "วิเคราะห์ทุกสาย" (good — matches nav)
  - `home.fullScheduleTitle` = "ตารางบอลโลก 2026" (good — exact secondary kw + year)
  - `home.compareTeamsTitle` = "เปรียบเทียบทีม" (good)
  - `home.countdownTitle` = "นับถอยหลัง" (good)
  Only recommended tweak: `home.blogTitle` = "บทความ / บล็อก" → "บทวิเคราะห์ & บล็อกบอลโลก 2026" to inject the kw into an otherwise generic card title (see patch).

- **Rewritten weak sections (quote old → new):**
  - `cta.title` (tighten conversion headline, keep AI signal):
    OLD: `วิเคราะห์บอลโลก 2026 เชิงลึกด้วย AI รอคุณอยู่`
    NEW: `วิเคราะห์บอลโลก 2026 เชิงลึก ด้วย AI`
  - `home.blogTitle` (add kw to generic card):
    OLD: `บทความ / บล็อก`
    NEW: `บทวิเคราะห์ & บล็อกบอลโลก 2026`
  - `hero.headlineLine2` (make the H1's keyword line carry the full primary cluster + scope):
    OLD: `ทำนายและวิเคราะห์บอลโลก 2026 ด้วย AI`
    NEW: `ทำนายและวิเคราะห์บอลโลก 2026 ด้วย AI ครบ 48 ทีม`

## SEO checklist
- **Primary kw (ทำนายฟุตบอลโลก 2026 / ฟุตบอลโลก 2026):** PASS — in title, meta, tagline, subtitle; "ฟุตบอลโลก 2026" appears ~50× across page (saturated, not stuffed at any single node). Head term volume 1,900 (TH) per Semrush brief.
- **Secondary kw (วิเคราะห์บอลโลก 2026, ทีมเต็งแชมป์, ตารางบอลโลก 2026 เวลาไทย, สรุปกลุ่ม):** PASS — วิเคราะห์ used 61×, ทีมเต็งแชมป์ present, "เวลาไทย" modifier present 4× (matches locale intel), group/schedule cards carry exact terms.
- **Intent match:** PASS — informational + light transactional. EPL-neutral-spectator framing and time-conversion ("เตะกี่โมงไทย", "ตี 3") align with th.md primary intent. Travel deliberately de-emphasized (correct per strategy).
- **No stuffing:** PASS (borderline) — density is high but distributed; no single string is over-loaded. The only mild risk is `cta.title` repeating the kw low on the page; addressed in patch.
- **Title + meta + H1 + H2 + FAQ optimized:** PARTIAL — title/meta excellent; H2 cards good; **H1's visible first line is kw-empty** (addressed via headlineLine2 patch). FAQ is strong in th.md but the FAQ block is **not in messages/th.json**, so it cannot be verified/patched in the live page file — confirm FAQ shipped to the rendered page.

## Native speaker review notes
- **ดัชนีความสัมพันธ์ทีม vs ดัชนีเคมีทีม / "Chemistry":** page mixes ความสัมพันธ์ภายในทีม (home/features) with raw "Chemistry" (e.g. `groupPage.avgChemistry` line 844, `predictionsPage.chemistry` = "เคมี"). A native sports editor should lock ONE term. th.md QA item 1 flags this.
- **"ตี 3 บนมือถือก็ไม่พลาด" (tagline) vs "หน้าจอมือถือ ตี 3 ก็ไม่พลาด" (subtitle):** two slightly different phrasings of the same idiom across `meta.tagline` and `hero.subtitle`. Both read naturally; a native editor may want them identical for brand consistency.
- **โอกาสชนะ vs ความน่าจะเป็นในการชนะ:** homepage prefers โอกาสชนะ (good, casual/natural); deeper pages use ความน่าจะเป็น. Acceptable register split but worth a conscious decision.
- **วิธีคิด (for "Methodology"):** used in accuracy/about copy. th.md QA item 6 questions whether ระเบียบวิธี/วิธีการคำนวณ is more precise. Native call.
- **Needs-SEO-validation (per brief, coverage=semrush_good but thin top_related):** only the head term has a real volume (1,900). "ทำนายฟุตบอลโลก 2026", "วิเคราะห์บอลโลก 2026", "ทีมเต็งแชมป์บอลโลก 2026" have null volumes in the brief — treat as hypothesis-driven, validate with Ahrefs TH / GSC post-launch before doubling down.
- **Factual flag for human owner:** methodology weights (predictionsPage.methodFifa/methodStability) must be corrected to 35%/20% to match source + th.md. Out of homepage patch scope.
