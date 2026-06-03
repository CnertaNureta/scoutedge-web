# 上线后第一周 Runbook
## (Launch + Day 1 of Tournament)

> **目的**：把"开赛日的混乱"变成"开赛日的可执行 checklist"。
> **背景**：你是个人 / 小团队 founder。没有 24h 客服。这份文档就是你的运营手册。
> **使用方式**：打印出来贴墙上，或开一个 Notion / Linear 同步勾选。

---

## 一、Launch Day (T-day, 距离开赛 X 天)

### 1.1 launch day 前一天的"封冻清单"

> 24 小时前所有以下事项**必须完成**，否则推迟一天上线

- [ ] 所有 critical bugs 关闭（P0、P1）
- [ ] 5 个真实 prediction 已上线（不是 placeholder data）
- [ ] Methodology 页可访问
- [ ] Pricing 页 + Stripe 测试至少 3 笔 $39.99 走通
- [ ] 邮件域名 SPF/DKIM/DMARC 配置，mail-tester 10/10
- [ ] 错误监控接好（Sentry / Honeybadger / 任意）
- [ ] 备份机制工作（数据库 + S3 dump）
- [ ] 域名 SSL 证书 ≥ 30 天有效期
- [ ] 客服邮箱 hello@ / support@ 转发到你的个人邮箱
- [ ] 准备好"网站挂了"的 fallback 页面（静态 HTML，挂 Vercel/Netlify free tier 上）

### 1.2 Launch Day Hour-by-Hour（PST 基准，按你时区调整）

```
00:01 PT  Product Hunt 自动上线 → 检查页面 OK
00:05 PT  发主 launch tweet（带 share card 图片）
00:10 PT  发 LinkedIn 公告
00:15 PT  在 5 个朋友的私聊群里发 "we're live"
00:30 PT  发 IH 公告 + r/SideProject
01:00 PT  检查 PH 评论 → 回复全部
02:00 PT  发第一条 "thank you for the support" tweet quote 自己
03:00 PT  ⏸ 休息 1 小时（防止过度兴奋导致后劲不足）
04:00 PT  回到 PH 检查评论
06:00 PT  发 r/soccer "feedback" 帖（用之前准备的求 feedback 文案）
08:00 PT  发 PH "we're at rank #X" 更新 tweet
12:00 PT  ⚠ Critical check：服务器负载、付款流、邮件队列
15:00 PT  在 Twitter 上回复**所有 @KickOracle**（不要漏一条）
18:00 PT  PH 进度 update tweet + 致谢
21:00 PT  写 launch day recap 草稿（明天发）
23:00 PT  关电脑。明天有事做。
```

### 1.3 Launch Day 必须监控的 10 个指标

| 指标 | 来源 | 健康范围 | 警戒线 |
|------|------|---------|--------|
| PH 排名 | producthunt.com | Top 10 by 6h | 跌出 Top 20 |
| 网站访客 (real-time) | GA / Plausible | > 500/h peak | < 100/h |
| 注册转化 | DB / Mixpanel | > 8% | < 3% |
| Pass 购买 | Stripe | > 5 笔 / 4h | 0 笔 / 8h |
| 错误率 | Sentry | < 0.5% | > 2% |
| 邮件 bounce rate | Resend | < 2% | > 5% |
| 服务器 CPU | Vercel / Railway | < 60% | > 85% |
| Twitter mentions | TweetDeck / Notify | 每小时 ≥ 3 | 0 / 2h（注意是不是被 shadow ban） |
| Reddit upvotes (r/SideProject) | 手动 | > 30 / 2h | < 5 / 2h |
| Support inbox | 邮箱 | < 10 unanswered | > 30 unanswered |

> 设置 Slack / Discord webhook 把这些指标推送到一个频道。每 30 分钟看一眼。

---

## 二、Tournament Day 1（开赛日）

### 2.1 开赛前 24 小时

- [ ] 所有 free tier 用户收到 "Tournament starts tomorrow" 邮件（Variant B 模板）
- [ ] 所有 Pass 用户收到 "Your daily briefing starts tomorrow" 邮件
- [ ] 第一场比赛预测**已锁定**（开赛前 24h 锁，不再更新）
- [ ] @KickOracle 推上发 "Match 1 of 72. Locked in 24h before kickoff." + 分享卡
- [ ] Methodology 页加一个"Live accuracy: TBD"占位 widget

### 2.2 开赛日 hour-by-hour

```
T-12h    最后一次模型 retrain（含赛前 12h 的 morale 信号更新）
T-8h     发送当天的 daily email (Variant A)
T-4h     Push notification: "Mexico vs S.Africa in 4h. Your pick locked: 62%"
T-2h     @KickOracle 推：分享卡 + 1 句 hot take
T-30min  Push: "Kickoff in 30. Last call to predict."
T+0      KICKOFF — ⚠️ 你只能看着，不能改预测
T+45m    (Half-time) 推 Twitter：实时 xG vs 我们的预测对比
T+90m    (FT) 30 分钟内发结果回顾推文 + push
T+90m+30 发 "match recap" 邮件给所有用户（Variant 待写）
```

### 2.3 ⚠️ 开赛日**最重要**的事

**第一场比赛的结果决定接下来 7 天的传播曲线。**

- 如果**赢**：拍胸脯发"called it"推文，但**不要嘚瑟**（开赛 72 场还很长）
- 如果**输**：第一时间发 post-mortem，分析模型为什么错了。**不要装作没发生**

### 2.4 模型预测错误时的标准回应

```markdown
# 第一种：预测错了，但 calibrated（说 60%，实际另一队赢）

发推 (within 30min of FT):

"Iran 2-1 USA.

We had USA at 51%, Iran at 33%, draw at 16%.

This is what 'calibrated probability' means: when we say 51%, the other
side happens 49% of the time. Tonight was a 49% night.

Tomorrow's predictions go live in 6 hours. Same methodology, same
transparency.

[link to USA-Iran detail page with breakdown]"

发邮件 (within 2h of FT):
- Subject: "We were wrong about USA tonight. Here's what we got wrong."
- 内容：3 paragraphs analyzing the error
- CTA: link to updated methodology
```

```markdown
# 第二种：预测严重错误（说 80%+，对方赢了）

发推 (within 1h):

"We said Argentina 84% to beat Saudi Arabia. They lost 2-1.

This is a calibration failure, not a math error. Models that say 84%
should be wrong about 16% of the time. We're going to investigate why
this one didn't fit and post a public post-mortem by tomorrow morning.

For now: the next 71 matches still run on the same model. Tomorrow's
predictions are already locked. Take a look at how confident we are."

发 public post-mortem 内（< 24h）:
- /post-mortem/[match-id] 页面
- 模型权重展示
- 哪个 signal 错了
- 我们要改什么 / 不改什么
- 邮件 + 推特宣传
```

---

## 三、客户支持 SOP

### 3.1 三类 ticket 优先级

| Tier | 类型 | 响应时间 | 处理人 |
|------|------|---------|--------|
| P0 | 付款 / 退款 / 账号无法访问 | < 2h | Founder |
| P1 | 数据错误 / 模型 bug / 内容错误 | < 6h | Founder |
| P2 | 一般咨询 / 功能建议 / 抱怨 | < 24h | 模板回复 + Founder 周末批处理 |

### 3.2 高频问题的 canned response

#### Q: "How do I cancel my Tournament Pass?"
```
Hi {name},

You can manage your Pass at kickoracle.com/account.

If you bought it within the last 7 days, you're eligible for a full
no-questions refund. Just reply to this email with "refund please" and
I'll process it within 24 hours.

Note: the Tournament Pass is a one-time payment for the 2026 World Cup —
there's no recurring subscription, so nothing to cancel.

— {your name}
```

#### Q: "Your model said Mexico 62% but they lost! You guys are scammers!"
```
Hi {name},

I hear you. Let me explain what 62% means:

When we say "62% to win", we're saying that in a hypothetical universe
where this match was played 100 times, Mexico would win about 62 of
those. They'd lose or draw the other 38.

Tonight was one of those 38.

If our model was right 100% of the time, it wouldn't be a model — it'd
be magic. What we do guarantee: we publish our live accuracy daily, and
if we drop below 60% accuracy over the tournament, we'll publicly
explain why.

If you'd like a refund anyway, no judgment — just say the word.

— {your name}
```

#### Q: "Can you add Premier League / La Liga / J-League?"
```
Hi {name},

Yes, Premier League predictions launch August 2026 (right after the
World Cup). La Liga is on the roadmap for January 2027.

Tournament Pass holders get 50% off the Annual Pass when it launches —
I'll email you before public release.

— {your name}
```

#### Q: "How is your model different from FiveThirtyEight?"
```
Hi {name},

Great question. Two main differences:

1. We focus only on World Cup (and after this, Premier League). We can
   tune our model for tournament-specific factors like altitude (Azteca!),
   diaspora effects, and squad fatigue from club season.

2. We expose the 5 signals — most prediction sites give you one number.
   We show you ELO, xG, chemistry, morale, and home familiarity for every
   pick, so you can argue with each one.

Full methodology: kickoracle.com/methodology

— {your name}
```

### 3.3 退款政策（写下来，不要凭感觉决定）

```
Eligible for full refund:
- Purchased within 7 days
- No questions asked
- Process within 24h via Stripe

Eligible for 50% refund:
- Purchased 7-21 days ago
- Used < 5 match predictions
- Process within 48h

NOT eligible:
- Purchased > 21 days ago
- Used > 20 match predictions
- Tournament has started AND been used in tournament
- Chargeback initiated (we'll dispute these — see below)
```

### 3.4 Stripe Chargeback 应对

如果用户绕过你直接信用卡 chargeback：

1. 立刻在 Stripe Dashboard 看 evidence deadline（通常 7-10 天）
2. 收集证据：
   - 用户的 login records
   - 用户访问的 prediction 页面 logs（证明使用过产品）
   - 邮件往来截图
   - Methodology 页面 URL（证明退款政策透明）
3. 在 Stripe portal 提交 evidence
4. **不要骂用户**。即使你是对的，争吵会让 Stripe 把你的账号风险评分上调

---

## 四、Crisis 预案（最坏的 5 个场景）

### Crisis 1：网站挂了
```
触发：5min 内不可访问

立刻做：
1. 把 Twitter / X bio 改成 "Currently experiencing issues, fix in
   progress. We're not abandoning you."
2. 发推：状态更新
3. 检查 Vercel / Railway / DigitalOcean dashboard
4. 如果服务商问题：等 + 发状态推
5. 如果你的 code 问题：rollback 到上一个 deploy

恢复后：
- 发 "we're back" 推
- 给当时活跃用户发邮件 + 道歉 + 延长一天 Pass 有效期
```

### Crisis 2：模型对一场高关注度比赛严重预测错
```
（例如：决赛我们说 80% France 赢，结果 Argentina 赢）

立刻做：
1. 不要 24h 内发任何辩解推
2. 写一份诚实的 post-mortem（4 小时内）
3. 发布到 /post-mortem/[match-id]
4. 用社交媒体宣传，标题强调"我们错了"

回应原则：
- 第一句话承认错了
- 第二段解释 calibration（"80% 不是保证"）
- 第三段说明你要改什么
- 不要 blame 数据 / API / "黑天鹅"
```

### Crisis 3：被 Twitter 大 V 公开 dunk on
```
（例如：@OptaJoe 嘲讽我们的方法论）

不要做：
- 回喷
- 删推
- 装看不见

要做：
1. 阅读对方说的话 3 遍
2. 如果对方有 valid point：公开承认 + 修复
3. 如果是 bad faith：礼貌但坚定回应一次，然后不再回应
4. 把这次互动**变成内容**：写一篇 "what we learned from being dunked on"
```

### Crisis 4：发现数据源 bug，过去 X 天的预测都错了
```
立刻做：
1. 修复 bug，重跑历史预测
2. 给所有受影响的预测页加 "Updated [date] due to data correction" 提示
3. 给所有受影响的 Pass 用户发邮件 + 提供 $10 refund 选项
4. 在 methodology 页底部加 "Corrections & Updates" 永久版块

不要做：
- 静默修复（一旦被发现 → 信任彻底崩塌）
- 否认 / 找借口
```

### Crisis 5：Stripe 账号被 freeze
```
触发：账号被 review / withholding payouts

立刻做：
1. Stripe support 邮件，要求明确原因
2. 准备所有 KYC 文件
3. 短期：暂停付费购买入口，加上"payment processor temporarily unavailable"
4. 中期：注册备用 payment processor（Paddle / Lemonsqueezy）

预防：
- 上线前注册副账号
- 不要一天产生异常 spike 流水（PH 上线日的销量集中爆发 → 自动 trigger Stripe review）
- 提前给 Stripe 报备 launch 计划
```

---

## 五、Comms 模板（不同情况下的官方语气）

### 5.1 模型预测大错时的语气

❌ 不要这样写：
> "Today our model made an unexpected prediction that didn't pan out..."

✅ 这样写：
> "We got Argentina-Saudi Arabia wrong. Badly. Here's what happened and what we're changing."

> **原则**：用"我们"（we），不是"模型"（the model）。承担责任不甩锅。

### 5.2 给媒体记者 reach out 时的 talking points

如果记者联系采访：

```
预设 3 个 talking points（练熟):

1. "我们不是 sportsbook，是数据公司。我们不接受赌注，不收 commission。"

2. "67% 准确率好但不神。33% 时间我们错。我们关心的是 calibration 而不是
   accuracy——说 60% 时事情应该发生 60% 次。"

3. "World Cup 是开始。我们已经在做 Premier League、Copa America 和
   Champions League 的模型。订阅制平台的足球预测目前没人做得严肃。"

避免说:
- "AI" 这个词（除非记者自己说，不要主动用，太陈词）
- "革命性" / "颠覆"
- 对竞争对手的负面评价
```

---

## 六、第一周复盘（D+7 必做）

> 第 7 天**必须**写一份内部复盘，决定下一周怎么调整

### 复盘模板

```markdown
# Week 1 Launch Recap

## Numbers
- Total unique visitors:
- Signups (free):
- Pass purchases:
- Revenue:
- Daily email open rate:
- Daily email CTR:
- Twitter followers gained:
- PH ranking:
- Reddit upvotes summed:

## Model Performance
- Predictions made: __ / 14 (first 2 days × 7 matches/day avg)
- Match outcome accuracy: __%
- Calibration: __ (Brier score)
- Live vs backtest delta: __

## What worked
- (3 items)

## What didn't
- (3 items)

## What I'm changing in Week 2
- (Max 3 items — don't try to change everything)

## Personal note
- Energy level: 1-10
- Sleep quality: 1-10
- Need help with:
```

### 7 天必须再发的 3 件公开内容

| Day | 内容 |
|-----|------|
| D+1 | Launch recap thread on Twitter（数据透明） |
| D+3 | 第一场比赛预测的 honest post-mortem（错对都发） |
| D+7 | "Week 1 in numbers" 公开 blog post（SEO 内容 + 信任建设） |

---

## 七、紧急联系人 / 资源清单

> 提前准备好以下账号 / 联系方式

- [ ] Hosting (Vercel / Railway) 支持 chat URL
- [ ] DNS provider 紧急联系
- [ ] Stripe 紧急 phone（pro 用户 only）
- [ ] Email provider (Resend) 状态页订阅
- [ ] CDN (Cloudflare) status page
- [ ] 一个开发者朋友的 phone number（可半夜叫起来 debug）
- [ ] 一个律师 / accountant 的邮箱（防止退款 / chargeback 升级）

---

## 八、自我管理（最被忽视但最重要的部分）

### 8.1 Launch 周的能量管理

| 时段 | 做什么 |
|------|--------|
| 6-7 AM | 起床 + 检查关键指标（不要回邮件，先看 dashboard） |
| 7-9 AM | 高强度回邮件 / Twitter / PH 评论（你的 energy 最好） |
| 9-12 AM | 一个深度任务（bug 修复 / 内容写作 / 数据分析） |
| 12-2 PM | 午餐 + 离开屏幕**至少 30 分钟** |
| 2-6 PM | 客服 + 社区互动 + 小任务 |
| 6-8 PM | 晚餐 + 强制下线 |
| 8-10 PM | 第二天准备（写明天的推文 / 邮件 / 内容）|
| 10 PM | 关电脑。** Critical: 不要看 dashboard 后才睡觉。**|

### 8.2 反 burnout 守则

- ❌ 不要在 launch 周凌晨 2 点回 Twitter 评论（错过了 ≠ 死了）
- ❌ 不要 launch 周喝 4 杯以上咖啡
- ❌ 不要在情绪激动时发推
- ✅ 每天至少出门散步 30 分钟
- ✅ 周末（哪怕只有半天）真的休息
- ✅ 给自己定一个"小成就"奖励（例：100 个 free 注册 = 买一双新鞋）

### 8.3 最坏的事情发生时的提醒

如果第一周 launch 完全失败（< 10 个 Pass 购买）：

> **这不是你的产品的全部价值，这是你第一次 launch 的结果。**
>
> Stripe 数据 / launch 周表现 ≠ 长期成功。
> 90% 的"失败 launch"在 6 个月内通过迭代变成了不错的业务。
> 关键是**第二周你还在工作**，而不是放弃。

---

## 九、一句话总结

**Launch 不是产品的"上线"，是产品的"开始接受现实检验"。**

第一周的目标不是赚钱，是：
1. **验证假设**：用户真的看 5 因子吗？真的会分享吗？真的会回来吗？
2. **建立信任**：模型错了我们承认，模型对了我们不嘚瑟
3. **保护精力**：让自己**第八天还在工作**

第一周完美的指标不是 "$10K 流水"，是"D+7 你还想继续做这个"。
