---
cohort: C — Final-day impulse cohort (决赛日冲动买家)
cohort_definition: |
  Users who purchased Tournament Pass between 2026-07-10 and 2026-07-25
  (the last 16 days of the tournament — round of 16, quarters, semis, final).
  Their 60-day entitlement runs into September, so they still have meaningful time
  left on a pass we just sunset.
trigger:
  dashboard_banner: Live from 2026-07-26 00:00 UTC through 2026-09-15
  email: 2026-07-26 01:00 UTC (T+1h, matches runbook §T+1h cohort C step)
audience_size_estimate: TBD — see scripts/pricing-v2-readiness.mjs output (§ 5. Cohort sizing), narrow to purchase_date >= 2026-07-10
delivery_channel: both (email + in-app banner)
offer: |
  Pro-rated Tournament Pass remaining balance applied as a credit on the first month
  (or first year) of Season Pass. Credit cap = $39.99; floor = $5. Computed from
  `(valid_until - 2026-07-26) / 60_days × 3999¢`, rounded to nearest cent.
tracking:
  utm_source: lifecycle
  utm_medium: email
  utm_campaign: cohort-c-final-day-impulse
  utm_content: tournament-prorated-credit
  banner_event: pricing_v2_cohort_c_banner_view / _click / _dismiss
pixel: Standard open + click; Stripe `client_reference_id={user_id}`; banner emits client-side events to the analytics pipeline (PostHog or equivalent)
---

# Cohort C — Final-day impulse migration

## Cohort framing

These users bought a Tournament Pass in the final two weeks of the World Cup — many on the day of the final itself. They paid $39.99 expecting 60 days of coverage and we just sunset the tournament product mid-entitlement. **The pitch is gratitude and value-preservation, not upsell.** Their money is still working: we're applying the pro-rated remainder as a credit on Season Pass.

Do not lead with "buy more." Lead with "here's what you already have, here's how it carries forward."

---

## English email — Variant A (subject)

**Subject A1:** Your Tournament Pass credit is waiting — here's how it works

**Subject A2:** {credit_amount_usd} from your Tournament Pass — applied to Season Pass

**Preheader:** We sunset Tournament Pass today. Your remaining balance carries forward, no action needed to keep your existing access.

### Body (HTML-safe)

```html
<p>Hi {first_name},</p>

<p>Quick note about your Tournament Pass.</p>

<p>You bought it on {tournament_pass_purchase_date} and it was set to run through {tournament_pass_valid_until}. As of today, we've transitioned the catalog from Tournament Pass to <strong>Season Pass</strong> — same model, same daily briefings, but it doesn't expire at the end of the World Cup.</p>

<p><strong>What this means for you:</strong></p>
<ul>
  <li>Your existing Tournament Pass access stays live through {tournament_pass_valid_until}. Nothing changes there. You can keep using the product exactly as you have been.</li>
  <li>The unused portion of what you paid — <strong>{credit_amount_usd}</strong> — is reserved as a credit. If you start a Season Pass, that credit comes off the first month (or the first year, your choice).</li>
</ul>

<p>The math, plainly: you paid $39.99 for 60 days. You used {days_used} days. The remaining {days_remaining} days at the same daily rate = <strong>{credit_amount_usd}</strong>. That credit is yours whether you start Season Pass today, next week, or in early September.</p>

<p>August is when this becomes useful. Premier League, La Liga, Serie A, Bundesliga, and Ligue 1 all kick off in the first half of August. Champions League group stage opens in September. The model that's been running for the World Cup carries straight into those leagues.</p>

<p>
  <a href="{stripe_checkout_url}" style="display:inline-block;padding:12px 24px;background:#0f172a;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
    Apply credit to Season Pass
  </a>
</p>

<p>Season Pass is $17.99/month or $149/year. Your credit applies either way. If you'd rather just ride out your remaining Tournament Pass days and decide later, that's fine — the credit holds until {credit_expires_at}.</p>

<p>Questions about the credit math, or want a refund of the unused portion instead? Reply to this email and we'll handle it.</p>

<p>Thanks for buying in the final week. That kind of last-minute trust is the part we don't take for granted.</p>

<p>— The KickOracle team</p>

<hr />
<p style="font-size:12px;color:#64748b;">
  You're receiving this because you purchased a Tournament Pass between July 10 and July 25, 2026.
  <a href="{unsubscribe_url}">Unsubscribe</a> · <a href="{preferences_url}">Email preferences</a><br />
  KickOracle · operated by ScoutEdge · {company_address}
</p>
```

### CTA button copy

- Primary: **Apply credit to Season Pass**
- Secondary text link: **Request a refund of the unused portion instead**

---

## English email — Variant B (subject)

**Subject B1:** About your Tournament Pass — and what August looks like

**Subject B2:** You're owed a credit. Here it is.

(Same body as Variant A.)

---

## 中文邮件 — Variant A（主题）

**主题 A1：** 你的 Tournament Pass 剩余额度已为你保留

**主题 A2：** Tournament Pass 余额 {credit_amount_usd} 自动转入 Season Pass

**预览文字：** 今天 Tournament Pass 正式下线。你的余额会自动结转，原有访问不受影响。

### 正文（HTML-safe）

```html
<p>你好 {first_name}，</p>

<p>关于你的 Tournament Pass，有件事想跟你说一下。</p>

<p>你在 {tournament_pass_purchase_date} 购买，原本可以用到 {tournament_pass_valid_until}。从今天起，我们把产品线从 Tournament Pass 切换到了 <strong>Season Pass</strong> —— 同一个模型，同一份每日简报，但不再随世界杯结束而到期。</p>

<p><strong>对你来说意味着什么：</strong></p>
<ul>
  <li>你现有的 Tournament Pass 访问权限会一直保留到 {tournament_pass_valid_until}，完全不受影响。你可以继续按原来的方式使用。</li>
  <li>你已付费用中未使用的部分 —— <strong>{credit_amount_usd}</strong> —— 已经为你保留为额度。如果你开通 Season Pass，这笔额度会直接抵扣首月（或首年，看你选哪种）。</li>
</ul>

<p>账算清楚：你付了 $39.99 拿到 60 天。已经使用 {days_used} 天，剩余 {days_remaining} 天按同样的日均价折算 = <strong>{credit_amount_usd}</strong>。这笔额度无论今天用、下周用，还是 9 月初再用，都属于你。</p>

<p>真正能用上 Season Pass 的时间是 8 月：英超、西甲、意甲、德甲、法甲都集中在 8 月上半月开赛，欧冠小组赛 9 月开打。世界杯期间一直在跑的那个模型，会直接接到这些联赛上。</p>

<p>
  <a href="{stripe_checkout_url}" style="display:inline-block;padding:12px 24px;background:#0f172a;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
    用余额开通 Season Pass
  </a>
</p>

<p>Season Pass 月付 $17.99、年付 $149，余额两种都可以抵扣。如果你想先把 Tournament Pass 剩下的天数用完再决定，也完全没问题 —— 额度保留到 {credit_expires_at}。</p>

<p>对额度计算有疑问，或者更希望直接把未使用部分退款？回这封邮件，我们来处理。</p>

<p>感谢你在赛事最后阶段选择我们。这种最后一周才下单的信任，我们记在心里。</p>

<p>—— KickOracle 团队</p>

<hr />
<p style="font-size:12px;color:#64748b;">
  你收到这封邮件，是因为你在 2026 年 7 月 10 日至 7 月 25 日期间购买了 Tournament Pass。
  <a href="{unsubscribe_url}">退订</a> · <a href="{preferences_url}">邮件偏好</a><br />
  KickOracle · 由 ScoutEdge 运营 · {company_address}
</p>
```

### CTA 按钮文案

- 主按钮：**用余额开通 Season Pass**
- 副链接：**改为退还未使用部分**

---

## 中文邮件 — Variant B（主题）

**主题 B1：** 关于你的 Tournament Pass —— 以及 8 月之后的安排

**主题 B2：** 你的余额已保留，可直接抵扣 Season Pass

（正文与 Variant A 相同。）

---

## In-app banner copy

Renders at the top of the dashboard for Cohort C users only, from 2026-07-26 until either (a) they redeem the credit, (b) their Tournament Pass expires, or (c) they dismiss it. Dismissible per-user.

### English — 2 variants (≤80 chars each)

| # | Headline (≤80 chars) | Sub / CTA |
|---|---|---|
| EN-1 | **Your Tournament Pass credit ({credit_amount_usd}) is ready for Season Pass.** | CTA: `Apply credit →` |
| EN-2 | **{credit_amount_usd} from your Tournament Pass — carries over to Season Pass.** | CTA: `See how it works →` |

Character counts (excluding merge variable substitutions, using `$12.34` as the credit placeholder):
- EN-1: 70 chars
- EN-2: 73 chars

### 中文 — 2 variants（每条 ≤80 字符）

| # | 标题（≤80 字符） | 副文 / CTA |
|---|---|---|
| ZH-1 | **你的 Tournament Pass 余额 {credit_amount_usd} 已可用于 Season Pass。** | CTA：`使用余额 →` |
| ZH-2 | **Tournament Pass 剩余 {credit_amount_usd} 自动保留，可抵 Season Pass。** | CTA：`了解详情 →` |

字符数（不含合并变量替换，用 `$12.34` 为占位符）：
- ZH-1: 49 字符
- ZH-2: 50 字符

### Banner behavior

- Position: top of dashboard, below the main nav, above any other notification banners.
- Style: subdued (not error-red, not promo-orange) — use the existing `bg-slate-900/5` info-banner treatment that the dashboard already uses for entitlement notices.
- Dismissal: user-dismissible; store dismissal in `user_metadata.banners_dismissed.pricing_v2_cohort_c` so it doesn't reappear.
- Auto-hide condition: any of (a) `migration_offers.redeemed_at IS NOT NULL` for this user, (b) `user_entitlements.season_pass.valid_until > NOW()`, (c) Tournament Pass `valid_until < NOW()`.

---

## Variables (merge fields)

| Variable | Example | Source |
|---|---|---|
| `{first_name}` | `Alex` / `小李` | `auth.users.user_metadata.first_name`, fallback to email local-part |
| `{tournament_pass_purchase_date}` | `July 21, 2026` / `2026 年 7 月 21 日` | `user_entitlements.granted_at` |
| `{tournament_pass_valid_until}` | `September 19, 2026` / `2026 年 9 月 19 日` | `user_entitlements.valid_until` |
| `{days_used}` | `5` | Computed: `floor((2026-07-26 - granted_at) / 1 day)` |
| `{days_remaining}` | `55` | Computed: `60 - days_used` |
| `{credit_amount_usd}` | `$36.65` / `¥263` | `migration_offers.credit_amount_cents` formatted to user's locale currency; cap $39.99, floor $5 |
| `{credit_expires_at}` | `September 30, 2026` / `2026 年 9 月 30 日` | `migration_offers.expires_at` (set to `valid_until + 14 days` by migration script) |
| `{stripe_checkout_url}` | `https://checkout.stripe.com/c/pay/cs_live_…?prefilled_promo_code=WC2026-CREDIT-…` | Generated per-user by lifecycle platform; credit applied as a Stripe Customer Balance adjustment, not a promo code |
| `{unsubscribe_url}` | `https://kickoracle.com/email/unsubscribe?t=…` | Lifecycle platform standard |
| `{preferences_url}` | `https://kickoracle.com/account/email-preferences` | Static |
| `{company_address}` | `ScoutEdge Pte. Ltd., Singapore` | Static |

---

## Notes for ops

- **Credit provisioning:** This requires `scripts/migrate-pricing-v2.mjs` to be extended to issue Stripe Customer Balance credits (or equivalently, single-use coupons with the exact pro-rated cent value). Confirm the migration script supports `offer_type = 'tournament_to_season_prorated_credit'` before T-0.
- **Refund route:** Some users will reply asking for a cash refund rather than credit. Support template: refund the pro-rated remainder to original payment method, then revoke `migration_offers.credit_amount_cents` for that user. This is uncommon but should be handled cleanly.
- **Quiet hours:** Email sends at T+1h (2026-07-26 01:00 UTC) per runbook. This is mid-afternoon in Asia, very early morning in the Americas. Acceptable because it's a transactional / post-purchase comms, not a marketing blast.
- **Suppression:** Same as Cohort B — do not send to anyone already on Season Pass / Scout Pass. Also exclude any Cohort D members (manual grants) — those need manual outreach instead.
- **A/B split:** 50/50 on subject lines, body identical.
- **Banner A/B:** Run EN-1 vs EN-2 (and ZH-1 vs ZH-2) as 50/50 split via the analytics pipeline. Decision metric: redemption rate within 14 days. Hold the split for a minimum of 7 days before declaring a winner.
