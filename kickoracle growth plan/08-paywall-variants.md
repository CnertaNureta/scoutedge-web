# 付费墙 A/B 变体 + 触发逻辑

> **目标**：把"用户在哪一刻看到付费弹窗"做成可被实验的杠杆。
> **核心信念**：付费墙的转化率 ≠ 文案漂亮程度。**80% 取决于触发时机，20% 取决于文案**。
> **现状对比**：你现在的付费墙是首屏前置 = 触发时机错（用户没体验过价值）。这份文档解决两个问题：什么时候弹 + 弹什么。

---

## 一、触发逻辑（先决问题）

### 1.1 触发不应该是单一事件，而是"用户成熟度阈值"

```
用户成熟度评分（计算公式）= 
  3 × 浏览过的比赛详情数      (max 12 分)
  + 2 × 展开过 5 因子分解的次数 (max 8 分)
  + 5 × 分享/复制操作数         (max 10 分)
  + 4 × 二次访问                 (max 4 分)
  + 6 × 完整阅读 methodology 页  (max 6 分)
  -----
  Total 上限：40 分
```

### 1.2 触发阈值（三档）

| 成熟度区间 | 状态 | 应该看到什么 |
|----------|------|------------|
| 0-7 分 | 探索期 | **不弹任何付费墙**。让他们爽。 |
| 8-18 分 | 觉醒期 | 软提示（侧栏 banner / inline CTA）|
| 19-28 分 | 决策期 | 全屏 modal — **核心 paywall 时机** |
| 29+ 分 | 高意愿期 | 直接 redirect 到 `/pricing` |

### 1.3 永远不要触发的场景

- ❌ 首次访问首页前 30 秒内
- ❌ 用户正在阅读 methodology 页
- ❌ 移动端用户在滑动 / 屏幕被其他通知占据时
- ❌ 用户已经在 pricing 页（这是 zero-IQ 错误）
- ❌ 用户来自付费推广（utm_medium=paid_ad）的前 60 秒（CPC 已经花了，别再 friction）

### 1.4 弹窗冷却（cooldown）

- 第一次关闭 → 24 小时不再弹
- 第二次关闭 → 7 天不再弹（改用静默 inline CTA）
- 第三次关闭 → 永久不弹（这个用户讨厌弹窗，尊重）

---

## 二、3 个 A/B 文案变体

### 🅰️ Variant A — "Achievement-Based"（成就感驱动）

> 心理学基础：刚刚发生的行为最有说服力。让用户感受到 ta 已经投入了。

**触发时机**：用户浏览第 3 个比赛详情页时

**视觉**：全屏 modal，深色背景，绿色 accent

```
┌────────────────────────────────────────────────────────────┐
│                                                        [×] │
│                                                            │
│                      🏆                                    │
│                                                            │
│            You just read 3 deep-dive predictions.          │
│                                                            │
│         That puts you in the top 5% of fans on the site.   │
│                                                            │
│                                                            │
│         The other 69 matches are waiting.                  │
│         All 5-factor breakdowns. All exact scores.         │
│                                                            │
│         ┌──────────────────────────────────────┐           │
│         │  Unlock all 72 matches — $39.99      │           │
│         └──────────────────────────────────────┘           │
│                                                            │
│         Maybe later · I'll stay on 3/week →               │
│                                                            │
│         🔒 Price rises to $49 in 7 days                   │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

**文案要素**：
- "你已经做了 X"（hook 在用户的过去行为上）
- 排名/百分比社交对比（"top 5% of fans"）
- 具体数字（69 matches，不是"more matches"）
- 价格涨幅紧迫（次要）
- "Maybe later" 出路（降低对抗）

**预期转化率假设**：4-7%（基准线）

---

### 🅱️ Variant B — "Urgency-Based"（紧迫感驱动）

> 心理学基础：截止日期 + 价格变动 = 决策加速。但容易让用户反感。

**触发时机**：用户成熟度 19+，且距离开赛 < 14 天

**视觉**：全屏 modal，琥珀色警示色

```
┌────────────────────────────────────────────────────────────┐
│                                                        [×] │
│                                                            │
│                ⏱ World Cup starts in 12 days              │
│                                                            │
│            ┌────────────────────────────┐                  │
│            │   $39.99                   │                  │
│            │   ━━━━━━━━━━━━━━━━━━━━━━   │                  │
│            │   $49.00 in 7 days         │                  │
│            └────────────────────────────┘                  │
│                                                            │
│         Lock in the Tournament Pass before kickoff.        │
│                                                            │
│         · All 72 matches                                   │
│         · Daily intel briefings                            │
│         · Exact score predictions                          │
│         · Leaderboard competition                          │
│         · Host city travel guides                          │
│                                                            │
│         ┌──────────────────────────────────────┐           │
│         │  Lock in $39.99 →                    │           │
│         └──────────────────────────────────────┘           │
│                                                            │
│         Not now (price reverts to $49)                    │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

**文案要素**：
- 倒计时 + 价格涨幅同时出现
- 价格对比（划掉的 $49）
- 功能 bullet list（让人觉得"花得值"）
- "Not now" 措辞冷淡（轻微 loss aversion）

**预期转化率假设**：5-9%（紧迫感胜出，但反弹率高）

**风险**：对老用户多次出现会变 "spam"。仅对**未注册访客**和首次决策期用户用。

---

### 🅒 Variant C — "Social-Based"（社交驱动）

> 心理学基础：人是社交动物。"你朋友会问你"比"你自己需要"更有动力。

**触发时机**：用户**刚刚点过分享按钮**之后

**视觉**：全屏 modal，emoji + 暖色

```
┌────────────────────────────────────────────────────────────┐
│                                                        [×] │
│                                                            │
│                  💬                                        │
│                                                            │
│            Nice. Your friends are going to ask:            │
│                                                            │
│              "wait, where did you get this?"               │
│                                                            │
│                                                            │
│        Be the one with the data for every match.           │
│                                                            │
│        Tournament Pass gets you all 72 share cards,        │
│        exact-score predictions, and the daily briefings    │
│        that make you look like you've read everything.     │
│                                                            │
│                                                            │
│         ┌──────────────────────────────────────┐           │
│         │  Get the Pass — $39.99               │           │
│         └──────────────────────────────────────┘           │
│                                                            │
│         I'll just borrow my friends' stats →              │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

**文案要素**：
- 用第二人称叙事（让用户代入）
- 模拟朋友的话（具体场景化）
- "Be the one with the data" — 身份诉求
- "I'll just borrow my friends'" — 故意尴尬的拒绝按钮（gentle FOMO）

**预期转化率假设**：3-6%（流量较小但意向高）

**优势**：触发时用户已经在做"想分享"的动作，意愿密度最高
**劣势**：触发流量低（看分享的人是已经决策的少数）

---

## 三、Variant 分配策略

### 3.1 不要平均分流

| Variant | 流量占比 | 触发场景 | 原因 |
|---------|---------|---------|------|
| A (成就感) | 60% | 用户浏览 3 个比赛后 | 主战场，覆盖最大用户群 |
| B (紧迫感) | 25% | 注册后或开赛前 14 天内首次决策 | 单次效果强但易疲劳 |
| C (社交) | 15% | 用户点击分享后 | 高质量小流量 |

### 3.2 不同来源的用户走不同 Variant

```javascript
// 伪代码
function selectVariant(user) {
  // 来自分享卡的用户 → 社交语境
  if (user.utm_source === 'share_card') {
    return 'C';  // 强化已存在的社交动机
  }
  
  // 付费广告用户 → 紧迫感（已花钱获客，要转化）
  if (user.utm_medium === 'paid_ad') {
    return 'B';
  }
  
  // 来自 methodology 页深读的用户 → 成就感
  if (user.has_read_methodology_full) {
    return 'A';
  }
  
  // 默认按 60/25/15 分流
  return weightedRandom({A: 0.6, B: 0.25, C: 0.15});
}
```

---

## 四、移动端适配

### 4.1 修改原则
- ❌ 不要在移动端用全屏 modal（违反 Google Web Vitals 的 intrusive interstitial 政策，影响 SEO）
- ✅ 改用**底部 sheet（slide-up panel）**，占屏幕下半部分
- ✅ 移动端文案要更短（去掉 bullet list 详情）

### 4.2 移动端 Variant A（示例）

```
┌────────────────────────────────────────┐
│                                        │
│  [content above remains visible]       │
│                                        │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  🏆 You're top 5% of fans            │
│  3 matches read. 69 to go.           │
│                                        │
│  [Unlock all — $39.99]                │
│  [Maybe later]                        │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
└────────────────────────────────────────┘
```

---

## 五、Soft Paywall（非 modal 形式）

> 不是所有付费提示都需要弹窗。有些场景用**inline soft paywall**更优雅：

### 5.1 在比赛详情页底部（每个免费匹配的页面都加）

```html
<div class="border-t border-dashed border-zinc-800 mt-10 pt-8 text-center">
  <div class="text-zinc-400 text-sm mb-2">↓ Want the next 69 matches too?</div>
  <a class="text-emerald-400 underline" href="/pricing">
    Get the Tournament Pass →
  </a>
</div>
```

### 5.2 在 Today's Matches 区域底部

```
─────────────────────────────────────────────
🔒  69 more matches locked.
    Already a member? [Sign in]
    Tournament Pass: $39.99 →
─────────────────────────────────────────────
```

### 5.3 在分享卡 modal 内（点 share 之后）

弹出的分享 modal 顶部加：

```
┌──────────────────────────────────────────┐
│ Sharing this match's prediction          │
│                                          │
│ Pro tip: Pass holders can share all 72.  │
│                                          │
│ [Twitter] [Copy] [Download] [Story]      │
└──────────────────────────────────────────┘
```

---

## 六、A/B 测试设置

### 6.1 测试参数（每个 variant 一组）

```javascript
{
  variant_id: 'paywall_v1_achievement',
  primary_metric: 'pass_purchase_rate',
  secondary_metrics: [
    'paywall_close_rate',
    'paywall_to_pricing_click_rate',
    'd1_return_rate',  // 重要：高转化但杀回访 = 净负
    'support_email_complaint_rate'
  ],
  min_sample_size: 3000,  // per variant
  max_duration: 14_days,
  early_stop_if: 'p_value < 0.01 OR support_complaints > 5'
}
```

### 6.2 ⚠️ 必须监控的"负面指标"

转化率高不代表赢。如果：
- D1 回访率下降 > 8% → 用户被吓跑了
- 客服 / Twitter 投诉 > 5 条 → 体验有毒
- 关闭率 > 70% → 弹得太早

→ **赢的判定**：转化率提升 ≥ 15% **AND** D1 回访率不降 > 3%

### 6.3 测试时间表（17 天内）

```
Day 1-2   实现 3 个 variants + 分流逻辑 + 埋点
Day 3     Variant A vs 现状（基线）开始测试
Day 5     检查中间数据，剔除明显坏的
Day 8     如果有显著获胜者，固定为新基线
Day 8-12  上线 B vs A，C vs A
Day 13-15 综合数据，决定开赛日用哪个
```

> 17 天紧赶慢赶**只够测一轮**。所以**不要并行 3 个**，按上面表格串行。

---

## 七、技术实现要点

### 7.1 状态存储

```javascript
// 用 localStorage 而不是 cookie（避免 GDPR banner 阻挡）
const userMaturity = {
  match_views: [],          // 看过哪些比赛
  breakdown_expands: 0,     // 展开因子的次数
  shares: 0,                // 分享次数
  visits: 0,                // 访问次数
  methodology_read: false,  // 是否读完 methodology
  paywall_dismissals: [],   // 关闭历史
  paywall_variant: 'A',     // 分配的变体
};
```

### 7.2 服务端 vs 客户端

- **客户端做**：计算成熟度、决定弹不弹、记录关闭
- **服务端做**：埋点、A/B 分流的随机种子（防止用户刷新换变体）

### 7.3 防作弊

- 同一 IP 在同一天看过 50 个比赛 = bot，不弹付费墙
- 用户开了无痕模式 → 成熟度不持久 → 默认走 Variant A
- 退款用户进入"永不再弹"白名单

### 7.4 性能

- 付费墙 modal 资源**懒加载**（不影响 LCP）
- 关闭动画 < 200ms
- modal 内容 < 50KB（包括图片）

---

## 八、Pricing 页面文案修改建议

> 用户在付费墙点击 "Get Pass" 之后落到 pricing 页。这一页是最后一公里。

### 8.1 当前 pricing 页的 3 个改动

1. **首屏第一句话** 改成：
   ```
   You decided. Here's exactly what you get.
   ```
   （把"convince me" 改成"confirm my decision" 的语境）

2. **价格右边加一行小字**：
   ```
   $39.99 → equals about $0.55 per match analyzed.
   ```
   （单位价格化解 sticker shock）

3. **加退款承诺**：
   ```
   7-day refund, no questions asked.
   If our model performs below 60% accuracy in week 1, full refund.
   ```
   （锚定我们的自信 + 降低决策风险）

---

## 九、复盘节奏

- **每天**：看 dashboard，关注关闭率 + 投诉数
- **每 3 天**：决定是否暂停某个 variant（如果指标明显劣）
- **每 7 天**：写 A/B 复盘，决定保留 / 修改 / 杀掉

### 写复盘的模板

```markdown
# 付费墙 A/B 测试复盘 - Week X
- 时间窗口：
- 总曝光：
- 各 variant 曝光：A=__ B=__ C=__

## 转化漏斗
| Stage | A | B | C |
|-------|---|---|---|
| 曝光 | | | |
| 点击主CTA | | | |
| 到 pricing | | | |
| 完成支付 | | | |

## 负面信号
- D1 回访下降：
- 投诉：
- 关闭率：

## 决策
- 保留：
- 修改：
- 杀掉：
```

---

## 十、一句话总结

**付费墙不是"卖产品"的工具，是"识别准备好的用户"的过滤器。**

弹得早 = 把好奇的访客赶走。
弹得准 = 把已经投入的用户接住。

你现在的版本是前者。改完之后是后者。
