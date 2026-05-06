# Template Development Guide

## Video Controls

Every template with video uploads should include these reusable controls and props.

### Video Trim (Select Range)

Allows users to select a start/end time range from an uploaded video via a modal popup.

**Control type:** `videoTrim`

```ts
// In index.ts controls:
{type: 'videoTrim', propKey: 'mainVideoStartFrom', label: 'Select Range', videoPropKey: 'mainVideoSrc', endPropKey: 'mainVideoEndAt'}

// In index.ts defaultProps:
mainVideoStartFrom: 0,
mainVideoEndAt: 0,    // 0 = end of video
```

**In component .tsx:**
```tsx
const mainVideoStartFrom = (props as Record<string, unknown>).mainVideoStartFrom as number | undefined;
const mainVideoEndAt = (props as Record<string, unknown>).mainVideoEndAt as number | undefined;

<SmartVideo
  src={mainVideoSrc}
  startFrom={mainVideoStartFrom ? Math.round(mainVideoStartFrom * fps) : undefined}
  endAt={mainVideoEndAt ? Math.round(mainVideoEndAt * fps) : undefined}
  ...
/>
```

### Video Mute

Checkbox to mute/unmute a video's audio.

**Control type:** `videoMute`

```ts
// In index.ts controls:
{type: 'videoMute', propKey: 'mainVideoMuted', label: 'Mute Main Video'}

// In index.ts defaultProps:
mainVideoMuted: false,
```

**In component .tsx:**
```tsx
const mainVideoMuted = (props as Record<string, unknown>).mainVideoMuted as boolean | undefined;

<SmartVideo src={mainVideoSrc} muted={mainVideoMuted} ... />
```

### SmartVideo Props

| Prop | Type | Description |
|------|------|-------------|
| `renderMode` | `'preview' \| 'render'` | Required. Preview uses `<Video>`, render uses `<OffthreadVideo>` |
| `src` | `string` | Required. Video URL |
| `style` | `CSSProperties` | Optional styling |
| `playbackRate` | `number` | Speed as percentage (100 = 1x) |
| `startFrom` | `number` | Start frame offset |
| `endAt` | `number` | End frame |
| `muted` | `boolean` | Mute audio |
| `volume` | `number` | Volume 0-1 |

### WebcamPiP Props (for webcam overlay)

Includes all webcam positioning props plus:
- `webcamStartFrom?: number` — seconds offset
- `webcamEndAt?: number` — seconds offset
- `webcamMuted?: boolean`

### Standard Prop Naming

| Video Source | StartFrom | EndAt | Muted |
|-------------|-----------|-------|-------|
| `mainVideoSrc` | `mainVideoStartFrom` | `mainVideoEndAt` | `mainVideoMuted` |
| `webcamSrc` | `webcamStartFrom` | `webcamEndAt` | `webcamMuted` |
| `bgVideoSrc` | `bgVideoStartFrom` | `bgVideoEndAt` | `bgVideoMuted` |
| `videoSrc` | `videoStartFrom` | `videoEndAt` | `videoMuted` |
| `src1` | `src1StartFrom` | `src1EndAt` | `src1Muted` |

### Adding Video Controls to a New Template

For each video upload in your template:

1. Add `xxxStartFrom: 0`, `xxxEndAt: 0`, `xxxMuted: false` to `defaultProps`
2. After the `upload` control, add:
   ```ts
   {type: 'videoTrim', propKey: 'xxxStartFrom', label: 'Select Range', videoPropKey: 'xxxSrc', endPropKey: 'xxxEndAt'},
   {type: 'videoMute', propKey: 'xxxMuted', label: 'Mute Video'},
   ```
3. In the component `.tsx`, extract props and pass to SmartVideo
