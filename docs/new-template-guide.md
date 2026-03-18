# 新模板开发指南

## 给 Claude 的指令格式

当你要加新模板时，只需要提供：

```
新模板：[模板名称]
- 画面比例：9:16 / 16:9 / 1:1
- 布局描述：比如「全屏视频 + 底部文字条 + 右上角 logo」
- 哪些元素可调：比如「文字颜色、字体大小、logo 位置」
- 有没有需要新的渲染效果（现有共享组件不能覆盖的）
```

## 模板系统架构

### 文件结构

```
src/
  remotion/
    types.ts                    # TemplateDefinition 接口
    registry.ts                 # 模板注册表（所有模板 import 到这里）
    Root.tsx                    # 从 registry 动态生成 <Composition>
    components/                 # 共享 Remotion 渲染组件
      SmartVideo.tsx            # Video/OffthreadVideo 双模式切换
      BackgroundLayer.tsx       # 背景渲染（纯色/渐变/噪点动画/视频）
      NoiseBg.tsx               # 噪点动画背景（Perlin noise 点阵网格）
      SubtitleOverlay.tsx       # 字幕叠加层
      WebcamPiP.tsx             # 摄像头画中画窗口
      index.ts
    templates/
      your-template/
        YourTemplate.tsx
        index.ts

  components/
    editor/                     # 共享编辑器 UI 组件
      UploadBox.tsx             # 文件上传框（带缩略图预览）
      NumInput.tsx              # 数字输入框
      Slider.tsx                # 滑块
      SectionHeader.tsx         # 区块标题（带重置按钮）
      ColorPicker.tsx           # 颜色选择器
      SelectGrid.tsx            # 网格选择器
      TextInput.tsx             # 单行文字输入框
      TextArea.tsx              # 多行文字输入框
      TableEditorModal.tsx      # 表格编辑器弹窗（CRUD + Import Data）
      index.ts

app/
  (editor)/library/
    [templateId]/page.tsx       # 通用编辑器（由 EditorConfig 驱动）
  api/export/route.ts           # 模板无关导出 API（接受 templateId）
```

### 加新模板只需 3 步

#### 1. 创建模板组件

```
src/remotion/templates/your-template/
  YourTemplate.tsx    ← Remotion 组件，import 共享组件组合
  index.ts            ← export default TemplateDefinition
```

#### 2. 注册到 registry

```ts
// src/remotion/registry.ts
import yourTemplate from './templates/your-template';

export const registry: Record<string, TemplateDefinition> = {
  [talkingHead.id]: talkingHead,
  [yourTemplate.id]: yourTemplate,  // ← 加这一行
};
```

#### 3. 自动出现

注册后模板会自动出现在 `/library` 页面的对应分组中（由 `group` 字段决定）。

## 现有共享组件清单

### Remotion 渲染组件 (`src/remotion/components/`)

| 组件 | 用途 | Zod Schema |
|------|------|------------|
| `SmartVideo` | preview 用 Video，render 用 OffthreadVideo，支持 playbackRate | `speedSchema` |
| `VideoFilter` | 视频滤镜（去色/亮度/对比度/复古/色相/饱和度）| `videoFilterSchema` |
| `BackgroundLayer` | 纯色/渐变/噪点动画/视频背景 | `backgroundSchema` |
| `NoiseBg` | 3D Perlin 噪点网格动画（动态点阵背景）| `noiseSchema` |
| `SubtitleOverlay` | 字幕淡入淡出 | `subtitleSchema` |
| `WebcamPiP` | 画中画 + 入场动画（spring/fade/slide-up） | `webcamSchema` |
| `HalftoneOverlay` | 半调网点覆盖层 | `halftoneSchema` |
| `VignetteOverlay` | 上下暗角/雾气效果 | `vignetteSchema` |
| `FilmGrainOverlay` | 胶片颗粒/扫描线/灰尘 | `filmGrainSchema` |

### 编辑器 UI 组件 (`src/components/editor/`)

| 组件 | 用途 |
|------|------|
| `UploadBox` | 文件上传 + 视频缩略图预览 |
| `NumInput` | 数字输入（支持小数如 3.03） |
| `Slider` | 滑块（缩放、位置等） |
| `SectionHeader` | 区块标题 + 重置按钮 |
| `ColorPicker` | 颜色选择器 + hex 显示 |
| `SelectGrid` | 网格按钮选择器 |
| `TextInput` | 单行文字输入框 |
| `TextArea` | 多行文字输入框 |
| `TableEditorModal` | 表格编辑器弹窗（增删行列 + Import Data 导入 CSV/TSV） |

### EditorControl 支持的类型

`upload` | `slider` | `number` | `color` | `select` | `color-grid` | `gradient-picker` | `text` | `textarea` | `table-editor`

## 每个模板必须包含的标准功能

### 1. 背景系统（含 Noise Dot Grid）

**每个模板必须使用 `backgroundSchema` + `BackgroundLayer`**，这样用户可以选择 4 种背景模式：

| bgType | 效果 |
|--------|------|
| `color` | 纯色背景 |
| `gradient` | CSS 渐变背景 |
| `noise` | **Noise Dot Grid — 3D Perlin 噪点动态点阵** |
| `video` | 视频背景 |

#### 模板组件中的使用方式

```tsx
import {
  BackgroundLayer, backgroundSchema, getBackgroundStyle,
  SubtitleOverlay, subtitleSchema,
  SmartVideo, speedSchema,
  videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

export const mySchema = z.object({
  renderMode: z.enum(['preview', 'render']).default('preview'),
  ...speedSchema.shape,
  ...videoFilterSchema.shape,
  ...backgroundSchema.shape,    // ← 必须包含，提供 noise dot grid
  ...subtitleSchema.shape,       // ← 必须包含
  // 模板专属字段...
});

export const MyTemplate: React.FC<MyProps> = (props) => {
  const { bgType, bgColor, bgGradient, bgVideoSrc,
    bgNoiseSpeed, bgNoiseColor1, bgNoiseColor2, ... } = props;
  const {fps, width, height} = useVideoConfig();
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{...getBackgroundStyle(bgType, bgColor, bgGradient)}}>
      {/* 背景层 — 包含 noise dot grid */}
      <BackgroundLayer
        bgType={bgType} bgColor={bgColor} bgGradient={bgGradient} bgVideoSrc={bgVideoSrc}
        bgNoiseSpeed={bgNoiseSpeed} bgNoiseColor1={bgNoiseColor1} bgNoiseColor2={bgNoiseColor2}
        width={width} height={height} frame={frame}
        renderMode={renderMode} playbackRate={playbackRate}
      />

      {/* 模板内容... */}

      {/* 字幕层 */}
      <SubtitleOverlay ... />
    </AbsoluteFill>
  );
};
```

#### index.ts 中的 defaultProps 必须包含

```ts
defaultProps: {
  renderMode: 'preview',
  playbackRate: 100,
  ...videoFilterDefaults,
  bgType: 'color',              // 默认纯色
  bgColor: '#1a1a2e',
  bgGradient: 'linear-gradient(135deg, #1a1a2e, #16213e)',
  bgNoiseSpeed: 0.01,           // noise dot grid 速度
  bgNoiseColor1: '#1a1a2e',     // noise 背景色
  bgNoiseColor2: '#333',        // noise 点阵色
  bgVideoSrc: '',
  subtitles: [],
  subtitleFontSize: 48,
  subtitleColor: '#ffffff',
  subtitleBg: 'rgba(0,0,0,0)',
  // 模板专属 props...
},
```

### 2. 视频滤镜

每个模板需要在 editorConfig.tabs 中包含滤镜 tab：

```ts
{
  id: 'filter',
  label: '滤镜',
  icon: React.createElement('svg', ...),
  controls: videoFilterControls,
  resetDefaults: {...videoFilterDefaults},
},
```

### 3. 字幕系统

使用 `subtitleSchema` + `SubtitleOverlay` 组件。

### 4. 媒体字段

`mediaFields` 数组必须列出所有包含视频/图片 URL 的 prop key，用于上传和导出：

```ts
mediaFields: ['mainVideoSrc', 'bgVideoSrc'],
```

## Noise Dot Grid 编辑器控件

背景 tab 中 noise 相关控件会根据 `bgType` 自动显示/隐藏：

```ts
// 这些控件只在 bgType === 'noise' 时显示
{type: 'slider', propKey: 'bgNoiseSpeed', label: '噪点速度', min: 1, max: 50},
{type: 'color', propKey: 'bgNoiseColor1', label: '噪点背景色'},
{type: 'color', propKey: 'bgNoiseColor2', label: '噪点前景色'},
```

## Claude 的执行逻辑

| 情况 | 做什么 |
|------|--------|
| 只用现有组件（BackgroundLayer、SubtitleOverlay 等） | 直接 import 组合，**不动** `components/` |
| 需要新渲染效果（分屏、滚动字幕、转场等） | 先提取成新共享组件到 `components/`，再 import |
| 需要新编辑器控件类型 | 加到 `src/components/editor/` + 更新 `EditorControlType` |
| 需要完全自定义编辑器 | 用 `TemplateDefinition.editorComponent` 覆盖通用编辑器 |

## TemplateDefinition 接口参考

```ts
interface TemplateDefinition {
  id: string;                    // Remotion composition ID
  name: string;                  // 显示名称
  category: string;              // 分类
  group?: string;                // 分组 ID（同组模板显示在一起）
  tags: string[];                // 标签
  ratio: { width: number; height: number };
  fps: number;
  defaultDuration: number;       // 默认帧数
  schema: ZodObject;             // Zod schema
  component: React.FC;           // Remotion 组件
  defaultProps: object;          // 默认 props
  mediaFields: string[];         // 需要上传的 prop key
  editorConfig: EditorConfig;    // 驱动通用编辑器
  editorComponent?: React.ComponentType;  // 可选：自定义编辑器
  gradient?: string;             // Library 卡片渐变色
  accent?: string;               // Library 卡片强调色
  previewVideo?: string;         // Library 卡片预览视频
  durationFromClips?: {durationProp: string; mediaProp: string}[];  // 可选：根据片段时长计算总时长
}
```

## EditorConfig 标准结构

```ts
editorConfig: {
  tabs: [
    { id: 'media', label: '素材', controls: [upload fields, playbackRate] },
    { id: 'text', label: '文字', controls: [text/textarea fields] },
    { id: 'style', label: '风格', controls: [color/select fields] },
    // 背景 tab（如果模板需要用户切换背景类型）
    { id: 'bg', label: '背景', controls: [bgType select, bgColor, bgGradient, noise controls, bgVideoSrc] },
    // 滤镜 tab（必须）
    { id: 'filter', label: '滤镜', controls: videoFilterControls, resetDefaults: {...videoFilterDefaults} },
  ],
  panels: [
    // 右侧面板（可选）
  ],
}
```
