# Vieo 模板列表 — 给 AI 读的参考文档

> 根据脚本内容选择合适的模板。每个模板都有不同的视觉风格和用途。

---

## 模板一览表

| # | ID | 名称 | 用途 | 适合场景 |
|---|-----|------|------|---------|
| 1 | `TalkingHead` | 口播模板 | 主视频 + 摄像头画中画 | 口播、解说、Vlog |
| 2 | `CinematicTitle` | 电影标题 | 中英文标题 + 金属渐变 | 片头、章节标题 |
| 3 | `DocProfile` | 人物档案 | 左视频右信息面板 | 介绍人物、角色档案 |
| 4 | `ImageShowcase` | 图片展示 | 3D 透视图片/视频展示框 | 产品展示、截图演示 |
| 5 | `SplitScreen` | 分屏 | 左右分屏（摄像头+主视频） | 对比、反应视频 |
| 6 | `VintageFilm` | 复古胶片 | 胶片颗粒+扫描线+闪烁 | 历史画面、怀旧风格 |
| 7 | `TimelineVideo` | 时间轴 | 底部滚动年份时间轴 | 历史事件、时间线叙事 |
| 8 | `AnimatedCounter` | 动态数字 | 数字从 A 滚动到 B | 数据展示、统计数字 |
| 9 | `TunnelTitle` | 隧道标题 | 3D 透视隧道 + 居中标题 | 片头、震撼标题 |
| 10 | `CardCompare` | 双卡对比 | 两张卡片并排 + 箭头连接 | 对比两个概念/时期 |
| 11 | `TripleCard` | 三卡展示 | 三张卡片横排 + 箭头连接 | 展示三个阶段/时期 |
| 12 | `FlowCycle` | 流程循环 | 2x2 网格卡片 + 箭头流程 → 结果卡 | 因果关系、流程图 |
| 13 | `TopicTitle` | 主题标题 | 大字标题 + 左右装饰图片 | 主题介绍、章节开头 |
| 14 | `DualLabel` | 双标签 | 两个概念卡片 + 渐变背景 | 对比两个概念词 |
| 15 | `RapidMontage` | 快剪蒙太奇 | 10 张图片/视频快速切换 | 快节奏展示、蒙太奇 |
| 16 | `YearZoom` | 年份缩放 | 大年份数字缩放入场 | 年份过渡、时间跳转 |
| 17 | `TableHighlight` | 表格高亮 | CSV 表格 + 逐行高亮 | 数据表格、排名展示 |

---

## 详细说明

### 1. TalkingHead — 口播模板
- **视觉效果**: 全屏主视频/图片，角落有摄像头画中画窗口（可调大小/位置/圆角）
- **适合脚本**: 有人出镜口播解说的内容
- **关键参数**:
  - `mainVideoSrc` — 主画面视频
  - `webcamSrc` — 摄像头画面
  - `webcamWidth/Height/PosX/PosY` — 画中画窗口位置大小
  - `webcamEntrance` — 入场动画: none / spring / fade / slide-up
- **mediaFields**: `mainVideoSrc`, `webcamSrc`, `bgVideoSrc`

### 2. CinematicTitle — 电影标题
- **视觉效果**: 中文标题带金属渐变质感，英文副标题，两侧装饰线条，半调网点+暗角叠加
- **适合脚本**: 需要震撼片头/章节标题的段落
- **关键参数**:
  - `titleCn` — 中文标题（默认: "制度失灵"）
  - `titleEn` — 英文标题（默认: "SYSTEMIC FAILURE"）
  - `titleCnSize/titleEnSize` — 字号
  - `metalColor1/2/3` — 金属渐变三色
  - `entrance` — 入场: none / fade / scale / slide-up
- **mediaFields**: `videoSrc`

### 3. DocProfile — 人物档案
- **视觉效果**: 左侧视频/图片，右侧深色面板滑入，显示中英文名、要点列表、副标题
- **适合脚本**: 介绍某个人物、公司、组织时使用
- **关键参数**:
  - `nameCn` — 中文名
  - `nameEn` — 英文名
  - `bullets` — 要点列表（每行一条）
  - `subtitle` — 底部副标题
  - `panelWidth` — 右侧面板宽度
  - `entrance` — 面板入场: none / fade / slide-left / slide-up
- **mediaFields**: `videoSrc`

### 4. ImageShowcase — 图片展示
- **视觉效果**: 主视频背景上方有一个 3D 透视展示框，可设置倾斜/旋转/发光，自动从起点移动到终点
- **适合脚本**: 需要展示某个截图、产品图、App 界面时
- **关键参数**:
  - `showcaseImageSrc` — 展示图片/视频
  - `showcaseSkewX/Y, showcaseRotateY` — 3D 倾斜
  - `showcaseStartX/Y, showcaseEndX/Y` — 移动轨迹
  - `showcaseGlowColor/Size` — 发光效果
- **mediaFields**: `mainVideoSrc`, `webcamSrc`, `bgVideoSrc`, `showcaseImageSrc`

### 5. SplitScreen — 分屏
- **视觉效果**: 左右垂直分屏，左边摄像头，右边主视频
- **适合脚本**: 一边说话一边展示内容
- **关键参数**:
  - `splitRatio` — 分屏比例 (20%-80%)
  - `borderWidth/Color` — 分割线
  - `webcamZoom/OffsetX/Y` — 摄像头画面调整
  - `mainZoom/OffsetX/Y` — 主画面调整
- **mediaFields**: `mainVideoSrc`, `webcamSrc`

### 6. VintageFilm — 复古胶片
- **视觉效果**: 给视频加上老胶片效果 — 颗粒噪点、扫描线、画面闪烁、灰尘粒子、暗角、泛黄色调
- **适合脚本**: 历史影像重现、怀旧风格段落
- **关键参数**:
  - `grainOpacity` — 颗粒强度
  - `scanlineOpacity/Spacing` — 扫描线
  - `flickerIntensity` — 闪烁强度
  - `dustAmount` — 灰尘粒子数量
  - `vignetteStrength` — 暗角
  - `tintColor` — 色调叠加
- **mediaFields**: `videoSrc`

### 7. TimelineVideo — 时间轴
- **视觉效果**: 底部有滚动年份时间轴，中间指示器标记当前年份，可选顶部标签。带胶片效果。
- **适合脚本**: 讲述历史事件、按时间线展开的叙事
- **关键参数**:
  - `startYear/endYear` — 时间范围
  - `yearInterval` — 年份间隔
  - `focusYear` — 聚焦年份（0=全范围滚动）
  - `topLabel` — 顶部标签文字
  - `timelineHeight/FontSize/Color` — 时间轴样式
- **mediaFields**: `videoSrc`

### 8. AnimatedCounter — 动态数字
- **视觉效果**: 大字体数字从起始值滚动到终止值，上方有中英文标题，可设阈值变色
- **适合脚本**: 展示 GDP、汇率、通胀率等数字变化
- **关键参数**:
  - `startValue/endValue` — 起止数值
  - `prefix/suffix` — 前缀后缀（如 "$", "%"）
  - `decimals` — 小数位数
  - `thresholdValue/Color` — 阈值变色（如跌破某值变红）
  - `animCurve` — 动画曲线: linear / easeIn / easeOut / easeInOut / bounce
  - `titleCn/titleEn` — 中英文标题
- **mediaFields**: `mainVideoSrc`, `bgVideoSrc`

### 9. TunnelTitle — 隧道标题
- **视觉效果**: 3D 透视隧道（嵌套矩形向镜头移动），中央居中标题可选金属渐变，顶部日期标签
- **适合脚本**: 震撼的片头标题、重要事件标题
- **关键参数**:
  - `titleText` — 标题（默认: "制度失灵"）
  - `dateLabel` — 日期标签
  - `bottomText` — 底部文字
  - `titleMetallic` — 是否使用金属质感
  - `tunnelRects` — 隧道矩形数量 (2-12)
  - `tunnelSpeed/Depth` — 隧道动画速度和深度
- **mediaFields**: `mainVideoSrc`, `bgVideoSrc`

### 10. CardCompare — 双卡对比
- **视觉效果**: 两张卡片并排，中间箭头连接。每张卡有年份/标题/副标题/图片。卡片可在指定时间"亮起"高光。
- **适合脚本**: 对比两个时期、两个概念、前后变化
- **关键参数**:
  - `card1Year/Title/Subtitle` — 卡片1文字
  - `card2Year/Title/Subtitle` — 卡片2文字
  - `card1/2MediaSrc` — 卡片内图片
  - `card1/2BgSrc` — 卡片背景图
  - `card1/2LightOn/Off` — 高光亮起/熄灭时间（秒）
  - `card2Delay` — 卡片2延迟出现帧数
- **mediaFields**: `mainVideoSrc`, `bgVideoSrc`, `webcamSrc`, `card1MediaSrc`, `card1BgSrc`, `card2MediaSrc`, `card2BgSrc`

### 11. TripleCard — 三卡展示
- **视觉效果**: 三张卡片水平排列，箭头连接。卡片依次从左/下/右滑入。每张卡可独立控制高光时间。
- **适合脚本**: 展示三个阶段、三个时期、三步流程
- **关键参数**:
  - `card1/2/3Year/Title/Subtitle` — 三张卡片文字
  - `card1/2/3MediaSrc` — 卡片内图片
  - `card1/2/3BgSrc` — 卡片背景图
  - `card1/2/3LightOn/Off` — 高光时间（秒）
  - `card2Delay/card3Delay` — 延迟出现帧数
  - `cardWidth/Height/Gap` — 卡片尺寸和间距
- **mediaFields**: `mainVideoSrc`, `bgVideoSrc`, `webcamSrc`, `card1/2/3MediaSrc`, `card1/2/3BgSrc`

### 12. FlowCycle — 流程循环
- **视觉效果**: 左侧 2x2 网格4张卡片，箭头按顺序连接（下→右→上→右），最右侧是结果卡。卡片依次出现并高亮。
- **适合脚本**: 因果链条、恶性循环、流程图解
- **关键参数**:
  - `card1/2/3/4Label/Title/Subtitle` — 4张流程卡文字
  - `resultLabel/Title/Subtitle` — 结果卡文字
  - `card1/2/3/4Appear` — 出现时间（秒）
  - `card1/2/3/4LightOn/Off` — 高光时间（秒）
  - `resultAppear/LightOn/Off` — 结果卡时间
- **mediaFields**: `mainVideoSrc`, `bgVideoSrc`, `webcamSrc`

### 13. TopicTitle — 主题标题
- **视觉效果**: 居中的大字中文标题 + 上方英文副标题，左右两侧可放装饰图片（从底部滑入）
- **适合脚本**: 主题介绍、章节开头、概念引出
- **关键参数**:
  - `mainTitle` — 中文主标题（默认: "荷 兰 病"）
  - `topLabel` — 英文副标题（默认: "Dutch Disease"）
  - `mainTitleSize/LetterSpacing` — 字号和间距
  - `leftImageSrc/rightImageSrc` — 左右装饰图片
  - `leftImageWidth/rightImageWidth` — 图片宽度
  - `titleAppear/leftAppear/rightAppear` — 出现时间（秒）
- **mediaFields**: `mainVideoSrc`, `bgVideoSrc`, `leftImageSrc`, `rightImageSrc`

### 14. DualLabel — 双标签
- **视觉效果**: 两个概念卡片（带渐变背景），从左右滑入，轻微上下浮动。可独立控制高光。
- **适合脚本**: 对比两个概念词（如"汇率下跌" vs "物价上涨"）
- **关键参数**:
  - `card1Title/Subtitle` — 卡片1（默认: "汇率下跌" / "Exchange Rate Depreciation"）
  - `card2Title/Subtitle` — 卡片2（默认: "物价上涨" / "Inflation"）
  - `card1/2Gradient` — 卡片背景渐变 CSS
  - `card1/2PosX/PosY` — 卡片位置
  - `card1/2Appear` — 出现时间（秒）
  - `card1/2LightOn/Off` — 高光时间（秒）
- **mediaFields**: `mainVideoSrc`, `bgVideoSrc`

### 15. RapidMontage — 快剪蒙太奇
- **视觉效果**: 最多 10 张图片/视频快速切换，支持4种转场方式，每张自带 Ken Burns 缓慢缩放
- **适合脚本**: 快节奏展示多张图片、蒙太奇片段
- **关键参数**:
  - `transitionType` — 转场类型: cut(硬切) / zoom(缩放) / slide(滑动) / fade(淡入)
  - `transitionFrames` — 转场时长（帧）
  - `kenBurnsAmount` — Ken Burns 缩放量 (%)
  - `flashEnabled/flashColor` — 闪白效果（硬切模式自动禁用）
  - `clip1Src ~ clip10Src` — 10个片段素材
  - `clip1Duration ~ clip10Duration` — 每个片段时长（帧）
  - `playbackRate` — 播放速度
- **mediaFields**: `bgVideoSrc`, `clip1Src` ~ `clip10Src`

### 16. YearZoom — 年份缩放
- **视觉效果**: 超大年份数字从 800% 缩放到 100%，可选数字滚动（如 1990→1991→...→2000），发光效果，网格背景
- **适合脚本**: 年份过渡、时间跳转（"让我们回到1997年"）
- **关键参数**:
  - `yearStart/yearEnd` — 起止年份
  - `scaleStart/scaleEnd` — 缩放范围 (%)
  - `zoomDuration/zoomDelay` — 缩放动画参数
  - `rollDelay/rollDuration/rollDirection` — 数字滚动参数
  - `glowEnabled/glowColor/glowIntensity` — 发光效果
  - `gridEnabled/gridColor/gridSize` — 网格背景
- **mediaFields**: `mainVideoSrc`, `bgVideoSrc`

### 17. TableHighlight — 表格高亮
- **视觉效果**: 渲染 CSV 数据表格，行逐个入场，支持 5 个高亮区域在指定时间淡入覆盖指定行
- **适合脚本**: 展示排名数据、统计表格、财务数据
- **关键参数**:
  - `tableHeaders` — 表头（逗号分隔）
  - `tableData` — 数据（竖线分隔列，换行分隔行）
  - `columnWidths` — 列宽百分比（逗号分隔）
  - `tableWidth/PosX/PosY` — 表格位置大小
  - `headerBg/Color/FontSize` — 表头样式
  - `rowBg1/rowBg2` — 奇偶行背景色
  - `hl1~5RowStart/RowEnd/Time/Color` — 5个高亮区域配置
- **mediaFields**: `mainVideoSrc`, `bgVideoSrc`

---

## 通用功能（所有模板都支持）

| 功能 | 说明 |
|------|------|
| **背景系统** | 纯色 / 渐变 / 噪点动画 / 视频背景 |
| **视频滤镜** | 灰度、亮度、对比度、饱和度、色相旋转、复古 |
| **字幕叠加** | JSON 格式字幕，支持时间码、字号、颜色、背景色 |
| **播放速度** | 25% ~ 400% 可调 |
| **导出** | 服务端 Remotion 渲染输出 H.264 MP4 |

---

## 如何根据脚本选择模板

| 脚本内容 | 推荐模板 |
|---------|---------|
| 人物出镜口播 | `TalkingHead` |
| 标题/片头 | `CinematicTitle` 或 `TunnelTitle` 或 `TopicTitle` |
| 介绍人物/公司 | `DocProfile` |
| 展示截图/产品图 | `ImageShowcase` |
| 一边说一边演示 | `SplitScreen` |
| 历史老画面 | `VintageFilm` |
| 按年份讲历史 | `TimelineVideo` + `YearZoom` |
| 展示数字变化 | `AnimatedCounter` |
| 对比两个概念 | `CardCompare` 或 `DualLabel` |
| 展示三个阶段 | `TripleCard` |
| 因果流程图 | `FlowCycle` |
| 快节奏图片展示 | `RapidMontage` |
| 数据表格 | `TableHighlight` |
| 概念词引出 | `TopicTitle` 或 `DualLabel` |
| 年份跳转过渡 | `YearZoom` |
