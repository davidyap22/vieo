# Subtitle Effect Template — Build Guide

> **Purpose**: 当需要创建新的字幕动画风格时，先读这个文件。所有 reusable 的组件、文件结构、接线方式都在这里。

---

## 1. 文件结构 Checklist

创建一个新字幕效果需要以下文件（以 Split Reveal 为参考）：

```
src/remotion/components/effects/<effect-name>.tsx    ← 核心动画组件
src/remotion/compositions/<Name>PreviewComposition.tsx ← Remotion 合成（包裹动画 + 音效）
app/(editor)/subtitle/design/<effect-name>/page.tsx  ← 设计编辑器页面
app/(editor)/subtitle/design/page.tsx                ← 更新 Hub 卡片
public/sfx/<sound>.mp3                               ← 音效文件（如需要）
```

---

## 2. Reusable Components（直接 import 用）

### 2.1 `LinePropertyEditor` — 单行属性编辑器

```
import {LinePropertyEditor, SliderRow, defaultLineProps} from '@/components/editor/LinePropertyEditor';
import type {LineProps} from '@/components/editor/LinePropertyEditor';
```

**提供的控件：**
- Text input（文字）
- Start / End frame（TimecodeInput，HH:MM:SS:FF 格式）
- Font family select（Inter / Noto Serif SC / Noto Sans SC / JetBrains Mono）
- Font size slider（20–200px）
- Bold / Italic toggle
- Color picker + hex input
- Letter spacing slider（-5–30px）
- Line height slider（0.8–3）
- Text align（L / C / R）
- Reset to defaults 按钮

**LineProps 接口：**
```ts
interface LineProps {
  text: string;
  startFrame: number;
  endFrame: number;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  fontStyle: 'normal' | 'italic';
  color: string;
  letterSpacing: number;
  lineHeight: number;
  textAlign: 'left' | 'center' | 'right';
}
```

**快速创建默认值：**
```ts
const DEFAULT_A = defaultLineProps({text: '你好', fontSize: 112, color: '#F0DFC0', startFrame: 0});
```

**文件**: `src/components/editor/LinePropertyEditor.tsx`

---

### 2.2 `TimecodeInput` — 时间码输入

```
import {TimecodeInput} from '@/components/editor/TimecodeInput';
```

把帧数转成 `HH:MM:SS:FF` 显示，用户编辑后自动转回帧数。

**文件**: `src/components/editor/TimecodeInput.tsx`

---

### 2.3 `SliderRow` — 通用滑块

```
import {SliderRow} from '@/components/editor/LinePropertyEditor';
```

```tsx
<SliderRow label="X" value={positionX} min={0} max={100} step={1} unit="%" onChange={setPositionX} />
```

---

### 2.4 `baseStyle()` — 字体共用样式

```
import {baseStyle} from '@/remotion/components/effects/shared';
```

处理 fontFamily 映射（key → CSS font stack）、strokeWidth、textShadow、letterSpacing 等。所有效果组件的文字样式都用这个。

**Font Map:**
| Key | CSS |
|---|---|
| `inter` | `"Inter", "Noto Sans SC", "PingFang SC", sans-serif` |
| `notoSerif` | `"Noto Serif SC", "STSong", serif` |
| `notoSans` | `"Noto Sans SC", "PingFang SC", sans-serif` |
| `mono` | `"JetBrains Mono", "SF Mono", monospace` |

**文件**: `src/remotion/components/effects/shared.ts`

---

### 2.5 `EffectProps` — 标准效果 Props

```
import type {EffectProps} from '@/remotion/components/effects/types';
```

```ts
interface EffectProps {
  text: string;
  fontSize: number;
  color: string;
  frame: number;
  startFrame: number;
  fps: number;
  strokeWidth?: number;
  strokeColor?: string;
  fontFamily?: string;
  fontWeight?: number;
  fontStyle?: 'normal' | 'italic';
  textDecoration?: 'none' | 'underline';
  letterSpacing?: number;
  textAlign?: 'left' | 'center' | 'right';
  shadowBlur?: number;
  shadowColor?: string;
}
```

---

## 3. 音效系统

### 可用音效
| 文件 | 路径 | 用途 |
|------|------|------|
| popup.mp3 | `public/sfx/popup.mp3` | 弹出/点击声（7.6KB，短促） |
| whoosh.mp3 | `public/sfx/whoosh.mp3` | 嗖嗖声/滑入声（79KB） |

### 添加音效的方式

```tsx
import {Audio, Sequence} from 'remotion';
import {staticFile} from 'remotion';

// 在 composition 的 return 里，和视觉 div 并列：
<Sequence from={startFrame}>
  <Audio src={staticFile('sfx/popup.mp3')} />
</Sequence>
```

### 音效时间微调
```tsx
// 提早 0.25 秒播放
<Sequence from={Math.max(0, startFrame - Math.round(fps * 0.25))}>

// 延迟 0.25 秒播放
<Sequence from={startFrame + Math.round(fps * 0.25)}>
```

### 添加新音效
1. 把音效文件放到 `public/sfx/` 下（用 ASCII 文件名）
2. 用 `staticFile('sfx/xxx.mp3')` 引用

---

## 4. Position 系统

### Composition 端实现

```tsx
// 从 styleA 读取全局位置
const posX = styleA?.positionX ?? 50;  // 0=最左 50=居中 100=最右
const posY = styleA?.positionY ?? 45;  // 0=最上 100=最下
const xShift = (posX - 50) * 2;       // 转换成 -100% ~ +100%

<div style={{
  position: 'absolute',
  left: 0, right: 0,
  top: `${posY}%`,
  transform: `translateY(-50%) translateX(${xShift}%)`,
  display: 'flex',
  justifyContent: 'center',
}}>
```

### 编辑器端

```tsx
const [positionX, setPositionX] = useState(50);
const [positionY, setPositionY] = useState(64);

// 传入 inputProps.styleA
styleA: { ...otherProps, positionX, positionY }

// UI 控件
<SliderRow label="X" value={positionX} min={0} max={100} step={1} unit="%" onChange={setPositionX} />
<SliderRow label="Y" value={positionY} min={0} max={100} step={1} unit="%" onChange={setPositionY} />
```

---

## 5. 动画常用模式

### Spring Physics（Remotion 弹簧）

```tsx
import {spring} from 'remotion';

const progress = spring({
  frame: frame - startFrame,
  fps,
  config: {damping: 14, stiffness: 80},  // 调节手感
});
```

常用配置：
- **柔和弹出**: `{damping: 14, stiffness: 80}` — A/B 展开
- **快速滑入**: `{damping: 14, stiffness: 90}` — C 滑入
- **弹跳感强**: `{damping: 10, stiffness: 120}`
- **缓慢优雅**: `{damping: 20, stiffness: 60}`

### Clip-path 展开

```tsx
// 从中间展开到两侧
const clipLeft = `inset(0 ${100 - progress * 100}% 0 0)`;   // A: 右边裁切
const clipRight = `inset(0 0 0 ${100 - progress * 100}%)`;   // B: 左边裁切

// 从上往下展开
const clipDown = `inset(0 0 ${100 - progress * 100}% 0)`;
```

### Opacity fade

```tsx
const opacity = spring({frame: frame - startFrame, fps, config: {damping: 20, stiffness: 80}});
```

### End frame（消失）

```tsx
if (endFrame !== undefined && frame >= endFrame) {
  opacity = 0; // 或做淡出动画
}
```

---

## 6. 设计编辑器页面模板

### 页面布局结构

```
┌─ Top bar (breadcrumb) ──────────────────────────────────┐
├─────────────────────────────────┬────────────────────────┤
│                                 │  Controls (w=340px)    │
│     @remotion/player            │  - 标题 + 描述         │
│     (live preview, loop)        │  - LinePropertyEditor  │
│                                 │  - LinePropertyEditor  │
│                                 │  - Position sliders    │
│                                 │                        │
└─────────────────────────────────┴────────────────────────┘
```

### 关键代码骨架

```tsx
'use client';

import {useState, useMemo, useCallback} from 'react';
import {Player} from '@remotion/player';
import Link from 'next/link';
import {MyComposition} from '@/remotion/compositions/MyComposition';
import {LinePropertyEditor, SliderRow, defaultLineProps} from '@/components/editor/LinePropertyEditor';
import type {LineProps} from '@/components/editor/LinePropertyEditor';

const FPS = 30;
const COMP_WIDTH = 1080;
const COMP_HEIGHT = 1920;
const DURATION_FRAMES = 120;  // 4 秒

// 每条线的默认值
const DEFAULT_A = defaultLineProps({text: '...', fontSize: 112, color: '#F0DFC0', startFrame: 0});

export default function MyEffectPage() {
  const [lineA, setLineA] = useState<LineProps>(() => ({...DEFAULT_A}));
  const [positionX, setPositionX] = useState(50);
  const [positionY, setPositionY] = useState(50);

  const inputProps = useMemo(() => ({
    text: lineA.text,
    fontSize: lineA.fontSize,
    // ... 映射到 composition props
    styleA: { ...lineA, positionX, positionY },
  }), [lineA, positionX, positionY]);

  return (
    <section className="h-screen pt-16 flex flex-col overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-2 border-b border-[var(--border-subtle)] shrink-0">
        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <Link href="/subtitle">Subtitle</Link>
          <span>/</span>
          <Link href="/subtitle/design">Effect Designer</Link>
          <span>/</span>
          <span className="text-[var(--text-primary)] font-medium">My Effect</span>
        </div>
      </div>

      <div className="flex-1 flex min-h-0">
        {/* Preview */}
        <div className="flex-1 flex flex-col bg-[#0a0a0f] min-w-0">
          <div className="flex-1 flex items-center justify-center p-3 min-h-0">
            <div className="w-full" style={{maxWidth: `calc((100vh - 260px) * ${COMP_WIDTH} / ${COMP_HEIGHT})`}}>
              <div className="overflow-hidden border border-[var(--border-subtle)] shadow-2xl rounded-2xl">
                <Player
                  component={MyComposition as never}
                  inputProps={inputProps as never}
                  durationInFrames={DURATION_FRAMES}
                  compositionWidth={COMP_WIDTH}
                  compositionHeight={COMP_HEIGHT}
                  fps={FPS}
                  style={{width: '100%', aspectRatio: `${COMP_WIDTH}/${COMP_HEIGHT}`}}
                  loop
                  autoPlay
                />
              </div>
            </div>
          </div>
        </div>

        {/* Controls panel */}
        <div className="w-[340px] shrink-0 bg-[var(--bg-card)] border-l border-[var(--border-subtle)] overflow-y-auto overflow-x-hidden">
          <div className="p-4 space-y-4">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">My Effect</h3>

            <LinePropertyEditor
              badge="A" label="Line 1"
              badgeClass="bg-[var(--accent-violet)]/20 text-[var(--accent-violet)]"
              line={lineA} defaults={DEFAULT_A} fps={FPS}
              onChange={setLineA}
            />

            {/* Position */}
            <div className="border-t border-[var(--border-subtle)]" />
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 space-y-3">
              <span className="text-[10px] font-semibold text-[var(--text-secondary)]">Position</span>
              <div className="flex gap-2">
                <div className="flex-1"><SliderRow label="X" value={positionX} min={0} max={100} step={1} unit="%" onChange={setPositionX} /></div>
                <div className="flex-1"><SliderRow label="Y" value={positionY} min={0} max={100} step={1} unit="%" onChange={setPositionY} /></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
```

---

## 7. Composition 模板

```tsx
import {AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {staticFile} from 'remotion';
import {MyEffect} from '@/remotion/components/effects/my-effect';

export interface MyPreviewProps {
  text: string;
  fontSize?: number;
  color?: string;
  startFrame?: number;
  endFrame?: number;
  styleA?: { positionX?: number; positionY?: number; /* ... */ };
}

export const MyPreviewComposition: React.FC<MyPreviewProps> = ({
  text,
  fontSize = 90,
  color = '#FFFFFF',
  startFrame = 0,
  endFrame,
  styleA,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const posX = styleA?.positionX ?? 50;
  const posY = styleA?.positionY ?? 50;
  const xShift = (posX - 50) * 2;

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <div style={{
        position: 'absolute', left: 0, right: 0,
        top: `${posY}%`,
        transform: `translateY(-50%) translateX(${xShift}%)`,
        display: 'flex', justifyContent: 'center',
      }}>
        <MyEffect text={text} fontSize={fontSize} color={color}
          frame={frame} startFrame={startFrame} endFrame={endFrame} fps={fps} />
      </div>

      {/* Sound effects */}
      <Sequence from={startFrame}>
        <Audio src={staticFile('sfx/popup.mp3')} />
      </Sequence>
    </AbsoluteFill>
  );
};
```

---

## 8. Effect Designer Hub 卡片注册

**文件**: `app/(editor)/subtitle/design/page.tsx`

添加新卡片到 `cards` 数组：

```ts
const cards = [
  // ...existing cards
  {
    id: 'my-effect',
    name: 'My Effect',
    href: '/subtitle/design/my-effect',
    gradient: 'from-rose-600/30 via-pink-500/20 to-fuchsia-600/30',  // 选一个渐变色
    description: '效果的一句话描述',
    count: '1 effect',
  },
];
```

**常用渐变色:**
- 紫色系: `from-violet-600/30 via-indigo-500/20 to-purple-600/30`
- 橙黄系: `from-amber-600/30 via-yellow-500/20 to-lime-600/30`
- 粉红系: `from-rose-600/30 via-pink-500/20 to-fuchsia-600/30`
- 青蓝系: `from-cyan-600/30 via-blue-500/20 to-indigo-600/30`
- 绿色系: `from-emerald-600/30 via-teal-500/20 to-cyan-500/30`

---

## 9. CSS 变量参考（Design System）

```
--bg-primary, --bg-secondary, --bg-card
--text-primary, --text-secondary, --text-muted
--border-subtle
--accent-violet, --accent-blue, --accent-cyan
```

Badge 颜色模式：
```
A: bg-[var(--accent-violet)]/20 text-[var(--accent-violet)]
B: bg-[var(--accent-blue)]/20 text-[var(--accent-blue)]
C: bg-[var(--accent-cyan)]/20 text-[var(--accent-cyan)]
```

---

## 10. 完整创建流程

1. **设计动画** → 写 `src/remotion/components/effects/<name>.tsx`
   - 用 `spring()` 做动画
   - 用 `baseStyle()` 处理字体
   - 接收 `frame`, `startFrame`, `endFrame`, `fps` 控制时间

2. **包装 Composition** → 写 `src/remotion/compositions/<Name>PreviewComposition.tsx`
   - 包裹动画组件
   - 加 Position 系统
   - 加 `<Sequence><Audio>` 音效

3. **创建编辑器页面** → 写 `app/(editor)/subtitle/design/<name>/page.tsx`
   - 用 `@remotion/player` 实时预览
   - 用 `LinePropertyEditor` 做控件
   - 用 `SliderRow` 做 Position

4. **注册到 Hub** → 编辑 `app/(editor)/subtitle/design/page.tsx`
   - 在 `cards` 数组添加新卡片

5. **音效**（可选）→ 放 `public/sfx/` + `<Sequence><Audio>`

6. **验证** → `npx tsc --noEmit` + 浏览器预览
