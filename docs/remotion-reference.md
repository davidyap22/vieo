# Remotion API Reference

Comprehensive reference for building video templates with Remotion. Extracted from official documentation.

---

## Table of Contents

1. [The Fundamentals](#the-fundamentals)
2. [Animating Properties](#animating-properties)
3. [useCurrentFrame](#usecurrentframe)
4. [interpolate](#interpolate)
5. [spring](#spring)
6. [Easing](#easing)
7. [Sequence](#sequence)
8. [Series](#series)
9. [Loop](#loop)
10. [Composition](#composition)
11. [AbsoluteFill](#absolutefill)
12. [Img](#img)
13. [Video (Html5Video & OffthreadVideo)](#video)
14. [Audio](#audio)
15. [Player](#player)
16. [Transitions (TransitionSeries)](#transitions)
17. [Layout Utils (measureText)](#layout-utils)
18. [Noise](#noise)
19. [Media Utils (Audio Visualization)](#media-utils)

---

## The Fundamentals

### Core Component Pattern

Every Remotion video is a React component. Use `useCurrentFrame()` to drive animation and `useVideoConfig()` to read composition metadata.

```tsx
import { AbsoluteFill, useCurrentFrame } from "remotion";

export const MyComposition = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        fontSize: 100,
        backgroundColor: "white",
      }}
    >
      The current frame is {frame}.
    </AbsoluteFill>
  );
};
```

### useVideoConfig

```tsx
import {AbsoluteFill, useVideoConfig} from 'remotion';

export const MyComposition = () => {
  const {fps, durationInFrames, width, height} = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: 60,
        backgroundColor: 'white',
      }}
    >
      This {width}x{height}px video is {durationInFrames / fps} seconds long.
    </AbsoluteFill>
  );
};
```

### Registering Compositions

```tsx
import {Composition} from 'remotion';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MyComposition"
      durationInFrames={150}
      fps={30}
      width={1920}
      height={1080}
      component={MyComposition}
    />
  );
};
```

**Key facts:**
- First frame is `0`, last frame is `durationInFrames - 1`
- Register multiple compositions in `src/Root.tsx` using React Fragments: `<><Composition/><Composition/></>`
- Video properties: width, height (pixels), durationInFrames, fps

---

## Animating Properties

Animation works by changing properties over time using `useCurrentFrame()`.

### Basic Fade-In (Manual)

```tsx
import { AbsoluteFill, useCurrentFrame } from "remotion";

export const FadeIn = () => {
  const frame = useCurrentFrame();
  const opacity = Math.min(1, frame / 60);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "white",
        fontSize: 80,
      }}
    >
      <div style={{ opacity: opacity }}>Hello World!</div>
    </AbsoluteFill>
  );
};
```

### Using interpolate()

```tsx
import { useCurrentFrame, interpolate } from "remotion";

const frame = useCurrentFrame();
const opacity = interpolate(frame, [0, 60], [0, 1], {
  extrapolateRight: "clamp",
});
```

### Using spring()

```tsx
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

export const MyVideo = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ fps, frame });

  return (
    <div style={{ flex: 1, textAlign: "center", fontSize: "7em" }}>
      <div style={{ transform: `scale(${scale})` }}>Hello World!</div>
    </div>
  );
};
```

**Best Practice:** Always animate using `useCurrentFrame()`. Avoid CSS transitions and other non-frame-driven animations -- they cause flickering during rendering.

---

## useCurrentFrame

Returns the current frame number (0-indexed). Inside a `<Sequence>`, returns the frame **relative** to that sequence's start.

### Basic Usage with Sequence

```tsx
import {Sequence, useCurrentFrame} from 'remotion';

const Title = () => {
  const frame = useCurrentFrame(); // 25
  return <div>{frame}</div>;
};

const Subtitle = () => {
  const frame = useCurrentFrame(); // 15
  return <div>{frame}</div>;
};

const MyVideo = () => {
  const frame = useCurrentFrame(); // 25
  return (
    <div>
      <Title />
      <Sequence from={10}>
        <Subtitle />
      </Sequence>
    </div>
  );
};
```

### Accessing Absolute Frame Inside Sequence

Pass the absolute frame as a prop from the parent:

```tsx
import {Sequence, useCurrentFrame} from 'remotion';

const Subtitle: React.FC<{absoluteFrame: number}> = ({absoluteFrame}) => {
  console.log(useCurrentFrame()); // 15 (relative)
  console.log(absoluteFrame); // 25 (absolute)
  return null;
};

const MyVideo = () => {
  const frame = useCurrentFrame(); // 25
  return (
    <Sequence from={10}>
      <Subtitle absoluteFrame={frame} />
    </Sequence>
  );
};
```

---

## interpolate

Maps an input value from one range to another. The core animation utility.

### Signature

```ts
interpolate(
  inputValue: number,
  inputRange: number[],
  outputRange: number[],
  options?: {
    easing?: (t: number) => number;
    extrapolateLeft?: 'extend' | 'clamp' | 'wrap' | 'identity';
    extrapolateRight?: 'extend' | 'clamp' | 'wrap' | 'identity';
  }
): number
```

### Basic Fade-In

```ts
import {interpolate, useCurrentFrame} from 'remotion';

const frame = useCurrentFrame(); // 10
const opacity = interpolate(frame, [0, 20], [0, 1]); // 0.5
```

### Fade In and Out

```ts
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

const frame = useCurrentFrame();
const {durationInFrames} = useVideoConfig();
const opacity = interpolate(
  frame,
  [0, 20, durationInFrames - 20, durationInFrames],
  [0, 1, 1, 0],
);
```

### Spring as Driver for interpolate

```ts
import {useCurrentFrame, interpolate, spring, useVideoConfig} from 'remotion';

const frame = useCurrentFrame();
const {fps} = useVideoConfig();
const driver = spring({frame, fps});
const marginLeft = interpolate(driver, [0, 1], [0, 200]);
```

### Clamping

```ts
const scale = interpolate(frame, [0, 20], [0, 1], {
  extrapolateRight: 'clamp',
});
```

### Easing with Bezier

```ts
interpolate(frame, [0, 100], [0, 1], {
  easing: Easing.bezier(0.8, 0.22, 0.96, 0.65),
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
});
```

### Options

| Option | Default | Values |
|--------|---------|--------|
| `extrapolateLeft` | `extend` | `extend`, `clamp`, `wrap`, `identity` |
| `extrapolateRight` | `extend` | `extend`, `clamp`, `wrap`, `identity` |
| `easing` | `(x) => x` (linear) | Any easing function |

### Type Exports (v3.3.77+)

```ts
import {ExtrapolateType, InterpolateOptions} from 'remotion';
```

---

## spring

Physics-based animation primitive for bouncy, natural-feeling motion.

### Basic Usage

```tsx
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';

const frame = useCurrentFrame();
const {fps} = useVideoConfig();

const value = spring({
  frame,
  fps,
  config: {
    stiffness: 100,
  },
});
```

### Required Parameters

| Parameter | Description |
|-----------|-------------|
| `frame` | Current time value; typically `useCurrentFrame()`. Delay by passing `frame - 20` |
| `fps` | Frames per second from `useVideoConfig()` |

### Optional Parameters

| Parameter | Default | Purpose |
|-----------|---------|---------|
| `from` | `0` | Initial animation value |
| `to` | `1` | End value (may overshoot before bouncing back) |
| `reverse` | `false` | Play animation backwards |
| `durationInFrames` | -- | Stretches curve to exact length |
| `durationRestThreshold` | -- | Proximity to end for completion (e.g., `0.001` = 99.9%) |
| `delay` | -- | Frames to wait before starting |

### Config Object

| Property | Default | Description |
|----------|---------|-------------|
| `mass` | `1` | Lower values = faster animation |
| `damping` | `10` | Deceleration strength; increase to remove bounce |
| `stiffness` | `100` | Bounciness coefficient |
| `overshootClamping` | `false` | Prevents overshooting target |

### With Duration

```tsx
const value = spring({
  frame,
  fps,
  config: { stiffness: 100 },
  durationInFrames: 40,
});
```

### Operation Order

1. Duration stretching (if specified)
2. Reversal (if enabled)
3. Delay application (if specified)

**Tips:**
- To disable bounce, increase the `damping` parameter
- To delay, either use `delay` param or pass `frame - N`

---

## Easing

Timing functions for `interpolate()`. See visualizations at https://easings.net/

### Full Example

```tsx
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Easing, interpolate } from "remotion";

const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const interpolated = interpolate(frame, [0, 100], [0, 1], {
    easing: Easing.bezier(0.8, 0.22, 0.96, 0.65),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        transform: `scale(${interpolated})`,
        backgroundColor: "red",
      }}
    />
  );
};
```

### Available Functions

**Standard curves:**
- `Easing.linear(t)` -- Linear
- `Easing.quad(t)` -- Quadratic: `t * t`
- `Easing.cubic(t)` -- Cubic: `t * t * t`
- `Easing.poly(n)` -- Power function (nth degree)
- `Easing.sin(t)` -- Sinusoidal
- `Easing.circle(t)` -- Circular
- `Easing.exp(t)` -- Exponential

**Predefined animations:**
- `Easing.ease(t)` -- Basic inertial interaction
- `Easing.elastic(bounciness)` -- Spring-like oscillation
- `Easing.back(s)` -- Slight backward motion before forward
- `Easing.bounce(t)` -- Bouncing effect

**Bezier:**
- `Easing.bezier(x1, y1, x2, y2)` -- Cubic bezier curve

**Modifiers (wrap any easing):**
- `Easing.in(easing)` -- Forward (ease-in)
- `Easing.out(easing)` -- Backward (ease-out)
- `Easing.inOut(easing)` -- Symmetrical

**Stepping:**
- `Easing.step0(n)` -- Returns 1 for positive values
- `Easing.step1(n)` -- Returns 1 if n >= 1

### Usage

```ts
interpolate(0.5, [0, 1], [0, 1], {
  easing: Easing.bounce,
});
```

---

## Sequence

Time-shifts display of components. All children calling `useCurrentFrame()` receive a frame value shifted by `from`.

### Basic Usage

```tsx
import {Sequence} from 'remotion';

const MyTrailer = () => {
  return (
    <>
      <Sequence durationInFrames={30}>
        <Intro />
      </Sequence>
      <Sequence from={30} durationInFrames={30}>
        <Clip />
      </Sequence>
      <Sequence from={60}>
        <Outro />
      </Sequence>
    </>
  );
};
```

### Props

| Prop | Type | Default | Purpose |
|------|------|---------|---------|
| `from` | number | `0` | Frame where children start |
| `durationInFrames` | number | `Infinity` | How many frames to display |
| `layout` | `"absolute-fill"` \| `"none"` | `"absolute-fill"` | Container positioning |
| `name` | string | -- | Timeline label in Remotion Studio |
| `style` | CSSProperties | -- | CSS styles for container |
| `className` | string | -- | CSS class |
| `premountFor` | number | -- | Premount frames before display (v4.0.140+) |
| `postmountFor` | number | -- | Keep mounted after sequence ends |
| `showInTimeline` | boolean | -- | Show in Studio timeline |

### Common Patterns

```tsx
// Delay content by 30 frames
<Sequence from={30}><Component /></Sequence>

// Trim end at 45 frames
<Sequence durationInFrames={45}><Component /></Sequence>

// Trim start (skip first 15 frames of component)
<Sequence from={-15}><Component /></Sequence>

// Combine trim start + delay
<Sequence from={30}>
  <Sequence from={-15}>
    <Component />
  </Sequence>
</Sequence>
```

**Key behaviors:**
- Children wrapped in `<AbsoluteFill>` by default
- Sequences cascade -- nested `from` values add up
- Use `layout="none"` inside Three.js `<ThreeCanvas>`

---

## Series

Sequences scenes to play one after another, automatically calculating `from` values.

### Basic Usage

```tsx
import {Series} from 'remotion';

export const Example: React.FC = () => {
  return (
    <Series>
      <Series.Sequence durationInFrames={40}>
        <Square color={'#3498db'} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={20}>
        <Square color={'#5ff332'} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={70}>
        <Square color={'#fdc321'} />
      </Series.Sequence>
    </Series>
  );
};
```

### Series.Sequence Props

| Prop | Type | Details |
|------|------|---------|
| `durationInFrames` | number | Display length; only last sequence allows `Infinity` |
| `offset` | number | Positive delays; negative overlaps with previous |
| `layout` | `"absolute-fill"` \| `"none"` | Default: `"absolute-fill"` |
| `style` | CSSProperties | Requires layout other than `"none"` (v3.3.4+) |
| `className` | string | Requires layout other than `"none"` (v3.3.45+) |
| `premountFor` | number | Premount frames before display (v4.0.140+) |
| `ref` | React.Ref | HTML div reference (v3.3.4+) |

### With Refs

```tsx
import React, {useRef} from 'react';
import {Series} from 'remotion';

export const Example: React.FC = () => {
  const first = useRef<HTMLDivElement>(null);
  const second = useRef<HTMLDivElement>(null);

  return (
    <Series>
      <Series.Sequence durationInFrames={40} ref={first}>
        <Square color={'#3498db'} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={20} ref={second}>
        <Square color={'#5ff332'} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={70}>
        <Square color={'#fdc321'} />
      </Series.Sequence>
    </Series>
  );
};
```

---

## Loop

Repeats animations for a specified number of iterations.

### Basic Continuous Loop

```tsx
const MyComp = () => {
  return (
    <Loop durationInFrames={50}>
      <BlueSquare />
    </Loop>
  );
};
```

### Fixed Count Loop

```tsx
const MyComp = () => {
  return (
    <Loop durationInFrames={50} times={2}>
      <BlueSquare />
    </Loop>
  );
};
```

### Nested Loops

```tsx
const MyComp = () => {
  return (
    <Loop durationInFrames={75}>
      <Loop durationInFrames={30}>
        <BlueSquare />
      </Loop>
    </Loop>
  );
};
```

### Props

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `durationInFrames` | number | Required | Frames per loop iteration |
| `times` | number | `Infinity` | Number of repetitions |
| `layout` | `"absolute-fill"` \| `"none"` | `"absolute-fill"` | Container positioning |
| `style` | CSSProperties | -- | Only valid with `layout="absolute-fill"` |

### Loop.useLoop() Hook (v4.0.142+)

```tsx
const Child = () => {
  const loop = Loop.useLoop();
  // Returns: { durationInFrames: number; iteration: number } | null

  if (loop === null) return null;

  return <div>Iteration: {loop.iteration}</div>;
};
```

---

## Composition

Registers videos for rendering and the development sidebar.

### Basic Setup

```tsx
import {Composition} from 'remotion';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        component={Component}
        durationInFrames={300}
        width={1080}
        height={1080}
        fps={30}
        id="test-render"
        defaultProps={{}}
      />
    </>
  );
};
```

### Lazy Loading

```tsx
<Composition
  id="my-comp"
  lazyComponent={() => import('./LazyComponent')}
  width={1080}
  height={1080}
  fps={30}
  durationInFrames={3 * 30}
/>
```

### Organizing with Folders

```tsx
import {Composition, Folder} from 'remotion';

export const Video = () => {
  return (
    <>
      <Folder name="Visuals">
        <Composition
          id="CompInFolder"
          durationInFrames={100}
          fps={30}
          width={1080}
          height={1080}
          component={Component}
        />
      </Folder>
      <Composition
        id="CompOutsideFolder"
        durationInFrames={100}
        fps={30}
        width={1080}
        height={1080}
        component={Component}
      />
    </>
  );
};
```

### Required Props

| Prop | Type | Description |
|------|------|-------------|
| `id` | string | Unique identifier (letters, numbers, hyphens) |
| `fps` | number | Frame rate |
| `durationInFrames` | number | Total frames |
| `width` | number | Width in pixels |
| `height` | number | Height in pixels |
| `component` or `lazyComponent` | React.FC or `() => import()` | Component to render |

### Optional Props

| Prop | Description |
|------|-------------|
| `defaultProps` | Initial component properties (visual editor compatible) |
| `calculateMetadata` | Dynamic metadata computation |
| `schema` | Zod validation schema for visual editing |

**Best Practices:**
- Props must contain only pure JSON-serializable values (Date, Map, Set, staticFile() also supported)
- Use `lazyComponent` for faster startup (requires default exports)
- Type props with `type`, not `interface`, for type safety with `defaultProps`
- Avoid passing huge objects to `defaultProps` for performance

---

## AbsoluteFill

Helper component providing an absolutely positioned div with flexbox layout. Ideal for layering content.

### Applied CSS

```ts
const style: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
};
```

### Layering Content

```tsx
import {AbsoluteFill, OffthreadVideo} from 'remotion';

const MyComp = () => {
  return (
    <AbsoluteFill>
      <AbsoluteFill>
        <OffthreadVideo src="https://example.com/video.mp4" />
      </AbsoluteFill>
      <AbsoluteFill>
        <h1>This text is written on top!</h1>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
```

**Key:** Later-rendered layers appear on top (standard HTML rendering order).

### Using Refs (v3.2.13+)

```tsx
import {useRef} from 'react';
import {AbsoluteFill} from 'remotion';

const MyComp = () => {
  const ref = useRef<HTMLDivElement>(null);
  return <AbsoluteFill ref={ref}>{content}</AbsoluteFill>;
};
```

### TailwindCSS Support (v4.0.249+)

Detects conflicting Tailwind classes and disables conflicting inline styles:

```tsx
<AbsoluteFill className="flex flex-row" />
```

---

## Img

Ensures images load before frame rendering, preventing flickers.

### Local Image

```tsx
import {AbsoluteFill, Img, staticFile} from 'remotion';

export const MyComp: React.FC = () => {
  return (
    <AbsoluteFill>
      <Img src={staticFile('hi.png')} />
    </AbsoluteFill>
  );
};
```

### Remote Image

```tsx
import {AbsoluteFill, Img} from 'remotion';

export const MyComp: React.FC = () => {
  return (
    <AbsoluteFill>
      <Img src={'https://picsum.photos/200/300'} />
    </AbsoluteFill>
  );
};
```

### Error Handling

```tsx
import {AbsoluteFill, Img, staticFile} from 'remotion';

export const MyComp: React.FC = () => {
  return (
    <AbsoluteFill>
      <Img
        src={staticFile('hi.png')}
        onError={(event) => {
          // Handle image loading error here
        }}
      />
    </AbsoluteFill>
  );
};
```

### Props

| Prop | Type | Details |
|------|------|---------|
| `src` | string | Via `staticFile()` or remote URL |
| `onError` | callback | Handle load failures |
| `maxRetries` | number | Default: `2` (v3.3.82+); exponential backoff |
| `pauseWhenLoading` | boolean | Pause Player during load (v4.0.111+) |
| `delayRenderTimeoutInMilliseconds` | number | Customize timeout (v4.0.140+) |
| `delayRenderRetries` | number | Customize retries (v4.0.140+) |

**Notes:**
- If error occurs, component must be unmounted or `src` replaced, otherwise render times out
- GIFs require `@remotion/gif` package
- Max resolution: 539 megapixels (Chrome limitation)
- Inherits standard HTML `<img>` props

---

## Video

### OffthreadVideo (Recommended for Rendering)

Extracts exact frames using FFmpeg during rendering. Displays via `<Img>` tag.

```tsx
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';

export const MyVideo = () => {
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile('video.webm')} />
    </AbsoluteFill>
  );
};
```

#### Key Props

| Prop | Type | Description |
|------|------|-------------|
| `src` | string | URL or `staticFile()` reference |
| `trimBefore` | number | Frames to remove from start |
| `trimAfter` | number | Frames to remove from end |
| `transparent` | boolean | Extract as PNG for transparency (slower) |
| `volume` | number \| `(f) => number` | Volume control |
| `playbackRate` | number | Speed (0.5 = half, 2 = double) |
| `muted` | boolean | Drop audio track |
| `toneMapped` | boolean | HDR color adjustment (default: true) |
| `toneFrequency` | number | Pitch adjust (0.01-2, rendering only) |
| `style` | CSSProperties | HTML element styles |
| `name` | string | Timeline label |
| `onError` | function | Error handler |

#### Dynamic Volume

```tsx
<OffthreadVideo
  volume={(f) => interpolate(f, [0, 100], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  })}
  src={staticFile('video.webm')}
/>
```

#### Trimming

```tsx
<OffthreadVideo
  src={staticFile('video.webm')}
  trimBefore={60}
  trimAfter={120}
/>
```

**Supported codecs:** H.264, H.265, VP8, VP9, AV1, ProRes

### Html5Video (For Preview/Player)

Wraps native `<video>` element, synced to Remotion timeline.

```tsx
import {AbsoluteFill, staticFile, Html5Video} from 'remotion';

export const MyComposition = () => {
  return (
    <AbsoluteFill>
      <Html5Video src={staticFile('video.webm')} />
    </AbsoluteFill>
  );
};
```

#### Additional Props (beyond OffthreadVideo)

| Prop | Type | Description |
|------|------|-------------|
| `loop` | boolean | Loop indefinitely |
| `acceptableTimeShiftInSeconds` | number | Sync threshold (default: 0.45) |
| `pauseWhenBuffering` | boolean | Native buffering state |
| `crossOrigin` | string | CORS attribute |

#### Volume Examples

```tsx
// Static
<Html5Video volume={0.5} src={staticFile('video.webm')} />

// Dynamic ramp-up
<Html5Video
  volume={(f) => interpolate(f, [0, 100], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  })}
  src={staticFile('video.webm')}
/>
```

#### Playback Speed

```tsx
<Html5Video playbackRate={2} src={staticFile('video.webm')} />
```

**Important notes:**
- Reverse playback is NOT supported
- When video ends without `loop`, last frame remains visible
- Not supported in client-side rendering; use `@remotion/media` instead

---

## Audio

### Html5Audio

```tsx
import {AbsoluteFill, Html5Audio, staticFile} from 'remotion';

export const MyVideo = () => {
  return (
    <AbsoluteFill>
      <Html5Audio src={staticFile('audio.mp3')} />
    </AbsoluteFill>
  );
};
```

### Volume Control

```tsx
// Static volume
<Html5Audio volume={0.5} src={staticFile('background.mp3')} />

// Dynamic volume ramp
<Html5Audio
  volume={(f) => interpolate(f, [0, 30], [0, 1], {extrapolateLeft: 'clamp'})}
  src={staticFile('voice.mp3')}
/>
```

### Trimming

```tsx
<Html5Audio src={staticFile('audio.mp3')} trimBefore={60} trimAfter={120} />
```

At 30 fps, this plays from 2s to 4s of the audio file.

### Playback Rate

```tsx
<Html5Audio src={staticFile('audio.mp3')} playbackRate={2} />
```

### Conditional Muting

```tsx
<Html5Audio src={staticFile('audio.mp3')} muted={frame < 30} />
```

### Looping

```tsx
<Html5Audio loop src={staticFile('audio.mp3')} />
```

### Props

| Prop | Type | Notes |
|------|------|-------|
| `src` | string | Use `staticFile()` for local files |
| `volume` | number \| `(frame) => number` | Range 0-1; iOS Safari always 1 |
| `playbackRate` | number | Default: 1; Chrome: 0.0625-16 |
| `muted` | boolean | Can vary per frame |
| `trimBefore` / `trimAfter` | number | Frame counts |
| `loop` | boolean | Loops audio playback |
| `toneFrequency` | number | 0.01-2; rendering only |
| `name` | string | Timeline label |
| `crossOrigin` | `"anonymous"` \| `"use-credentials"` | CORS |
| `loopVolumeCurveBehavior` | `"repeat"` \| `"extend"` | Frame behavior when looping |

---

## Player

Embed Remotion videos in React apps using `@remotion/player`.

### Basic Usage

```tsx
import {Player} from '@remotion/player';
import {MyVideo} from './remotion/MyVideo';

export const App: React.FC = () => {
  return (
    <Player
      component={MyVideo}
      durationInFrames={120}
      compositionWidth={1920}
      compositionHeight={1080}
      fps={30}
    />
  );
};
```

### Required Props

| Prop | Type | Description |
|------|------|-------------|
| `component` or `lazyComponent` | React.FC | Component (NOT wrapped in `<Composition>`) |
| `durationInFrames` | number | Video length in frames |
| `fps` | number | Frame rate |
| `compositionWidth` | number | Output width |
| `compositionHeight` | number | Output height |

### Playback Props

| Prop | Default | Description |
|------|---------|-------------|
| `autoPlay` | `false` | Start immediately |
| `loop` | `false` | Restart when ended |
| `playbackRate` | `1` | Speed (-4 to 4, excluding 0) |
| `initialFrame` | `0` | Starting frame |
| `controls` | `false` | Show seek bar and play/pause |
| `clickToPlay` | `true` (if controls) | Click to play/pause |
| `spaceKeyToPlayOrPause` | `true` | Space key control |
| `initiallyMuted` | `false` | Start muted |

### Style Props

| Prop | Description |
|------|-------------|
| `style` | Inline CSS for container |
| `className` | CSS class |
| `overflowVisible` | Render outside canvas bounds |

### Playback Bounds

| Prop | Default | Description |
|------|---------|-------------|
| `inFrame` | `null` | Earliest playable frame |
| `outFrame` | `null` | Latest playable frame |
| `moveToBeginningWhenEnded` | `true` | Return to start |

### PlayerRef Methods

```tsx
const playerRef = useRef<PlayerRef>(null);

// Playback
playerRef.current.play();
playerRef.current.pause();
playerRef.current.toggle();
playerRef.current.pauseAndReturnToPlayStart();
playerRef.current.seekTo(frame);

// Status
playerRef.current.getCurrentFrame();
playerRef.current.isPlaying();

// Audio
playerRef.current.mute();
playerRef.current.unmute();
playerRef.current.isMuted();
playerRef.current.setVolume(0.5); // 0-1
playerRef.current.getVolume();

// Fullscreen
playerRef.current.requestFullscreen();
playerRef.current.exitFullscreen();
playerRef.current.isFullscreen();

// Utility
playerRef.current.getContainerNode();
playerRef.current.getScale();
```

### Event Listeners

Attach via `playerRef.current.addEventListener()`:

| Event | Description |
|-------|-------------|
| `play` | Playback started/resumed |
| `pause` | Playback paused or ended |
| `ended` | Video finished (loop disabled) |
| `seeked` | Position changed |
| `timeupdate` | Periodic updates (~250ms) |
| `frameupdate` | Every frame change |
| `ratechange` | Speed changed |
| `volumechange` | Volume adjusted |
| `mutechange` | Mute toggled |
| `fullscreenchange` | Fullscreen changed |
| `error` | Exception in component |
| `waiting` | Entered buffering |
| `resume` | Exited buffering |

### Custom Render Callbacks

```tsx
renderPlayPauseButton={({playing, isBuffering}) => {...}}
renderFullscreenButton={({isFullscreen}) => {...}}
renderMuteButton={({muted, volume}) => {...}}
```

### Error Handling

```tsx
const errorFallback = ({error}) => (
  <div>Error: {error.message}</div>
);

<Player errorFallback={errorFallback} {...props} />
```

---

## Transitions

### TransitionSeries (v4.0.53+)

Works like `<Series>` but enables transitions between sequences.

```bash
npm i @remotion/transitions
```

### Child Types

1. **`<TransitionSeries.Sequence>`** -- Same props as `<Sequence>` (durationInFrames, name, className, style, layout, premountFor, postmountFor)

2. **`<TransitionSeries.Transition>`** -- Animates between adjacent sequences
   - `timing`: TransitionTiming (required)
   - `presentation`: TransitionPresentation (defaults to `slide()`)

3. **`<TransitionSeries.Overlay>`** (v4.0.415+) -- Renders at cut points without affecting timing
   - `durationInFrames`: positive integer (required)
   - `offset`: integer, default `0`

### Duration Calculation

For sequences of 40 and 60 frames with a 30-frame transition:
**Total = 40 + 60 - 30 = 70 frames**

Overlays do NOT reduce total duration.

### Rules

- Transitions cannot exceed adjacent sequence duration
- No adjacent transitions
- No adjacent overlays
- Transitions and overlays cannot be adjacent
- At least one sequence must flank each transition/overlay

---

## Layout Utils

### measureText()

Determines text dimensions for layout calculations. **Browser-only** (not Node.js/Bun).

```tsx
import {measureText} from '@remotion/layout-utils';

const text = 'remotion';
const fontFamily = 'Arial';
const fontWeight = '500';
const fontSize = 12;
const letterSpacing = '1px';

measureText({
  text,
  fontFamily,
  fontWeight,
  fontSize,
  letterSpacing,
}); // { height: 14, width: 20 }
```

### Parameters

| Parameter | Type | Details |
|-----------|------|---------|
| `text` | string | Text to measure |
| `fontFamily` | string | CSS font-family |
| `fontSize` | number \| string | CSS font-size |
| `fontWeight` | string | CSS font-weight |
| `letterSpacing` | string | CSS letter-spacing |
| `fontVariantNumeric` | string | CSS font-variant-numeric (v4.0.57+) |
| `textTransform` | string | CSS text-transform (v4.0.140+) |
| `validateFontIsLoaded` | boolean | Throws if fallback detected (v4.0.136+) |
| `additionalStyles` | object | Extra CSS properties (v4.0.140+) |

### Return Value

`{ height: number, width: number }`

**Note:** Results are cached -- duplicate inputs return cached results without recalculation.

---

## Noise

Deterministic noise generation for procedural animations. Install: `npm i @remotion/noise`

### noise2D()

```tsx
import { noise2D } from "@remotion/noise";

const x = 32;
const y = 40;
console.log(noise2D("my-seed", x, y));
// Returns a number in [-1, 1]
```

**Signature:** `noise2D(seed: string | number, x: number, y: number): number`

### noise3D()

```tsx
import { noise3D } from "@remotion/noise";

const x = 32;
const y = 40;
const z = 50;
console.log(noise3D("my-seed", x, y, z));
// Returns a number in [-1, 1]
```

**Signature:** `noise3D(seed: string | number, x: number, y: number, z: number): number`

**Key properties:**
- Deterministic: same seed + coordinates = same output
- Returns values between -1 and 1
- Use different seeds for varied results at same coordinates
- Built on simplex-noise

### Animation Pattern

Use `frame` as the z-axis (or any axis) for time-varying noise:

```tsx
const frame = useCurrentFrame();
const wobble = noise2D("wobble", frame * 0.02, 0) * 10; // smooth wobble
```

---

## Media Utils

Audio data fetching and visualization utilities. Install: `npm i @remotion/media-utils`

### useAudioData()

Fetches audio data with built-in state management, delayRender/continueRender, and cleanup.

```tsx
import {useAudioData} from '@remotion/media-utils';
import {staticFile} from 'remotion';

export const MyComponent: React.FC = () => {
  const audioData = useAudioData(staticFile('music.mp3'));

  if (!audioData) {
    return null;
  }

  return <div>This file has a {audioData.sampleRate} sampleRate.</div>;
};
```

**Notes:**
- Remote files must support CORS
- Throws error if file has no audio track (v4.0.75+)

### visualizeAudio()

Creates frequency visualization data from audio.

```ts
visualizeAudio({
  audioData: AudioData,
  frame: number,
  fps: number,
  numberOfSamples: number,       // Must be power of 2 (32, 64, 128...)
  smoothing?: boolean,            // Default: true (averages current/prev/next)
  optimizeFor?: "accuracy" | "speed",
  dataOffsetInSeconds?: number,
}): number[]
```

Returns array of values between 0 and 1. Left = low frequencies (bass), right = high frequencies.

### Full Audio Visualization Example

```tsx
import {useAudioData, visualizeAudio} from '@remotion/media-utils';
import {Html5Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const MyComponent: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const audioData = useAudioData(staticFile('music.mp3'));

  if (!audioData) {
    return null;
  }

  const visualization = visualizeAudio({
    fps,
    frame,
    audioData,
    numberOfSamples: 16,
  });

  return (
    <div>
      <Html5Audio src={staticFile('music.mp3')} />
      {visualization.map((v) => {
        return (
          <div
            style={{width: 1000 * v, height: 15, backgroundColor: 'blue'}}
          />
        );
      })}
    </div>
  );
};
```

### Logarithmic Scaling (Better Visualization)

```tsx
const frequencyData = visualizeAudio(params);
const minDb = -100;
const maxDb = -30;

const amplitudes = frequencyData.map((value) => {
  const db = 20 * Math.log10(value);
  const scaled = (db - minDb) / (maxDb - minDb);
  return scaled;
});
```

---

## Common Animation Recipes

### Fade In

```tsx
const opacity = interpolate(frame, [0, 30], [0, 1], {
  extrapolateRight: 'clamp',
});
```

### Fade Out

```tsx
const opacity = interpolate(frame, [0, 30], [1, 0], {
  extrapolateRight: 'clamp',
});
```

### Fade In + Out

```tsx
const opacity = interpolate(
  frame,
  [0, 20, durationInFrames - 20, durationInFrames],
  [0, 1, 1, 0],
);
```

### Slide In from Left

```tsx
const translateX = interpolate(frame, [0, 30], [-100, 0], {
  extrapolateRight: 'clamp',
  easing: Easing.out(Easing.cubic),
});
// style={{ transform: `translateX(${translateX}%)` }}
```

### Scale with Spring

```tsx
const scale = spring({ frame, fps, config: { damping: 12 } });
// style={{ transform: `scale(${scale})` }}
```

### Rotation

```tsx
const rotation = interpolate(frame, [0, 60], [0, 360]);
// style={{ transform: `rotate(${rotation}deg)` }}
```

### Staggered Animation (Multiple Elements)

```tsx
const items = ['A', 'B', 'C', 'D'];
items.map((item, i) => {
  const delay = i * 5;
  const scale = spring({ frame: frame - delay, fps });
  return <div style={{ transform: `scale(${scale})` }}>{item}</div>;
});
```

### Spring-driven Color Interpolation

```tsx
const driver = spring({ frame, fps });
const r = interpolate(driver, [0, 1], [255, 0]);
const g = interpolate(driver, [0, 1], [0, 128]);
const b = interpolate(driver, [0, 1], [0, 255]);
// style={{ color: `rgb(${r}, ${g}, ${b})` }}
```

### Typewriter Effect

```tsx
const text = "Hello World";
const charsShown = Math.floor(interpolate(frame, [0, 60], [0, text.length], {
  extrapolateRight: 'clamp',
}));
return <div>{text.slice(0, charsShown)}</div>;
```

### Noise-based Wiggle

```tsx
import { noise2D } from "@remotion/noise";

const wiggleX = noise2D("x", frame * 0.02, 0) * 10;
const wiggleY = noise2D("y", 0, frame * 0.02) * 10;
// style={{ transform: `translate(${wiggleX}px, ${wiggleY}px)` }}
```
