---
title: GA4 Instrumentation Spec — KickOracle WC2026
campaign: Read the Match · World Cup 2026
task: P0-19 (Sprint G)
owner: "@data-analyst → engineering"
status: shippable
date: 2026-05-22
kickoff_deadline: 2026-06-11
related:
  - output/content/wc2026-read-the-match/2026-05-22-pricing-ab-variants.md (E1)
  - docs/marketing/drafts/instrumentation-checklist.md
  - marketing plan/kickoracle-sprint-agent-tasks.md (A5)
---

# GA4 Instrumentation Spec — KickOracle WC2026 (P0-19)

This is the single source of truth for what an engineer needs to wire into ScoutEdge for
GA4 to actually drive the KPI dashboard at kickoff. Six conversion events, the supporting
funnel events, UTM persistence, the E1 variant cookie, dashboards, and pre-launch QA.

Recommendation up-front: **GA4 direct via `gtag.js`, with GTM kept for everything else.**
Lean, lower latency, and the conversion events below are stable enough that we don't need
the GTM container as a rule-engine layer. GTM stays in `[locale]/layout.tsx` for third-party
tags. If engineering chooses **server-side GTM** instead (worth it for ad-blocker resilience),
the event names, parameters, and cookie rules below do not change — only the transport does.

## Conventions

- **Naming**: `snake_case`, verb-led, present-tense object (`bracket_completed`, not
  `complete_bracket`). Custom events; do not collide with GA4 enhanced-measurement reserved
  names (`page_view`, `scroll`, `click`, `file_download`, etc.).
- **Parameter types**: GA4 accepts strings (max 100 chars) and numbers. `bool` → send as
  `'true'` / `'false'` strings to survive the `Item-scoped` cast. `locale` always ISO 639-1
  (`en`, `es`, `zh`, `pt`, ar, fr, ja, ko, de, it, nl, tr, pl, id, ru, fa, th, vi, hu).
- **PII**: never send email, IP, or display name. User IDs are the Supabase `user.id` UUID,
  set via `gtag('set', { user_id })` after sign-in only.
- **Currency**: always `USD`. Money values in dollars (not cents) — GA4 ecommerce expects
  dollars even though the ScoutEdge backend stores cents.
- **Helper**: all events go through `src/lib/analytics/events.ts` (typed wrapper). No direct
  `window.gtag` calls outside that module.

---

## A. The six conversion events

Each event below has: name, fire location, parameters with example values, conversion flag,
dashboard it powers, and a concrete `gtag` snippet.

### A.1 `newsletter_signup`

- **Fire location**: any newsletter form submission success — homepage hero, exit-intent
  popup, article inline forms, footer, `/methodology` CTA, blog post CTAs. Fired by
  `src/lib/analytics/events.ts → trackNewsletterSignup()`.
- **Conversion in GA4 admin**: **YES**. This is KPI #2 (newsletter from 42K baseline).
- **Powers dashboard**: KPI scorecard · funnel · "Daily newsletter signups by source"
  stacked bar.

| Parameter | Type | Required | Example |
|---|---|---|---|
| `source` | string | yes | `homepage` / `popup` / `article` / `hero` / `footer` / `methodology` / `blog` / `pricing` |
| `locale` | string | yes | `en` |
| `placement_slot` | string | no | `hero_form` / `inline_after_para_3` / `exit_intent_v2` |
| `utm_source` | string | auto | from persisted UTM (see §C) |
| `utm_medium` | string | auto | from persisted UTM |
| `utm_campaign` | string | auto | from persisted UTM |
| `is_signed_in` | string | yes | `'true'` / `'false'` |

```js
gtag('event', 'newsletter_signup', {
  source: 'homepage',
  locale: 'en',
  placement_slot: 'hero_form',
  utm_source: 'twitter',
  utm_medium: 'social',
  utm_campaign: 'wc2026-squad-announce',
  is_signed_in: 'false',
});
```

### A.2 `push_optin_granted`

- **Fire location**: `usePushNotifications` hook resolves with `granted` state, after the
  Supabase `push_subscriptions` row insert succeeds. Pair with `push_optin_shown` and
  `push_optin_dismissed` (non-conversion supporting events, see §B).
- **Conversion in GA4 admin**: **YES**. Push is the bracket-day re-engagement lever.
- **Powers dashboard**: Push opt-in funnel (page_view → push_optin_shown → push_optin_granted).

| Parameter | Type | Required | Example |
|---|---|---|---|
| `trigger_page` | string | yes | `/matches/[id]` / `/bracket` / `/methodology` |
| `engagement_seconds` | number | yes | `47` (seconds on site before opt-in shown) |
| `locale` | string | yes | `en` |
| `is_signed_in` | string | yes | `'true'` / `'false'` |

```js
gtag('event', 'push_optin_granted', {
  trigger_page: '/matches/spain-vs-germany',
  engagement_seconds: 47,
  locale: 'en',
  is_signed_in: 'true',
});
```

### A.3 `prediction_made`

- **Fire location**: `/predict` page, after server-side batch prefetch returns and the user
  commits a pick (per-match dropdown commit OR the "lock all" CTA). Also fires from
  individual match-detail pages where the inline predictor is wired.
- **Conversion in GA4 admin**: **NO** (volume too high; instead tracked as engagement event
  and as a funnel step into `bracket_completed`).
- **Powers dashboard**: Funnel · engagement-per-locale breakdown.

| Parameter | Type | Required | Example |
|---|---|---|---|
| `match_slug` | string | yes | `spain-vs-germany-2026-06-12` |
| `match_id` | string | yes | `match_a1b2c3` |
| `prediction_type` | string | yes | `outcome` / `score` / `first_scorer` |
| `predicted_value` | string | yes | `home_win` / `2-1` / `lamine_yamal` |
| `locale` | string | yes | `en` |
| `is_signed_in` | string | yes | `'true'` / `'false'` |
| `bracket_session_id` | string | no | UUID linking picks within one bracket build |

```js
gtag('event', 'prediction_made', {
  match_slug: 'spain-vs-germany-2026-06-12',
  match_id: 'match_a1b2c3',
  prediction_type: 'outcome',
  predicted_value: 'home_win',
  locale: 'en',
  is_signed_in: 'true',
  bracket_session_id: 'br_8e7d6c',
});
```

### A.4 `bracket_completed`

- **Fire location**: `/bracket` page, after the final pick is locked and the bracket is
  persisted server-side (Supabase `brackets` table insert returns success). Fires once per
  completed bracket — NOT on every edit.
- **Conversion in GA4 admin**: **YES**. This is KPI #3 (bracket completions → funnel into
  Tournament Pass).
- **Powers dashboard**: KPI scorecard · funnel · cohort retention curve.

| Parameter | Type | Required | Example |
|---|---|---|---|
| `bracket_session_id` | string | yes | `br_8e7d6c` |
| `pick_count` | number | yes | `64` (full bracket) |
| `agreement_with_oracle_pct` | number | yes | `73` (rounded int 0–100) |
| `time_to_complete_seconds` | number | yes | `423` |
| `locale` | string | yes | `en` |
| `is_signed_in` | string | yes | `'true'` / `'false'` |
| `entry_referrer` | string | no | `pricing_variant_c` / `share_link` / `organic` |

```js
gtag('event', 'bracket_completed', {
  bracket_session_id: 'br_8e7d6c',
  pick_count: 64,
  agreement_with_oracle_pct: 73,
  time_to_complete_seconds: 423,
  locale: 'en',
  is_signed_in: 'true',
  entry_referrer: 'pricing_variant_c',
});
```

### A.5 `pwa_install_accepted`

- **Fire location**: PWA install prompt resolves with `outcome === 'accepted'` from the
  `beforeinstallprompt` event handler. Pair with `pwa_install_prompted` and
  `pwa_install_dismissed` (supporting events, §B).
- **Conversion in GA4 admin**: **YES** (low-volume but high-retention signal).
- **Powers dashboard**: KPI scorecard secondary tile.

| Parameter | Type | Required | Example |
|---|---|---|---|
| `prompt_source` | string | yes | `auto_after_3_pageviews` / `manual_settings_button` |
| `platform` | string | yes | `android` / `ios_safari` / `desktop_chrome` |
| `locale` | string | yes | `en` |
| `is_signed_in` | string | yes | `'true'` / `'false'` |

```js
gtag('event', 'pwa_install_accepted', {
  prompt_source: 'auto_after_3_pageviews',
  platform: 'android',
  locale: 'en',
  is_signed_in: 'false',
});
```

### A.6 `share_card_generated`

- **Fire location**: OG-image API success (per A4 in the sprint task list — "You vs. the
  Oracle" share card). Fires on the click of any "Share" button that resolves a generated
  OG image — bracket share, match-brief share, leaderboard share.
- **Conversion in GA4 admin**: **YES** (viral coefficient proxy).
- **Powers dashboard**: KPI scorecard · "Top share surfaces" breakdown table.

| Parameter | Type | Required | Example |
|---|---|---|---|
| `card_type` | string | yes | `bracket_vs_oracle` / `match_brief` / `leaderboard_rank` / `prediction_recap` |
| `share_surface` | string | yes | `twitter` / `whatsapp` / `copy_link` / `instagram_story` / `native_share` |
| `source_page` | string | yes | `/bracket/complete` / `/matches/spain-vs-germany` |
| `locale` | string | yes | `en` |
| `is_signed_in` | string | yes | `'true'` / `'false'` |

```js
gtag('event', 'share_card_generated', {
  card_type: 'bracket_vs_oracle',
  share_surface: 'twitter',
  source_page: '/bracket/complete',
  locale: 'en',
  is_signed_in: 'true',
});
```

---

## B. Supporting funnel events

These are not conversions in GA4 admin, but they make the funnel measurable and the
A/B test analyzable. Same `gtag` helper, same UTM auto-attach.

### B.1 `page_view` (auto via enhanced measurement)

Keep GA4 enhanced measurement ON for `page_view`. Add custom dimension `locale` to every
page-view by setting it on `gtag('config', ..., { locale })` at route change. Set
`page_referrer` from `document.referrer` (the GA4 default already does this, but be
explicit for the first paint of a Next.js client transition).

### B.2 Checkout funnel — Tournament Pass

```js
// fired by the Tournament Pass primary CTA click on /pricing
gtag('event', 'wc_pass_checkout_started', {
  ko_pricing_variant: 'B',   // see §D
  price_usd: 39.99,
  currency: 'USD',
  locale: 'en',
});

// fired by the Stripe success webhook → client (or a server-side MP call, §F)
gtag('event', 'wc_pass_checkout_completed', {
  ko_pricing_variant: 'B',
  transaction_id: 'cs_test_a1b2c3',
  value: 39.99,
  currency: 'USD',
  locale: 'en',
  is_first_purchase: 'true',
});
```

Mark `wc_pass_checkout_completed` as a **Conversion** in GA4 admin (it is the headline
KPI #1 — paid conversion).

### B.3 Checkout funnel — Premium subscription

```js
gtag('event', 'premium_subscribe_started', {
  ko_pricing_variant: 'B',
  price_usd: 9.99,
  currency: 'USD',
  billing_period: 'monthly',
  locale: 'en',
});

gtag('event', 'premium_subscribe_completed', {
  ko_pricing_variant: 'B',
  transaction_id: 'sub_a1b2c3',
  value: 9.99,
  currency: 'USD',
  billing_period: 'monthly',
  locale: 'en',
});
```

Mark `premium_subscribe_completed` as **Conversion** (secondary to Tournament Pass).

### B.4 Methodology + pricing micro-conversions (per E1)

```js
// /pricing → methodology link click (Variant B's diagnostic signal)
gtag('event', 'pricing_methodology_click', {
  ko_pricing_variant: 'B',
  link_position: 'trust_strip',  // or 'faq_q1' / 'feature_table_row7'
  locale: 'en',
});

// /methodology page view (auto via enhanced measurement) supplemented with:
gtag('event', 'methodology_view', {
  scroll_depth: 'unknown',  // updated on scroll observer hit
  referrer_section: 'pricing',  // 'matches' / 'bracket' / 'briefing' / 'direct'
  locale: 'en',
});

// /methodology CTAs at the bottom
gtag('event', 'methodology_cta_bracket_click', {
  cta_position: 'bottom',
  locale: 'en',
});

gtag('event', 'methodology_cta_newsletter_click', {
  cta_position: 'bottom',
  locale: 'en',
});
```

### B.5 Supporting push/PWA events

```js
gtag('event', 'push_optin_shown', { trigger_page, engagement_seconds, locale });
gtag('event', 'push_optin_dismissed', { trigger_page, engagement_seconds, locale });
gtag('event', 'push_notification_clicked', { campaign, notification_id, locale });

gtag('event', 'pwa_install_prompted', { prompt_source, platform, locale });
gtag('event', 'pwa_install_dismissed', { prompt_source, platform, locale });
```

---

## C. UTM persistence rules

The 42K newsletter is the highest-LTV path; we must be able to attribute a paid conversion
back to the channel that planted the seed weeks earlier.

### C.1 Strategy

- **First-touch** (planted) and **last-touch** (closed the sale) both attached to every
  conversion event as event parameters. GA4's built-in attribution stays on default, but we
  also send the raw UTMs as parameters so we can rebuild attribution in BigQuery later.

### C.2 Capture + storage

- **First-touch**: read UTM params from `window.location.search` on the very first
  pageview in a browser. Persist to a single first-party cookie:
  - Name: `ko_utm_first`
  - Value: JSON-encoded `{ s, m, c, t, n }` (source, medium, campaign, term, content)
  - TTL: **180 days**
  - `SameSite=Lax`, `Secure`, path `/`. Domain `.kickoracle.com` so it survives across
    locales (no subdomain split today, but defensive).

- **Last-touch**: read UTM params on every pageview where `utm_source` is present.
  Overwrite the cookie:
  - Name: `ko_utm_last`
  - Same shape, **30-day TTL** (last-touch is for the close window, not for life).

- **Fallback**: if no UTMs on the URL but `document.referrer` is a known organic source
  (Google, Bing, DuckDuckGo) AND `ko_utm_first` is empty, write a synthetic
  `{ s: 'google', m: 'organic', c: null }` style record so first-touch is never blank.

- **Storage layer**: cookies are the wire format. Mirror into `sessionStorage` for the
  client-side helper (avoids reading the cookie on every event); `sessionStorage` is the
  source of truth for the current tab, cookie is the source of truth across tabs/sessions.

### C.3 Attach to events

The `events.ts` helper reads `ko_utm_first` + `ko_utm_last` and merges into every event:

```js
function withUtmParams(payload) {
  const first = readUtmCookie('ko_utm_first');
  const last = readUtmCookie('ko_utm_last');
  return {
    ...payload,
    utm_source: last?.s || first?.s,
    utm_medium: last?.m || first?.m,
    utm_campaign: last?.c || first?.c,
    first_touch_source: first?.s,
    first_touch_campaign: first?.c,
    first_touch_days_ago: first?.t_stamp
      ? Math.floor((Date.now() - first.t_stamp) / 86400000)
      : null,
  };
}
```

`first_touch_days_ago` is the signal that proves the newsletter is doing slow-burn paid
conversion. It is the single most underused parameter we'll have.

### C.4 Cross-domain

- **In scope today**: `kickoracle.com` + locale paths (no subdomain split). Cookie domain
  `.kickoracle.com` covers it.
- **Out of scope**: Beehiiv links go to `kickoracle.beehiiv.com` — that's a separate GA4
  property if/when Beehiiv→GA4 native integration is wired (see drafts checklist §4).
  Every outbound link in Beehiiv emails carries the UTM template
  `?utm_source=newsletter&utm_medium=email&utm_campaign=daily-briefing-YYYY-MM`, so the
  landing page captures them on arrival.
- Add `linker: { domains: ['kickoracle.com', 'kickoracle.beehiiv.com'] }` to the gtag
  config only if/when we want shared `_ga` cookie — defer.

---

## D. Variant cookie — `ko_pricing_variant` (E1 A/B)

Per the E1 spec (`output/content/wc2026-read-the-match/2026-05-22-pricing-ab-variants.md`),
the `/pricing` page splits 33/33/33 across three variants (A — Editorial, B — Proof,
C — Bracket-first).

### D.1 Bucketing

- **Server-side at first `/pricing` view**. The Next.js route handler for `/pricing`
  checks for an incoming `ko_pricing_variant` cookie. If missing, hash a per-session ID
  into one of `A | B | C` with even buckets:

  ```ts
  // pseudocode in the /pricing route loader
  const sessionId = cookies.get('ko_session') ?? crypto.randomUUID();
  const bucket = ['A', 'B', 'C'][hashToInt(sessionId) % 3];
  setCookie('ko_pricing_variant', bucket, {
    maxAge: 60 * 60 * 24 * 60, // 60 days
    sameSite: 'lax', secure: true, path: '/',
  });
  ```

- **TTL 60 days** — same buyer who sees variant B on day 1 sees variant B on day 14 when
  they convert. No flicker, no client-side hydration mismatch.
- **Crawlers**: detect the GoogleBot UA in middleware and always serve **Variant B**
  (Proof) without setting a cookie — keeps the indexed copy stable. Variant B is the
  default-shipped copy if A/B infra fails.

### D.2 Attach to events

`ko_pricing_variant` is added as an event parameter to **every** event fired while the
cookie is set, not just pricing events. That way a `bracket_completed` followed by a
`wc_pass_checkout_completed` 4 days later still carries the variant, which we need for
the bracket-completer → Pass cohort cut in the E1 dashboard.

```js
function withVariantParam(payload) {
  const v = readCookie('ko_pricing_variant');
  return v ? { ...payload, ko_pricing_variant: v } : payload;
}
```

### D.3 SEO duplicate-content guard

- All three variants live at the **same URL** `/pricing` — variant chosen by cookie at
  render time. Canonical `<link rel="canonical" href="https://kickoracle.com/pricing">`
  on every variant. No `?variant=` query params, no separate URLs.
- GoogleBot always sees Variant B (per D.1). No `noindex` needed.
- Per the E1 cross-variant launch checklist (line 283 of the variants doc): "Server-side
  variant assignment — no client-side flicker, no SEO duplicates (canonical stays
  /pricing for all three)." Re-stated here so engineering doesn't have to cross-reference.

---

## E. Dashboards to set up

Two GA4 dashboards (Explorations or Looker Studio connected to GA4), plus the existing
custom heatmap layer from A5 (Microsoft Clarity is the recommendation — free).

### E.1 Pricing funnel dashboard (the E1 test dashboard)

Funnel exploration in GA4 → "Pricing A/B Funnel":

1. `page_view` where `page_path = /pricing`
2. variant-served (custom event we infer from any event with `ko_pricing_variant` set —
   or fire a dedicated `pricing_variant_served` on first paint, see B.4 add)
3. `wc_pass_checkout_started`
4. `wc_pass_checkout_completed`

Segmented by `ko_pricing_variant` (A / B / C). Daily + weekly view. Freeze at kickoff
(Jun 11) and pick the winner.

Add a parallel funnel for Premium:
`page_view → premium_subscribe_started → premium_subscribe_completed`, same variant cut.

### E.2 KPI scorecard (Looker Studio, the team-facing one)

One Looker Studio dashboard, five tiles (mirrors the KPI list in `context/MEMORY.md`):

| Tile | Metric | Source |
|---|---|---|
| 1. Paid conversion | `wc_pass_checkout_completed` count + sum(`value`) | GA4 |
| 2. Newsletter subs | `newsletter_signup` count, delta vs 42K baseline | GA4 + Beehiiv API |
| 3. Bracket completions | `bracket_completed` count | GA4 |
| 4. Organic traffic | sessions where `source/medium = google/organic` | GA4 |
| 5. AI-Overview citations | citation count per day | Peec.ai export (manual until API) |

Daily refresh, weekly trend view, segmented by locale (default `en`, toggle for `es` +
`pt`). Per the data-dashboard skill: scorecard row first, channel chart by ORB next,
trend line, breakdown table, three brand-voice takeaways at the bottom.

### E.3 Channel chart (ORB)

Bucket every `newsletter_signup`, `wc_pass_checkout_completed`, `bracket_completed` by:

- **Owned**: `utm_source ∈ { newsletter, daily_briefing, push }` OR direct + signed-in.
- **Rented**: `utm_source ∈ { twitter, x, tiktok, instagram, reddit, youtube }`.
- **Borrowed**: `utm_source ∈ { podcast_*, espn, theathletic, guardian, ... }` OR
  `referrer` matches a known press domain.

This is the ORB attribution view from the MEMORY KPI hierarchy. Channel chart in the
dashboard uses these three series, same color (per `brand-context/assets.md`) every chart.

---

## F. Pre-launch QA checklist

### F.1 Realtime DebugView

For every conversion event in §A and every supporting event in §B:

- [ ] Open GA4 → Admin → DebugView in one tab.
- [ ] Open the site with `?_dbg=1` (helper enables `gtag('config', ..., { debug_mode: true })`).
- [ ] Trigger the event manually.
- [ ] Confirm it lands in DebugView within 5 seconds.
- [ ] Confirm every parameter from the spec is present and typed correctly (strings vs.
      numbers — DebugView shows the type).
- [ ] Confirm `ko_pricing_variant` is present on **every** event when the cookie is set.
- [ ] Confirm `utm_source` + `first_touch_source` are present when UTM cookies are set.

### F.2 Ad-blocker / browser-extension blockers

GA4 client-side is blocked by uBlock, AdGuard, Brave Shields, and Safari ITP for ~25-40%
of sessions in our demo (data-curious / privacy-aware fans skew high). Two-tier fix:

- **Tier 1 (must-have for Jun 11)**: server-side Stripe webhook fires
  `wc_pass_checkout_completed` and `premium_subscribe_completed` via the **GA4
  Measurement Protocol** (POST to `https://www.google-analytics.com/mp/collect`). These
  are the two events whose dollar values we cannot afford to lose.
- **Tier 2 (nice-to-have)**: full server-side GTM on `gtm.kickoracle.com` proxies
  everything through a first-party domain. Defer past kickoff if engineering is tight —
  Tier 1 alone covers the headline KPI.

Required for Measurement Protocol:

- `MEASUREMENT_PROTOCOL_API_SECRET` in Vercel env (generated in GA4 admin → Data Streams
  → Measurement Protocol API secrets).
- `client_id` passed through from the client-side `_ga` cookie if available, else a
  synthetic UUID anchored on the Supabase user.id.

### F.3 Cross-locale QA

- [ ] Trigger `newsletter_signup` from `/en`, `/es`, `/zh`, `/pt` — confirm `locale` param
      matches the route prefix in DebugView.
- [ ] **Compliance grep** on Chinese surfaces — confirm no `博彩` in any event name,
      parameter value, or page string that GA4 will record as `page_title`. (Per
      `CLAUDE.md` §5 and the campaign master plan.)

### F.4 Variant + UTM persistence QA

- [ ] First visit to `/pricing` sets `ko_pricing_variant` server-side; confirm in
      DevTools → Application → Cookies.
- [ ] Refresh page — same variant served.
- [ ] Open incognito with `?utm_source=newsletter&utm_medium=email&utm_campaign=test` —
      confirm `ko_utm_first` and `ko_utm_last` written.
- [ ] Close incognito, reopen with new UTMs — confirm `ko_utm_first` is unchanged,
      `ko_utm_last` is overwritten.
- [ ] Complete a bracket and a Tournament Pass checkout — confirm both events carry the
      original `first_touch_source` and the current `ko_pricing_variant`.

### F.5 Conversion flag audit (in GA4 admin)

Mark these as Conversions (toggle in Admin → Events):

- [ ] `newsletter_signup`
- [ ] `push_optin_granted`
- [ ] `bracket_completed`
- [ ] `pwa_install_accepted`
- [ ] `share_card_generated`
- [ ] `wc_pass_checkout_completed`
- [ ] `premium_subscribe_completed`

Leave **NOT** marked as Conversions (engagement only):

- `prediction_made`, `page_view`, `pricing_methodology_click`, `methodology_view`,
  `methodology_cta_bracket_click`, `methodology_cta_newsletter_click`,
  `wc_pass_checkout_started`, `premium_subscribe_started`, `push_optin_shown`,
  `push_optin_dismissed`, `pwa_install_prompted`, `pwa_install_dismissed`.

---

## G. Sitemap resubmission step (post-GA4 ship)

The campaign board flags: after GA4 ships, **resubmit sitemap to GSC**. Concrete steps:

1. **Confirm sitemap is current**:
   - Hit `https://kickoracle.com/sitemap.xml` in the browser. Expect the index file
     listing 22 chunk sitemaps (per the drafts checklist §2, post-SEO-sprint expansion
     from 1,520 → 54,720 URLs).
   - Hit each chunk listed in the index (or spot-check 3) — confirm they return 200 and
     contain `<url>` entries with `lastmod` no older than 7 days.
   - Hit `https://kickoracle.com/news-sitemap.xml` — confirm it exists and lists the most
     recent ≤72h editorial pieces (Daily Briefing, methodology updates, team previews).

2. **Verify GSC property is healthy**:
   - GSC → property `https://kickoracle.com`.
   - Settings → Ownership verification — confirm DNS TXT verification is green (covers
     all locale paths under one property).
   - Settings → International Targeting → Language = **Unspecified** (we serve 19
     locales, so the property is multilingual).

3. **Resubmit the sitemap**:
   - GSC → Sitemaps → enter `sitemap.xml` → Submit.
   - GSC → Sitemaps → enter `news-sitemap.xml` → Submit.
   - For each chunk listed in the index, GSC will discover automatically once the index
     is resubmitted; manual per-chunk resubmit is only needed if a specific chunk reports
     `Couldn't fetch` after 48h.

4. **Tag the URL Inspection on three high-value URLs** to force re-crawl:
   - `https://kickoracle.com/methodology`
   - `https://kickoracle.com/pricing`
   - `https://kickoracle.com/bracket`
   - GSC → URL Inspection → enter URL → "Request Indexing" for each.

5. **Verify the GA4 ↔ GSC link**:
   - GA4 → Admin → Product Links → Search Console Links → Link.
   - Pick the verified `https://kickoracle.com` property.
   - This makes the "Organic search" channel in §E.2 trustworthy — pre-link, GA4's
     organic search numbers and GSC's clicks numbers will not reconcile.

6. **Wait + verify** (48 hours post-submit):
   - GSC → Sitemaps → confirm "Last read" timestamp updates and submitted URL count
     matches the chunk index.
   - GSC → Coverage → confirm indexed page count is climbing toward the 54,720 target.
     The drafts checklist §2 sets the expectation of 1.5k → 8k+ by kickoff for the chart
     (Looker Studio E.2 tile "GSC indexed pages over time").

GA4 doesn't directly cause GSC to re-discover anything, but the resubmission step is the
right moment to do it: instrumentation lands and the funnel becomes observable
simultaneously.

---

## H. Engineering picks open for the founder

Three decisions the engineer should know are on the table — none block the spec, all
change *how* it ships, not *what* it ships:

1. **Server-side GTM vs. client-side `gtag.js`** — client-side is the recommended cut for
   Jun 11. Server-side GTM is the better long-term answer for ad-blocker resilience but
   needs `gtm.kickoracle.com` DNS + container provisioning (~2 days). Defer past kickoff.
2. **Measurement Protocol for Stripe webhooks** — strongly recommended for Tier 1 (§F.2).
   Roughly half a day of engineer work; protects the headline KPI from being undercounted.
3. **Custom dimensions in GA4 admin** — register `locale`, `ko_pricing_variant`, and
   `first_touch_source` as **event-scoped custom dimensions** in GA4 admin (Configure →
   Custom Definitions). Without this, the params are sent but cannot be used as
   dimensions in Explorations. 15 minutes; do it before any QA pass.

---

## Minimum-viable cut for kickoff (Jun 11)

**Must ship (P0 for the spec to be useful at kickoff):**

- All six conversion events (§A.1–A.6) wired via `events.ts` and marked as Conversions in
  GA4 admin.
- `wc_pass_checkout_completed` + `premium_subscribe_completed` (B.2, B.3) wired AND
  duplicated via Measurement Protocol from the Stripe webhook (F.2 Tier 1).
- `ko_pricing_variant` cookie + canonical-URL guard (§D) — without this the E1 A/B test
  is unanalyzable.
- `ko_utm_first` + `ko_utm_last` capture + attach to every conversion event (§C).
- The three custom dimensions registered in GA4 admin (H.3).
- DebugView QA pass (§F.1) for all six conversion events + the two checkout events.
- Sitemap resubmission per §G immediately after deploy.

**Nice-to-have (defer past kickoff if engineering is tight):**

- Server-side GTM (`gtm.kickoracle.com`) for full ad-blocker resilience (H.1).
- Methodology supporting events (§B.4) beyond `pricing_methodology_click` — the
  `methodology_view` and bottom-CTA clicks are diagnostic, not blocking.
- PWA + push supporting events (§B.5) — granted/accepted are the conversion events that
  matter; shown/dismissed are tuning data we can backfill.
- GSC Looker Studio "Indexed pages over time" tile — manual screenshot weekly is fine
  until we wire the GSC API.

**Depends on engineering picks:**

- Whether `pricing_variant_served` fires as a dedicated event (cleaner Funnel
  Exploration) or is inferred from any event with `ko_pricing_variant` set (one fewer
  call, less clean). Recommend the dedicated event — costs nothing.
- Whether Stripe `client_id` reconciliation uses the `_ga` cookie (preferred) or a
  synthetic UUID anchored on `user.id` (fine if the buyer was signed in). Measurement
  Protocol works either way; the `_ga` path produces cleaner cross-event joins.
- Whether GA4 lives behind the existing GTM container or runs direct via `gtag.js` —
  recommend direct (lighter, lower latency). If GTM, every event still routes through
  the same `events.ts` helper — only the transport differs.
