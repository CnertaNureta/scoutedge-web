# Instrumentation Checklist — GA4 / GSC / Otterly

What I (Claude) can wire into code, and what you need to do in vendor dashboards. Without these, the KPI table in `marketing-plan.md` §8 is unmeasurable.

---

## 1. GA4 — what I'll wire when you give me the measurement ID

**You give me**: a `G-XXXXXXXX` measurement ID from your GA4 property.

**I'll add**:

- `src/components/analytics/GoogleAnalytics.tsx` — gtag snippet, lazy-loaded after first idle
- `src/lib/analytics/events.ts` — typed event helpers
- Page-view auto-emit on route change (next-intl-aware)
- Conversion events:
  - `newsletter_signup` (source: 'homepage' | 'popup' | 'article' | 'hero')
  - `push_optin_granted`
  - `prediction_made` (match_slug, locale, signed_in: bool)
  - `bracket_completed`
  - `pwa_install_accepted`
  - `share_card_generated`
- UTM params persist in sessionStorage so first-touch attribution survives the funnel.

**Already on the repo**: GTM is wired in `[locale]/layout.tsx:21` via `GoogleTagManagerScript` + `GoogleTagManagerNoScript`. Confirm whether you want GA4 directly or through GTM — GTM is more flexible but slower; GA4 direct is leaner. My recommendation: GA4 direct, keep GTM for everything else.

---

## 2. Google Search Console — sitemap resubmit + DOM verification

**Action items for you in GSC**:

1. **Resubmit sitemap**: `https://kickoracle.com/sitemap.xml` — the SEO sprint expanded coverage from 1,520 → 54,720 URLs across 22 chunks. GSC needs to re-discover.
2. **Submit news-sitemap**: `https://kickoracle.com/news-sitemap.xml` — required to be considered for Google News & Top Stories.
3. **Verify each locale subdomain or path**: GSC treats hreflang paths as a single property only if verified. Confirm `https://kickoracle.com` is verified via DNS TXT (preferred — covers all locales).
4. **Set International Targeting → Language** to "Unspecified" since you serve 19 locales.

**What I can add code-side**:

- Auto-include the GSC verification meta tag if you set `GSC_VERIFICATION_TOKEN` in env. Drop it in and I'll wire it into `[locale]/layout.tsx`.
- A `/api/health/sitemap` route that returns the current per-locale URL count, so you can sanity-check from a terminal.

---

## 3. AI-Overview citation tracking (Otterly / Peec)

**Why this matters**: Google AI Overviews cut organic CTR by ~58% on covered queries. The defence is to be the cited source, not just the ranked page. You need a tool to monitor "is kickoracle.com cited when users ask AI questions like 'who will win the world cup 2026'".

**Vendor options**:

| Tool | Cost ballpark | What it gives you |
|---|---|---|
| **Otterly.ai** | $89–$249/mo | Tracks ChatGPT, Gemini, Perplexity citations per query |
| **Peec.ai** | $49–$199/mo | Cheaper, AI Overviews + ChatGPT only |
| **Profound** | $500+/mo | Enterprise, deeper attribution |

**Recommendation for budget**: Peec.ai for $49/mo for the next 60 days. Reassess in August.

**Action items**:

1. Sign up for Peec (or Otterly).
2. Add the verification snippet they give you to `<head>`. Send me the snippet and I'll add it to `[locale]/layout.tsx` via the `other.meta` field.
3. Seed 30–50 tracked queries to start. Suggested seed list:
   - `world cup 2026 predictions`
   - `who will win world cup 2026`
   - `world cup 2026 dark horse`
   - `best ai world cup prediction tool`
   - `world cup 2026 host city travel`
   - `[every host city] world cup tickets`
   - `[top 20 teams] world cup 2026 chances`
   - `world cup 2026 group [A-L] predictions`
   - `[top 30 players] world cup 2026 outlook`
   - `world cup 2026 third place qualification`
   - `world cup 2026 format explained`

---

## 4. Beehiiv conversion attribution

**Action items in Beehiiv dashboard**:

1. Enable Beehiiv → GA4 integration (Beehiiv exports `email_subscribed`, `email_opened`, `email_clicked` events to GA4).
2. Tag every outbound link in your emails with UTM params (Beehiiv supports a global UTM template — set source=newsletter, medium=email, campaign=daily-briefing-2026-06).
3. Set up "subscriber milestones" automation: trigger when audience hits 1k, 5k, 10k, 25k, 50k — so you know when growth changes regime.

**Code-side**: I'll add a `?utm_source=newsletter` capture on landing pages that auto-tags any in-session conversion as newsletter-attributed.

---

## 5. Push-notification conversion tracking

The `usePushNotifications` hook now resolves to a Supabase row in `push_subscriptions`. Add to `events.ts`:

- `push_optin_shown` — fired by `PushOptInBanner` when it renders
- `push_optin_dismissed`
- `push_optin_granted`
- `push_notification_clicked` — fired by the service worker on `notificationclick` event

Then you can compute opt-in conversion rate per page where the banner triggered. Useful for tuning the engagement delay.

---

## 6. Dashboard targets (Looker / Metabase / Beehiiv native)

Build these five charts:

1. **Daily newsletter signups by source** — stacked bar (homepage / popup / article / hero / api)
2. **GSC indexed pages over time** — line, expect 1.5k → 8k+ by kickoff
3. **Top 25 keyword positions over time** — table updated weekly from GSC API
4. **AI Overview citation count** — line, from Peec/Otterly export
5. **Push opt-in conversion** — funnel: page-view → banner-shown → granted

I can scaffold a `/admin/dashboard` route inside the app (gated to admin emails) if you'd rather not pay for Metabase. Lower fidelity but free.

---

## 7. What I'm doing now vs waiting on you

| Step | Status | Who |
|---|---|---|
| ExitIntentPopup + Push banner wired | ✅ done | me |
| GA4 measurement ID env wiring | ⏳ waiting | you set `NEXT_PUBLIC_GA4_ID` in Vercel |
| GSC verification meta | ⏳ waiting | you set `GSC_VERIFICATION_TOKEN` |
| Peec/Otterly snippet | ⏳ waiting | you sign up + send snippet |
| Beehiiv UTM + GA4 link | ⏳ waiting | you (dashboard config) |
| Event helpers + emitters | 🟡 ready when env lands | me — will scaffold in a follow-up commit once you confirm GA4 vs GTM |
