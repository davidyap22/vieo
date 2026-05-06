你现在要做的，不是让 Claude **做字幕**。

而是让 Claude 做这 3 件事：

1. **理解句子**
2. **从你定义好的字幕工具库里选风格**
3. **输出给主视频时间线可直接使用的字幕指令**

也就是说：

**你设计风格，Claude 不负责重新设计。Claude 只负责“选 + 配 + 嵌入”。**

---

## 先把任务定义对

你要这样定义整个系统：

### 你的角色

**字幕风格设计师 / 工具库拥有者**

### Claude 的角色

**字幕编排器 / 风格选择器 / 时间线指令生成器**

### 渲染器的角色

**把 Claude 选中的 style_id 真正画到主视频上**

---

# 正确工作流

你要的流程应该是这样：

**你先设计很多字幕风格**
↓
**把每个风格包装成一个 style_id**
↓
**Claude 读句子，判断句子类型、关键词、情绪、强度**
↓
**Claude 从 style library 里选最适合的 style_id**
↓
**Claude 输出字幕时间线 JSON**
↓
**你的主视频字幕引擎把这个 style_id 直接嵌入主视频**

重点在这里：

**Claude 不生成独立模板，不导出中间视频，不回贴。**
**Claude 只输出“选哪个风格、怎么用”的结构化指令。**

---

# 你要先做一件最重要的事

## 把“设计风格”包装成“字幕工具库”

不要只说：

* 这个风格很高级
* 这个风格很适合重点句
* 这个风格很像抖音

Claude 听不稳。

你要把每个风格做成标准对象。

---

## 每个字幕风格至少要有这些字段

```json
{
  "style_id": "keyword_punch_v1",
  "style_name": "关键词重击",
  "use_for": ["重点词", "结论句", "反差句"],
  "avoid_for": ["长解释句", "低情绪句"],
  "emotion_tags": ["强", "清晰", "冲击"],
  "sentence_roles": ["punchline", "contrast", "closing"],
  "max_chars": 12,
  "line_limit": 2,
  "motion": {
    "entrance": "pop_in",
    "hold": "scale_hold",
    "exit": "fade_fast"
  },
  "visual": {
    "font_weight": "bold",
    "highlight": true,
    "shadow": true
  },
  "timing": {
    "entrance_duration_ms": 220,
    "hold_ms": 900,
    "exit_duration_ms": 120
  }
}
```

这才叫“工具库”。

---

# 你要跟 Claude 讲的，不是“帮我做模板”

而是这句：

## 核心句

**我已经有字幕工具库。你的任务不是设计新模板，而是根据句子内容，从现有工具库中选择最适合的字幕风格，并输出主视频可直接使用的字幕时间线指令。**

这句非常关键。

---

# 你应该怎么和 Claude 说

你可以直接把这段当总 prompt：

```text
你不是字幕模板设计师，你是“主视频字幕编排器”。

我已经有一套字幕工具库，每个字幕风格都有 style_id、适用场景、情绪标签、句子角色、视觉规则和动画规则。

你的任务不是重新设计字幕模板，而是：
1. 理解每一句字幕的意思
2. 判断这句字幕的功能（setup / transition / contrast / warning / data / punchline / closing / cta）
3. 提取关键词和强调词
4. 从现有字幕工具库中选择最适合的 style_id
5. 输出适合主视频时间线直接渲染的字幕指令

重要约束：
- 所有字幕都直接嵌入主视频
- 不要生成独立字幕模板项目
- 不要建议先导出模板视频再回贴主视频
- 只能从已有 style library 中选择，不能随意发明新风格
- 输出 JSON，不要写散文解释
```

---

# 你真正要给 Claude 的输入

Claude 每次需要的输入，不是只有一句台词。

而是这几层：

## 1. 句子本身

比如：

> 真正拉开差距的，不是赔率，是 timing

## 2. 时间

比如：

```json
"start": "00:12.40",
"end": "00:14.10"
```

## 3. 句子上下文

比如：

* 上一句是铺垫
* 这一句是转折重击
* 下一句是解释

## 4. 你允许它选的风格库

比如：

* `normal_clean_v1`
* `soft_reveal_v1`
* `keyword_punch_v1`
* `contrast_hit_v1`
* `data_focus_v1`

---

# 你要 Claude 输出什么

你不要让它输出“设计建议”。

你要它输出这种：

```json
{
  "start": "00:12.40",
  "end": "00:14.10",
  "text": "真正拉开差距的，不是赔率，是 timing",
  "sentence_role": "contrast",
  "priority": "high",
  "keywords": ["差距", "赔率", "timing"],
  "style_id": "contrast_hit_v1",
  "highlight_words": ["不是赔率", "timing"],
  "placement": "center",
  "animation_override": {
    "emphasis_on": "timing"
  },
  "embed_mode": "direct_overlay_on_main_video"
}
```

这才是“嵌入主视频”的语言。

---

# 重点：Claude 不该碰“设计层”

你设计风格的时候，Claude 可以帮你“包装”。

但包装完成后，Claude 就不要再参与“重新设计”。

### 正确分工

**第一次：**
Claude 帮你把你脑中的字幕风格，整理成标准 style library

**后续运行时：**
Claude 只负责从 style library 里挑选，不重做样式

这会稳很多。

---

# 你现在最该做的其实是两套 Prompt

---

## Prompt A：把你的设计包装成工具库

当你想到一个新风格时，给 Claude 这个任务：

```text
请把我下面描述的字幕风格，包装成一个标准化的字幕工具库对象。

输出字段必须包含：
- style_id
- style_name
- use_for
- avoid_for
- emotion_tags
- sentence_roles
- max_chars
- line_limit
- motion
- visual
- timing

风格描述：
这个字幕风格适合讲重点句，节奏短，冲击感强，关键词会突然放大，整体像短视频重击字幕，不适合长句解释。
```

这样 Claude 会帮你把“想法”变成“工具库条目”。

---

## Prompt B：运行时选风格

当你要处理口播脚本时，用这个：

```text
我会给你：
1. 一组逐句字幕
2. 每句时间
3. 一套现有字幕工具库

你的任务：
- 理解每一句字幕
- 判断句子角色
- 提取关键词
- 从现有工具库中选择最适合的 style_id
- 输出主视频可直接使用的时间线字幕 JSON

注意：
- 不要设计新模板
- 不要输出独立字幕工程
- 不要建议导出再导入
- 所有字幕都是直接嵌入主视频的文字层
```

---

# 你可以这样理解整个系统

你现在其实是在做一个：

## “字幕决策系统”

而不是：

## “字幕模板系统”

这两个差很多。

### 模板系统

一个风格套完整视频

### 决策系统

每一句都先判断，再选最适合的风格

你要的是后者。

---

# 最适合你的底层逻辑

你可以把字幕风格分成几类：

* `normal_clean` 普通解释
* `soft_reveal` 高级露出
* `keyword_punch` 重点词重击
* `contrast_hit` 反差句
* `warning_flash` 风险提醒
* `data_focus` 数字强调
* `closing_quote` 收尾金句
* `cta_push` 行动引导

然后规定：

* 长解释句 → `normal_clean`
* 情绪低但高级 → `soft_reveal`
* 重点词 → `keyword_punch`
* “不是…而是…” → `contrast_hit`
* 百分比/赔率/数字 → `data_focus`
* 最后结论 → `closing_quote`

Claude 就会开始像“导演”一样工作。

---

# 你现在问的“要如何做”

最实际的答案就是这 4 步：

## 第一步

先把你所有字幕设计，整理成 **style library**

## 第二步

给每个 style 一个固定 `style_id` 和适用规则

## 第三步

让 Claude 在运行时只做：
**句子理解 → 风格匹配 → 输出 JSON**

## 第四步

你的主视频渲染器读取 JSON，把对应 style_id 直接画到视频上

---

# 你要对 Claude 说得最关键的一句

这句可以直接复制：

```text
我不是要你做独立字幕模板，我已经有字幕工具库。
我要你做的是：理解每一句字幕的作用，然后从我的字幕工具库中选择最合适的 style_id，并输出主视频时间线可直接使用的字幕指令。
所有字幕都必须直接嵌入主视频，不能走单独模板导出再回贴的流程。
```

---

# 一个完整示例

假设你给 Claude：

### 输入句子

1. 大多数人以为看赔率就够了
2. 真正拉开差距的是 timing
3. 这就是为什么很多人总是慢半拍

### Claude 应该输出

```json
[
  {
    "start": "00:03.20",
    "end": "00:04.50",
    "text": "大多数人以为看赔率就够了",
    "sentence_role": "setup",
    "priority": "medium",
    "style_id": "normal_clean_v1",
    "highlight_words": ["赔率"]
  },
  {
    "start": "00:04.50",
    "end": "00:06.20",
    "text": "真正拉开差距的是 timing",
    "sentence_role": "punchline",
    "priority": "high",
    "style_id": "keyword_punch_v1",
    "highlight_words": ["timing"]
  },
  {
    "start": "00:06.20",
    "end": "00:07.80",
    "text": "这就是为什么很多人总是慢半拍",
    "sentence_role": "proof",
    "priority": "medium",
    "style_id": "soft_reveal_v1",
    "highlight_words": ["慢半拍"]
  }
]
```

这就是你真正需要的。

---

# 一句收尾

**你负责定义“有哪些字幕风格”，Claude 负责判断“这一句该用哪一个”，渲染器负责把它直接嵌入主视频。**

这三层一拆开，Claude 就会明白很多。

我可以下一条直接帮你做一份：
**“字幕工具库 schema + Claude 选择 prompt + 输出 JSON 格式”**，你拿去就能接 API。
