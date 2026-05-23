---
cohort: B — Finals-buyer cohort (决赛圈买家)
cohort_definition: |
  Users who purchased Tournament Pass between 2026-05-26 and 2026-07-25.
  Their 60-day entitlement lapses around the cutover (late July / early August).
trigger_date: 2026-07-18 (T-8 days from cutover, ~7 days before WC final)
audience_size_estimate: TBD — see scripts/pricing-v2-readiness.mjs output (§ 5. Cohort sizing)
delivery_channel: email
offer: Season Pass 60% off first month (one-time promotion code, redeemable through 2026-08-25)
tracking:
  utm_source: lifecycle
  utm_medium: email
  utm_campaign: cohort-b-finals-buyer
  utm_content: season-pass-60off-first-month
pixel: Standard lifecycle open + click pixel; add Stripe `client_reference_id={user_id}` on checkout URL for attribution
---

# Cohort B — Finals-buyer migration email

## Cohort framing

These users bought Tournament Pass during the back half of the World Cup. They know the product, they've consumed daily briefings, and they have an opinion about the model's calls. The pitch is **continuation, not conversion** — domestic leagues kick off in August and they shouldn't have to think about it.

Send 7 days before the WC final so the offer lands before they mentally check out of football for the off-season.

---

## English email — Variant A (subject)

**Subject A1:** Your Tournament Pass is about to wind down — here's what comes next

**Subject A2:** August kicks off in 3 weeks. Don't lose your edge.

**Preheader:** 60% off your first month of Season Pass. Locked in only for Tournament Pass holders.

### Body (HTML-safe)

```html
<p>Hi {first_name},</p>

<p>Your <strong>Tournament Pass</strong> wraps up on {tournament_pass_valid_until}. Before that happens, we wanted to put something in front of you that we're only sending to people who rode the tournament with us.</p>

<p>The World Cup final is on July 25. Three weeks later, the Premier League, La Liga, Serie A, Bundesliga, and Ligue 1 all kick off inside an eight-day window. The model that called your knockout-round matchups doesn't go on vacation — it shifts to the leagues you watch every weekend.</p>

<p><strong>The continuation offer:</strong> 60% off your first month of Season Pass — <strong>$7.20 instead of $17.99</strong>. After month one, regular pricing applies and you can cancel anytime from your account.</p>

<p>What Season Pass covers:</p>
<ul>
  <li>Every match across the covered domestic leagues, year-round</li>
  <li>Daily briefing email — the same one you've been reading</li>
  <li>ROI tracker on every signal we publish</li>
  <li>Telegram &amp; email match alerts</li>
  <li>Bracket simulator for cup competitions (FA Cup, Champions League knockouts, etc.)</li>
</ul>

<p>You don't have to decide today. Your code <code>{promo_code}</code> is good through August 25.</p>

<p>
  <a href="{stripe_checkout_url}" style="display:inline-block;padding:12px 24px;background:#0f172a;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
    Claim 60% off Season Pass
  </a>
</p>

<p>Or take the annual route — $149 for the year locks in roughly 31% savings vs. paying monthly, and the migration discount stacks on the first month either way.</p>

<p>Thanks for being with us during the tournament. The model learned a lot from these 64 matches and we think you'll want to see what it does with the league season.</p>

<p>— The KickOracle team</p>

<hr />
<p style="font-size:12px;color:#64748b;">
  You're receiving this because you purchased a Tournament Pass between May 26 and July 25, 2026.
  <a href="{unsubscribe_url}">Unsubscribe</a> · <a href="{preferences_url}">Email preferences</a><br />
  KickOracle · operated by ScoutEdge · {company_address}
</p>
```

### CTA button copy

- Primary: **Claim 60% off Season Pass**
- Secondary text link (below CTA): **See annual option ($149/yr)**

---

## English email — Variant B (subject)

**Subject B1:** {first_name}, the model doesn't stop when the World Cup does

**Subject B2:** A continuation offer for Tournament Pass holders only

(Same body as Variant A. We're A/B testing subject lines, not body copy — keeps the analytics interpretable.)

---

## 中文邮件 — Variant A（主题）

**主题 A1：** 你的 Tournament Pass 即将到期 —— 接下来怎么走

**主题 A2：** 8 月联赛开赛在即，不要让你的 edge 停在小组赛

**预览文字：** Tournament Pass 持有者专属：首月 Season Pass 6 折。

### 正文（HTML-safe）

```html
<p>你好 {first_name}，</p>

<p>你的 <strong>Tournament Pass</strong> 将于 {tournament_pass_valid_until} 到期。在那之前，我们想给你看一个只发给陪我们一起走完这届世界杯的用户的方案。</p>

<p>世界杯决赛 7 月 25 日开打。三周之后，英超、西甲、意甲、德甲、法甲将在 8 天之内集中开赛。在你看淘汰赛时跑模型的那个引擎不会休假 —— 它会直接切到你每个周末都看的联赛。</p>

<p><strong>续接方案：</strong>Season Pass 首月 6 折 —— <strong>$7.20，原价 $17.99</strong>。次月起按正常价计费，随时可在账户内取消。</p>

<p>Season Pass 包含：</p>
<ul>
  <li>覆盖联赛的全部比赛，全年不间断</li>
  <li>每日简报邮件 —— 就是你这几周一直在读的那份</li>
  <li>每条信号都附带 ROI 追踪</li>
  <li>Telegram 与邮件比赛提醒</li>
  <li>杯赛淘汰赛模拟器（足总杯、欧冠淘汰赛等）</li>
</ul>

<p>不用今天就决定。你的专属码 <code>{promo_code}</code> 8 月 25 日前有效。</p>

<p>
  <a href="{stripe_checkout_url}" style="display:inline-block;padding:12px 24px;background:#0f172a;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
    领取 Season Pass 首月 6 折
  </a>
</p>

<p>也可以直接走年付 —— $149/年 相比月付节省约 31%，迁移折扣会叠加到年付的首月。</p>

<p>感谢你和我们一起走完了这届赛事。模型在这 64 场比赛里学到了很多，我们觉得你会想看看它在联赛季的表现。</p>

<p>—— KickOracle 团队</p>

<hr />
<p style="font-size:12px;color:#64748b;">
  你收到这封邮件，是因为你在 2026 年 5 月 26 日至 7 月 25 日期间购买了 Tournament Pass。
  <a href="{unsubscribe_url}">退订</a> · <a href="{preferences_url}">邮件偏好</a><br />
  KickOracle · 由 ScoutEdge 运营 · {company_address}
</p>
```

### CTA 按钮文案

- 主按钮：**领取 Season Pass 首月 6 折**
- 副链接（按钮下方）：**查看年付方案（$149/年）**

---

## 中文邮件 — Variant B（主题）

**主题 B1：** {first_name}，世界杯结束了，模型不会跟着放假

**主题 B2：** Tournament Pass 持有者专属续接方案

（正文与 Variant A 相同。A/B 测试只跑主题行，正文保持一致以便归因清晰。）

---

## Variables (merge fields)

| Variable | Example | Source |
|---|---|---|
| `{first_name}` | `Alex` / `小李` | `auth.users.user_metadata.first_name`, fallback to email local-part |
| `{tournament_pass_valid_until}` | `July 28, 2026` / `2026 年 7 月 28 日` | `user_entitlements.valid_until` formatted to user's locale |
| `{promo_code}` | `WC2026-CONTINUE-9F3B` | `migration_offers.promo_code` where `offer_type = 'tournament_to_season_60pct_firstmonth'` |
| `{stripe_checkout_url}` | `https://checkout.stripe.com/c/pay/cs_live_…?prefilled_promo_code=WC2026-CONTINUE-9F3B` | Generated per-user by lifecycle platform; promo code prefilled |
| `{unsubscribe_url}` | `https://kickoracle.com/email/unsubscribe?t=…` | Lifecycle platform standard |
| `{preferences_url}` | `https://kickoracle.com/account/email-preferences` | Static |
| `{company_address}` | `ScoutEdge Pte. Ltd., Singapore` | Static — pulled from lifecycle template footer config |

---

## Notes for ops

- **Quiet hours:** Send at 9am in the recipient's local timezone if available; otherwise default to 9am SGT.
- **Suppression:** Do not send to anyone already on a Season Pass or Scout Pass entitlement (cross-check `user_entitlements` for `season_pass` or `scout_pass` rows with `valid_until > NOW()`).
- **Promo code provisioning:** Codes must exist in Stripe and be written to `migration_offers` with `offer_type = 'tournament_to_season_60pct_firstmonth'` **before** the send. Coordinate with the migration script run — extend `scripts/migrate-pricing-v2.mjs` to also generate this offer type if not already covered.
- **A/B split:** 50/50 on subject lines, single delivery cohort per variant. Decision metric: paid conversion within 14 days of send. Secondary metrics: open rate, click rate on primary CTA.
