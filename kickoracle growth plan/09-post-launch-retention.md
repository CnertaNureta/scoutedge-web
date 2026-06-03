# 开赛后留存策略 — 4 周 + 赛后转化

> **核心难题**：单一赛事产品 = 流量峰值后悬崖式下跌。世界杯 7 月 19 日结束 = 你的产品理论上"过期"。
> **目标**：把 4 周的世界杯流量，转化为下一个 12 个月的可持续业务（Premier League / 美洲杯）。
> **底层原则**：留存战争不是"让用户回来"，是"让用户每天有理由回来"。

---

## 一、留存挑战的真实样子

### 1.1 单一赛事产品的典型留存曲线（残酷的事实）

```
访问量
  │
  ├─ World Cup 期间
  │  ╱╲   ╱╲       ╱─╲
  │  ╱  ╲ ╱  ╲    ╱   ╲
  │ ╱    ╲    ╲  ╱     ╲
  │╱           ╲╱       ╲___        ← 决赛后 7 天断崖
  │                          ╲___
  │                              ────────
  └──────────────────────────────────────→  时间
  D-7 开赛 D+10  D+20 决赛 D+30  D+60
```

**典型基准**：
- 决赛后 D+1：流量降 70%
- 决赛后 D+7：流量降 90%
- 决赛后 D+30：流量降 96%+

如果你不做任何事，3 个月后你的网站只剩 200-500 DAU。

### 1.2 反转策略的两条路径

**路径 A**：把 KickOracle 转化为**多赛事预测平台**（高难度，但天花板高）
**路径 B**：把 KickOracle 转化为**世界杯 4 年订阅 + 单次赛事买断**（低难度，但天花板有限）

→ 推荐 **A + B 混合**：先用 B 完成现金流，再用 A 完成估值

---

## 二、4 周内的日常留存动作

### 2.1 每日邮件 + 推送（Daily Engagement Loop）

> 这是**最高 ROI** 的留存武器。世界杯期间用户对足球高度饥渴，每日内容收益期最长。

#### 每日邮件结构（早 8 AM 当地时间发送）

```markdown
Subject: Today's matches — Mexico vs Germany 🔥 62-21-17

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

YOUR ACCURACY THIS TOURNAMENT
[Bar chart] You: 13/19 (68.4%)
            Model: 14/19 (73.6%)
            Average user: 9/19 (47.3%)

YOU'RE BEATING:                       64% of users
YOUR LEADERBOARD RANK:                #247 of 12,481

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TODAY'S 3 MATCHES                        🇲🇽 vs 🇩🇪
                                         13:00 UTC
                                         62% Mexico
                                         
                                         🇧🇷 vs 🇨🇭
                                         16:00 UTC  
                                         71% Brazil
                                         
                                         🇪🇸 vs 🇲🇦
                                         19:00 UTC
                                         54% Spain

[Get my predictions for today →]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

WHAT THE MODEL CHANGED SINCE YESTERDAY

  Mexico WIN probability: 58% → 62% (+4)
  Why: Lozano upgraded to "starting" after fitness test

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

YESTERDAY WE WERE...
  ✅ Right on Brazil-Croatia (we said 67%, Brazil 1-0)
  ❌ Wrong on USA-Iran (we said 51%, Iran won 2-1)
  
  Full post-mortem: [link]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[Unsubscribe] [Manage preferences]
```

#### 关键设计点
- **你**的部分排在最前面（personalized accuracy）— 这是**最大的回访驱动**
- 每天的内容必须**变化**（今天 3 场比赛 → 明天 2 场 → 周六 6 场）
- **承认错误**专列一段（建立独家信任）
- 移动端优先（70%+ 邮件在手机打开）

#### 数据预期
- 邮件打开率：35-50%（足球迷在赛季中是异常高的）
- 邮件 → 网站 CTR：12-20%
- 邮件用户的 D7 留存 ≈ 邮件非用户的 4-6 倍

---

### 2.2 Push Notifications（移动端 PWA）

#### 每日 2-3 条推送

| 时间 | 类型 | 文案示例 |
|------|------|---------|
| 比赛开赛前 2h | 预测提醒 | "Brazil-Switzerland in 2h. Your pick: Brazil. Model: 71%. [Lock in] [Switch]" |
| 比赛结束 30 分钟内 | 结果回顾 | "🇧🇷 1-0 🇨🇭. You: ✓ Model: ✓ Your accuracy now: 68.7%" |
| 晚上 8 PM | 第二天预告 | "Tomorrow: Group F decisive matches. Predict before midnight." |

> 不要：商业推送（"上新功能"、"今日优惠"）。**只推用户关心的赛事 + 用户自己的数据**。

---

### 2.3 Leaderboard 机制（社交留存）

#### 设计要点

```
排行榜 = 多层级，不要只有"全球第 N"
```

| 层级 | 计算方式 | 目的 |
|------|---------|------|
| **Global** | 所有用户累计准确率 | Top 1% 用户的虚荣心 |
| **Friends** | 用户邀请的朋友 | 社交锁定 |
| **Country** | 用户所在国家 | 中等用户的成就感 |
| **Tournament Pass holders** | 仅付费用户 | 付费用户排他感 |
| **Daily** | 当天预测准确率 | 每日回访动机 |

#### 关键功能

- **每天送奖**：日榜 #1 获得"This day in tournament"勋章 + 社交分享卡
- **预测锁定**：用户必须在比赛开赛前提交，否则不计入（防止赛中作弊）
- **失败也要 celebrate**：连续 5 次预测错误 → "Most Brave Picks" 徽章（戏谑）

---

### 2.4 Weekly Recap（周日发送）

```
Subject: Week 2 of the World Cup — your wrap

YOUR WEEK:
  Predictions made:    14
  Correct:             10
  Accuracy:            71.4% (model: 67.9%)
  Best call:           USA 2-1 Iran (you said 51%)
  
YOUR LEADERBOARD MOVEMENT:
  Week 1: #1,247
  Week 2: #247   (+1,000! 🎉)

THE TOURNAMENT SO FAR (model):
  Match outcomes: 22/32 (68.7%)
  Exact scores:   12/32 (37.5%)
  
NEXT WEEK'S BIG MATCHES:
  Quarter-finals — every match matters now
  [Get all 8 predictions →]
```

---

## 三、转化 Free → Pass 用户的关键时机

> 单一赛事产品里，**最佳转化窗口是开赛后第 3-5 天**。原因：
> - 用户已经感受到 free tier 的限制（每周 3 场不够）
> - 还有 25 天的赛事剩余，付费能"值回票价"
> - 用户对模型的准确度已经形成判断

### 3.1 触发条件升级

```
开赛前：成熟度 19+ → 弹付费墙
开赛后：成熟度 12+ → 弹付费墙（降低阈值，因为单位时间内体验更多）
```

### 3.2 新增触发点

| 触发 | 文案 |
|------|------|
| 用户错过一场没预测的比赛 | "Mexico vs Germany happened. You weren't able to predict (Pass only). [Catch up] [Get Pass]" |
| 用户的预测准确率超过模型 | "🏆 You're beating the model this week (71% vs 68%). The Pass would let you predict all matches." |
| 用户的预测准确率低于平均 | "Your accuracy this week is 42%. The 5-factor breakdown might help. [Get full access]" |
| 半决赛阶段 | "Only 4 matches left until the Final. Lock in $39.99 → access expires after Final." |

### 3.3 ⚠️ 决赛前 7 天 — 特殊定价机制

```
半决赛阶段（7 天前）→ Tournament Pass 降到 $19.99
决赛前 3 天 → 降到 $9.99（"Final Sprint Pass"）
决赛前 1 天 → 不再卖（保护已付费用户）
```

> 这不是降价销售，是**库存清理**。$0.55/match 的 unit economics 在剩余比赛少的时候必然要重新定价。

---

## 四、赛后 7 天的关键动作（决赛 → D+7）

### 4.1 赛后第 1 天：盖棺定论

#### 发布"Tournament Wrap" 公开页

```
World Cup 2026 — KickOracle's Final Report Card

OUR ACCURACY: 
  Match outcomes: 49/72 (68.1%)
  Exact scores:   29/72 (40.3%)
  Calibration:    0.187 (backtest: 0.184)
  
  vs Bookmaker:        +12.7%
  vs FiveThirtyEight:  +2.3% (estimated)

OUR BEST CALLS:
  1. Brazil's unexpected QF exit (we said 14%, actual)
  2. Morocco's semi run (we said 4.1%, actual)
  3. ...

OUR WORST MISSES:
  1. France-Argentina final (we said 41% France, lost)
  2. ...

WHAT WE LEARNED:
  - Our morale signal was overweight in knockouts. Will rebuild for next.
  - ...
```

**目的**：
1. 让媒体可以引用（建立长期权威）
2. 给付费用户一个"价值兑现"凭证
3. SEO 内容（"world cup 2026 prediction accuracy"）

#### 同日发送邮件 + 推文

> "Final report card is live. We were 68.1% accurate. Here's everything we
> got right and wrong → [link]"

---

### 4.2 赛后第 2-3 天：转向下一个赛事

#### 邮件 + Pass 用户独家发布

```
Subject: Your World Cup Pass got you 68% accuracy.
        Here's what's next.

Hey [Name],

The tournament wrapped. Your accuracy this World Cup: 71.2% (top 8%).

We're spinning up the next 12 months of football predictions:

  ⚽ Premier League 2026-27 (Aug-May)
  🏆 Copa America 2027 (Jun-Jul)
  🌍 Africa Cup of Nations 2027 (Dec)

As a Tournament Pass holder, you get:
  - 50% off the Annual Pass (normally $79.99 → $39.99)
  - First access before public launch
  - Founding member badge on the leaderboard

[Get the Annual Pass — $39.99]
[Skip, I'll wait]

Offer expires 7 days after the Final.
```

> **数据预期**：30-50% 的 Pass 用户会续订（这是行业基准，足球迷复购率高）

---

### 4.3 赛后第 4-7 天：免费用户激活

#### 给所有 free 用户发"年度产品"邀请

```
Subject: World Cup is over. Premier League starts in 4 weeks.

You followed 3 World Cup matches per week.

We're launching predictions for Premier League starting August 15:
  - All 380 PL matches per season
  - 5-factor breakdown like the World Cup
  - $79.99 for the full season (Aug 2026 → May 2027)

If you missed the World Cup Pass, this is your shot to catch up.

[Pre-order — locked in at $59.99 if you join before Aug 1]
```

---

## 五、Annual Pass：从单赛事走向多赛事的产品架构

### 5.1 新产品矩阵

| 产品 | 价格 | 内容 | 时长 |
|------|------|------|------|
| Match-by-match | $1.99/场 | 单场详细预测 | 当场 |
| **Tournament Pass** | $39.99 | 单一锦标赛全场次 | 赛事期间 |
| **Annual Pass** ⭐ | $79.99 | 全年所有锦标赛 + 联赛 | 12 月 |
| **Pro Pass** | $199.99 | Annual + API + 数据导出 | 12 月 |

### 5.2 升级路径

```
免费用户 → Tournament Pass → Annual Pass → Pro Pass
   ↓           ↓                 ↓
3 场/周    单赛事 (4-6 周)    全年                Pro/数据
```

### 5.3 价格心理学

- Tournament Pass $39.99 → Annual $79.99 仅多 1 倍但内容 ≈ 10 倍
- 第一年 Annual 给折扣（$39.99 / $49.99）锁老用户
- 第二年开始全价（增长曲线）

---

## 六、产品功能层面的留存武器

### 6.1 短期（本届世界杯能做）

- [ ] **Streak 计数**：连续 N 天回访显示 streak（参考 Duolingo）
- [ ] **Personal accuracy dashboard**：用户自己的预测历史可视化
- [ ] **Match notes**：用户可以在每场比赛下记笔记，赛事结束后导出 PDF
- [ ] **预测锁定时间**：开赛前 1 小时锁，给用户"等等再决定"的紧迫感

### 6.2 中期（决赛前 7 天上线）

- [ ] **Trophy collection**：成就系统（"Predicted all group stage correctly"）
- [ ] **Public profile**：用户的预测履历可分享为公开页（病毒因子）
- [ ] **Match comments**：付费用户可在每场比赛下评论

### 6.3 长期（赛后开发，给 Premier League 准备）

- [ ] **Survivor pool**：每周选一个不会输的队，连续 N 周不淘汰
- [ ] **Confidence pool**：用 100 分分配到每场比赛
- [ ] **Squad builder**：选 11 个球员，根据他们的实际表现得分

---

## 七、Email 营销日历（赛后 30 天）

```
D+0   决赛结束 → "How accurate was the model?" (tournament wrap)
D+1   Pass 用户专属 → Annual Pass 50% off
D+3   Free 用户 → "What you missed" recap
D+5   全员 → Premier League pre-launch (founder pricing)
D+7   离开率高的用户 → "Why I'm building this" 创始人长信
D+10  数据爱好者 → "Best 5 predictions" deep dive
D+14  全员 → Premier League opens — leaderboard begins
D+21  未续订用户 → Last chance founder pricing
D+30  全员 → "How to use KickOracle in Premier League season"
```

---

## 八、内容内容内容（SEO + 长尾流量）

> 赛事流量是脉冲式的，搜索流量是持续的。**赛后立刻发以下内容**：

### 8.1 高搜索词 SEO 页面（决赛后 48h 内发）

- "World Cup 2026 final results"
- "2026 World Cup top scorer"
- "Best World Cup 2026 predictions accuracy"
- "World Cup 2026 every match outcome"
- "[Country] World Cup 2026 review"  ← 每个 32 个国家一篇

### 8.2 持续内容（每周 1 篇）

- "How [winning country] outperformed our model — week 1 of post-mortem"
- "5 things we got wrong in the Round of 16"
- "Why the model underrated [team]"

---

## 九、关键指标与监控（决赛后 30 天）

| 指标 | 健康线 | 警戒线 | 红线 |
|------|--------|--------|------|
| Pass → Annual 转化 | > 40% | < 30% | < 20% |
| D+7 DAU vs 决赛前 D-1 | > 30% | < 20% | < 10% |
| Email 打开率 | > 30% | < 25% | < 15% |
| 退订率（每周） | < 2% | > 4% | > 8% |
| Free → Pass 升级（赛后） | > 1%/周 | < 0.5% | 0 |

### 仪表盘建议

每天早 9 AM 自动跑 Slack 通知到 founder：
```
Daily Health Check - [Date]
DAU: 1,247 (↓ 12% vs yesterday)
Pass conversions: 4 / $159.96
Annual conversions: 2 / $159.98
Email subs: +23 / -6 net +17
Top complaint: "Premier League predictions when?"
```

---

## 十、最后的提醒

### 三个**别做**

❌ 决赛结束当天发促销邮件 — 用户在情绪里，强卖反感
❌ Annual Pass 用 "lifetime" 字眼 — 法律风险 + 信任崩塌
❌ 把 leaderboard 删掉 — 留存最大功臣之一

### 三个**必做**

✅ 决赛前 7 天上线"赛后产品规划公开页"，让 Pass 用户提前知道下一步
✅ 决赛后 48h 内发 "Tournament Wrap" — 媒体引用窗口期就 48h
✅ 给最早的 100 个 Pass 用户单独发感谢邮件（手写） — founder-level effort

---

## 一句话总结

**单一赛事产品的留存战争不在赛中打，在赛前定下来。**

赛中：用 daily loop 让用户养成"每天来一次"的习惯
赛后 7 天：用 Annual Pass 转化把习惯固化为订阅
赛后 30 天：用 Premier League 接住所有还没流失的用户

如果这三层接力都成功，3 个月后你不是"世界杯产品"，是"足球预测平台"。
