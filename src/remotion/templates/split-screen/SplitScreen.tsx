import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig} from 'remotion';
import {z} from 'zod';
import {
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

export const splitScreenSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	webcamSrc: z.string().default(''),
	webcamImageSrc: z.string().default(''),
	mainVideoSrc: z.string().default(''),
	mainImageSrc: z.string().default(''),
	mainDurationInFrames: z.number().default(0),
	/** Split ratio: left side width as percentage */
	splitRatio: z.number().default(40),
	/** Border */
	borderWidth: z.number().default(3),
	borderColor: z.string().default('rgba(255,255,255,0.8)'),
	borderRadius: z.number().default(0),
	/** Webcam adjustments */
	webcamZoom: z.number().default(100),
	webcamOffsetX: z.number().default(0),
	webcamOffsetY: z.number().default(0),
	/** Main video adjustments */
	mainZoom: z.number().default(100),
	mainOffsetX: z.number().default(0),
	mainOffsetY: z.number().default(0),
});

export type SplitScreenProps = z.infer<typeof splitScreenSchema>;

export const SplitScreen: React.FC<SplitScreenProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		webcamSrc, webcamImageSrc,
		mainVideoSrc, mainImageSrc, mainDurationInFrames,
		splitRatio, borderWidth, borderColor, borderRadius,
		webcamZoom, webcamOffsetX, webcamOffsetY,
		mainZoom, mainOffsetX, mainOffsetY,
	} = props;
	const mainVideoStartFrom = (props as Record<string, unknown>).mainVideoStartFrom as number | undefined;
	const mainVideoEndAt = (props as Record<string, unknown>).mainVideoEndAt as number | undefined;
	const mainVideoMuted = (props as Record<string, unknown>).mainVideoMuted as boolean | undefined;
	const webcamStartFrom = (props as Record<string, unknown>).webcamStartFrom as number | undefined;
	const webcamEndAt = (props as Record<string, unknown>).webcamEndAt as number | undefined;
	const webcamMuted = (props as Record<string, unknown>).webcamMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {width, fps} = useVideoConfig();

	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});
	const mainEnded = mainDurationInFrames > 0 && frame >= mainDurationInFrames;
	const leftW = `${splitRatio}%`;
	const rightW = `${100 - splitRatio}%`;

	const webcamContentStyle: React.CSSProperties = {
		width: '100%', height: '100%', objectFit: 'cover',
		transform: `scale(${webcamZoom / 100}) translate(${webcamOffsetX}%, ${webcamOffsetY}%)`,
	};

	const mainContentStyle: React.CSSProperties = {
		width: '100%', height: '100%', objectFit: 'cover',
		transform: `scale(${mainZoom / 100}) translate(${mainOffsetX}%, ${mainOffsetY}%)`,
	};

	return (
		<AbsoluteFill style={{
			overflow: 'hidden',
			border: borderWidth > 0 ? `${borderWidth}px solid ${borderColor}` : undefined,
			borderRadius,
		}}>
			{/* Left: Webcam */}
			<div style={{position: 'absolute', left: 0, top: 0, width: leftW, height: '100%', overflow: 'hidden'}}>
				{webcamSrc ? (
					<SmartVideo renderMode={renderMode} src={webcamSrc} playbackRate={playbackRate} startFrom={webcamStartFrom ? Math.round(webcamStartFrom * fps) : undefined} endAt={webcamEndAt ? Math.round(webcamEndAt * fps) : undefined} muted={webcamMuted} style={webcamContentStyle} />
				) : webcamImageSrc ? (
					<Img src={webcamImageSrc} style={webcamContentStyle} />
				) : (
					<div style={{width: '100%', height: '100%', background: '#1a1a2e', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', fontSize: 16, fontFamily: 'sans-serif'}}>
						Webcam
					</div>
				)}
			</div>

			{/* Right: Main video (with filter) */}
			<div style={{position: 'absolute', left: leftW, top: 0, width: rightW, height: '100%', overflow: 'hidden', filter: filterCSS}}>
				{!mainEnded && mainVideoSrc ? (
					<SmartVideo renderMode={renderMode} src={mainVideoSrc} playbackRate={playbackRate} startFrom={mainVideoStartFrom ? Math.round(mainVideoStartFrom * fps) : undefined} endAt={mainVideoEndAt ? Math.round(mainVideoEndAt * fps) : undefined} muted={mainVideoMuted} style={mainContentStyle} />
				) : mainImageSrc ? (
					<Img src={mainImageSrc} style={mainContentStyle} />
				) : (
					<div style={{width: '100%', height: '100%', background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', fontSize: 16, fontFamily: 'sans-serif'}}>
						Main Video
					</div>
				)}
			</div>

			{/* Subtitles */}
			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
