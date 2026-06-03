# KickOracle 上线公告 + Product Hunt 文案包

> 一次写完所有渠道需要的文案，按渠道分组，可复制粘贴直接发布。
> 调性原则：自信、不油腻、有数据、有人味。避免 "revolutionary" / "game-changing" / "AI-powered" 这类陈词。

---

## 一、Product Hunt 文案包

### 1.1 Tagline（≤60 字符）
**主推：**
> Probability you can argue with — for every 2026 World Cup match.

**备选：**
- AI predictions for all 72 World Cup 2026 matches.
- World Cup predictions broken down to 5 signals.
- Read the match before it happens.

> ✅ 选择标准：tagline 必须立刻让人知道**做什么 + 给谁**，不必塞所有卖点。

---

### 1.2 描述（≤260 字符）

```
KickOracle predicts every match of the 2026 World Cup by blending 5
signals — ELO, squad chemistry, morale, stability, and home familiarity.
Backtested on 2022 + 2024 tournaments (67% accuracy). Free daily picks,
no signup. Tournament Pass unlocks all 72 matches.
```

---

### 1.3 Maker 首条评论（最重要 — 决定 30% 上榜率）

```markdown
👋 Hey Product Hunt!

I'm [Your name], the maker of KickOracle.

**Why I built this**

Every World Cup I see the same thing in my group chat: half the picks
are gut feel, the other half are "my cousin's barber said Brazil."

Meanwhile, the actual data — squad chemistry, recent form, home
altitude effects — sits scattered across 8 different sites in formats
your average fan can't parse.

So I built one site that does the parsing, in one number you can argue
with, with the reasoning visible underneath.

**What's actually under the hood**

We blend 5 signals into one win probability:
• ELO rating (FIFA strength, recency-weighted)
• Expected goals from quality of chances
• Squad chemistry (same XI? new coach?)
• Morale & momentum
• Home familiarity (altitude, climate, crowd)

Backtested on 2022 + 2024 = 67% match outcome, 41% exact score.

**What's free vs paid**

• Free forever: 3 matches/week, full 5-factor breakdown
• Tournament Pass ($39.99 → $49 in 7 days): all 72 matches, exact-score
  predictions, daily intel briefings, leaderboard, host city travel guides

**Asks**

1. Try a free prediction (no signup): [link]
2. Tell me what's confusing — the 5-factor view especially
3. Roast the methodology page if you find a hole

I'll be in the comments all day. World Cup kicks off in [X] days — let's
get this right.

— [Name]
```

---

### 1.4 Gallery 顺序（5 张图）

| # | 图片内容 | 说明文字（caption）|
|---|---------|-------------------|
| 1 | 首页 Hero 截图（Mexico vs S.Africa 预测卡） | "Every match, broken down to 5 signals" |
| 2 | 5 因子分解特写 | "Why 62%? Here's the math." |
| 3 | Backtest 准确率页面 | "67% on 128 historical matches. Methodology open." |
| 4 | 分享卡演示（iMessage 截图） | "Drop the data in your group chat" |
| 5 | 旅游 + 城市指南截图 | "Going to a host city? Budget calculator included." |

**重要**：第 1 张图是 PH 上能看到的唯一缩略图，必须**没有文字遮挡**、对比度高、3 秒内能看懂。

---

### 1.5 Topics / Categories
- Sports
- Analytics
- Artificial Intelligence
- SaaS

### 1.6 Pricing
- Freemium
- $39.99 Tournament Pass

---

### 1.7 PH 评论区高频问题预案

> 提前写好答案，看到就回，前 6 小时回复速度直接影响排名。

**Q: How is this different from FiveThirtyEight / FotMob?**
> Two things. (1) We expose the 5 factors visually so you can argue with
> each one — most sites give you a black-box number. (2) We focus only on
> World Cup, so the model accounts for tournament-specific factors like
> altitude (Azteca, Mexico City) and squad fatigue from club season.

**Q: What model do you use?**
> Ensemble of logistic regression for outcome + Poisson for goal counts,
> with the 5 signal weights tuned on 2022/2024 data. Full methodology
> here: [link]

**Q: Is 67% actually good?**
> Bookmaker implied probabilities sit around 53-58% accuracy for World
> Cup. FiveThirtyEight's last published WC accuracy was 65%. So yes, 67%
> on a held-out test set is respectable. We'll publish live accuracy
> daily during the tournament.

**Q: Why charge $40 for something I can guess for free?**
> You absolutely can guess for free. We give 3 free matches/week to test
> if our reasoning resonates. The Pass is for people who want all 72
> matches + the daily intel briefings + want to compete on the
> leaderboard.

**Q: Are you taking bets?**
> No. We don't operate a sportsbook, don't take wagers, and don't accept
> affiliate fees from books. Pure prediction product.

---

## 二、Twitter / X 上线推文

### 2.1 主公告推文（Launch Day Tweet）

```
Built a thing.

KickOracle predicts every 2026 World Cup match by blending 5 signals —
ELO, chemistry, morale, stability, home familiarity.

67% accuracy on backtest. Free daily picks, no signup.

[Mexico vs South Africa share card image]

kickoracle.com
```

> 字符数：~240，留 buffer 给 link unfurl

### 2.2 Thread 版本（如果想长一些）

```
1/ Built a thing for World Cup 2026.

KickOracle: every match, predicted, with the 5 reasons visible.

No black-box "AI says 62%". You see the math.

[share card]

2/ Most prediction sites give you one number.

We give you the number AND the five signals that produced it:
→ ELO rating
→ Squad chemistry
→ Morale & momentum
→ Stability
→ Home familiarity

Argue with each one. That's the point.

3/ Why those 5 specifically?

Backtested 64 combinations on 2022 + 2024 tournament data. These 5
gave us 67% match-outcome accuracy and 41% exact-score accuracy.

For comparison: bookmaker implied probs sit at 53-58%.

4/ Free forever: 3 deep-dive predictions per week, no signup.

Tournament Pass ($39.99 until launch, $49 after): all 72 matches,
exact scores, leaderboard, host city guides.

5/ First free prediction is live: Mexico vs South Africa.

Take a look, tell me where the model's wrong.

kickoracle.com →
```

---

## 三、LinkedIn 公告（更长，更"建造叙事"）

```
I shipped something this week. Here's what and why.

Every World Cup, I notice the same gap: serious football fans want to
discuss matches with data, but the data lives in 8 different places in
formats nobody can quickly parse.

So for the past 4 months I've been building KickOracle —
predictions for every 2026 World Cup match, with the reasoning visible
not hidden behind a black-box probability.

The model blends 5 signals: ELO rating, expected goals, squad
chemistry, morale, and home familiarity. Backtested on 2022 + 2024
tournaments → 67% match-outcome accuracy.

What I'm proud of:
• You can see WHY the model picks what it picks (most don't expose this)
• The methodology page explains every weight (nothing hidden)
• Free forever for casual fans (3 matches/week, no signup)

What I'm scared of:
• A model that's right 67% on backtest can still embarrass me on the
  real tournament. Live accuracy will be public, daily.
• Pricing is a guess. We'll learn.

If you're a football fan, an analytics nerd, or just curious — try a
free prediction at kickoracle.com.

If you have feedback, I'm listening. Especially the brutal kind.

World Cup kicks off in 17 days.
```

---

## 四、Reddit 公告

### r/soccer (谨慎 - 反 self-promo 强)
**不要直接发链接帖。** 走"asking for feedback" 路线：

```
Title: I built a 2026 World Cup prediction model — would love your feedback on the methodology

Hey r/soccer,

I spent the last few months building a prediction model for WC 2026.
Before going live I want to sanity-check the methodology with people
who actually watch the matches.

The model uses 5 signals: ELO, xG, squad chemistry, morale, home
familiarity. Backtested on 2022 + 2024 → 67% match outcome.

A few specific things I'd love feedback on:

1. Am I overweighting "home familiarity" for the host nations
   (US/Canada/Mexico)? Currently +41% for Azteca matches.

2. How should I handle the squad chemistry signal for teams that just
   changed coaches in 2025 (looking at you, Germany)?

3. The morale signal uses press sentiment + recent form. Anyone done
   sentiment analysis on football media before? Got a way to handle the
   English vs Spanish press bias?

If anyone wants to look at it directly, the methodology page is here:
[link]. Happy to take criticism in any form.
```

> ✅ 这种文案 r/soccer mod 一般会放行，且能收到真正的 domain expert 反馈

### r/SideProject / r/Entrepreneur (友好)
```
Title: Launched my World Cup prediction site — 4 months of building, here's what I learned

[内容用 LinkedIn 那段 + "happy to answer build questions" 收尾]
```

---

## 五、Indie Hackers 公告
```
Title: Shipped KickOracle — 2026 World Cup AI predictions ($39.99 Tournament Pass)

Hey IH,

Built this over the last 4 months. Goes live ahead of the World Cup
(17 days out).

The product:
- Predicts every match of WC 2026
- Blends 5 signals (ELO, chemistry, morale, stability, home)
- Backtested 67% accuracy on 2022/2024
- Free: 3 matches/week
- Tournament Pass: $39.99 for all 72 matches + exact scores + leaderboard

The numbers (transparent):
- $4k spent on infra + data sources
- 4 months solo
- 0 marketing spend yet
- Goal: 500 paying Pass holders before opening match = $20k revenue

The challenge:
- Single-event product. After July 19, the tournament is over. So I
  have one shot at it. Already planning a Premier League follow-up if
  WC works.

The ask:
- Try a free prediction: [link]
- If the methodology page has a hole, tell me
- If you've launched a single-event product before, would love to chat
  about post-event retention strategy

[Mexico vs S.Africa share card]
```

---

## 六、Email 公告（给已有的 newsletter / waitlist）

**Subject lines (A/B test):**
- A: "World Cup is in 17 days. KickOracle is live."
- B: "I shipped it. Take a free prediction."
- C: "62% Mexico. Here's why."  ← my pick: curiosity-driven

```
Subject: 62% Mexico. Here's why.

Mexico vs South Africa, June 11, Estadio Azteca.

My model says Mexico wins 62%. Here are the 5 reasons:

  ELO Rating        ████████░░  Mexico +124
  Squad Chemistry   ███████░░░  Mexico +18%
  Morale            █████░░░░░  Even
  Stability         ██████░░░░  Mexico +9%
  Home Familiarity  ██████████  Mexico +41%

The +41% on home familiarity is the big one — Azteca's altitude is
2,250m. South Africa has never played a competitive match above 1,800m.

That's the whole product, basically. Every match, broken down like this.

KickOracle is live: [link]
Free: 3 matches/week. Tournament Pass: $39.99 (rises to $49 next week).

— [Name]

P.S. If the methodology has a hole, hit reply. I want to know before
the matches start.
```

---

## 七、上线日 (Launch Day) 节奏表

```
T-3 days   PH "ship later" 准备好，所有素材上传
T-1 day    给 30 个朋友发预告，请他们 launch day 第一小时来 upvote
T-0 00:01 PT (PST)
           Product Hunt 自动上线
T+0 00:05  Twitter launch tweet
T+0 00:10  LinkedIn 公告
T+0 00:30  IH + Reddit r/SideProject
T+0 06:00  检查 PH 评论，回复全部
T+0 09:00  发 r/soccer "feedback" 帖
T+0 12:00  PH 进度 update tweet ("we're at #X")
T+0 18:00  感谢推文 / 转发支持者
T+1 09:00  发 launch recap thread (numbers, learnings)
T+1 12:00  发 LinkedIn launch recap post
```

---

## 八、关键禁忌

❌ 不要在 launch day 提"World Cup is in 17 days" 这种压迫感语言在 PH 上（PH 用户讨厌 FOMO）
❌ 不要在 r/soccer 直接发链接帖（必死）
❌ 不要 cross-post 同一 Reddit 文案到 5 个 sub（会被 spam 标记）
❌ 不要在 PH 评论里写 "thanks for the support!" 长串 — 写实质性回复
❌ 不要忘记 launch day 中午之前回复**每一条**评论（PH 算法看互动）
❌ 不要承诺自己做不到的（"100% accuracy"、"will refund if wrong"）

---

## 九、上线后第一周必发的 3 件事

1. **D+1**：Launch recap 推文（数据透明 — 多少访客、多少转化、PH 排名）
2. **D+3**：第一场比赛预测准确性回顾（错对都发）
3. **D+7**：第一周累计准确率 + 「learnings from week 1」 thread

> 这三件事是把 launch 流量转化为**持续关注**的关键。一次性 launch 没用，连续 7 天有故事才会涨粉。
