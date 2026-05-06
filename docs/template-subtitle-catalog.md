# Template Subtitle Catalog

字幕模板/特效分类文档，用于 AI 智能匹配。

## Tier 1 — 通用字幕动画（12 个 sub-effect）

复用 `getEffectComponent()` 已有的 12 个效果，配合 `buildTikTokPages()` 短文字分页使用。

| effectId    | 名称     | 适用场景           | 最大中文字数 |
| ----------- | -------- | ------------------ | ------------ |
| fadeIn      | 渐显     | 普通叙述、默认     | 15           |
| blurReveal  | 模糊揭示 | 优雅、高级感       | 15           |
| rollIn      | 滚入     | 流畅过渡           | 15           |
| curtain     | 开幕     | 揭示、转场         | 15           |
| drop        | 下落     | 冲击、强调         | 12           |
| shine       | 光泽     | 奢华、高光         | 15           |
| scaleUp     | 缩放     | 聚焦、强调         | 12           |
| typewriter  | 打字机   | 悬念、揭示         | 12           |
| bounceIn    | 弹入     | 活泼、情绪         | 12           |
| stagger     | 逐字入场 | 逐字强调           | 10           |
| rotateIn    | 旋转     | 俏皮、转折         | 10           |
| glitch      | 故障     | 科技、极端         | 10           |

## Tier 2 — 高级多行特效（重点时刻）

只在内容非常短且语义匹配时使用。

| effectId      | 行数 | 每行最大字数 | 适用场景       |
| ------------- | ---- | ------------ | -------------- |
| slide-merge   | 2    | 8            | 对比、前后     |
| kick-replace  | 2    | 8            | 纠正、替换     |
| cascade-slide | 3    | 6            | 枚举、列表     |
| reveal-zoom   | 2    | 8            | 关键词+语境    |

## Tier 3 — 不适合字幕（从字幕 AI 中排除）

以下特效对文字长度要求太严苛，不适合自动字幕场景：

- keyword-burst
- chain-roll
- center-burst
- grid-bounce-dissolve
- scatter-swap
- split-reveal
- slide-shrink
