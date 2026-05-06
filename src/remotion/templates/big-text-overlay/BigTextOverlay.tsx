import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {autoFont} from '@/lib/font-utils';
import {z} from 'zod';
import {
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

export const bigTextOverlaySchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	mainVideoSrc: z.string().default(''),
	mainImageSrc: z.string().default(''),
	webcamSrc: z.string().default(''),
	webcamImageSrc: z.string().default(''),
	textLine1: z.string().default('大字'),
	textLine2: z.string().default('叠加'),
	textSize: z.number().default(180),
	textColor: z.string().default('#ffffff'),
	textStrokeColor: z.string().default('#000000'),
	textStrokeWidth: z.number().default(4),
	textSpacing: z.number().default(600),
	/** Text animation */
	textAnimation: z.string().default('fade'),
	textAnimDelay: z.number().default(0),
	textAnimDuration: z.number().default(0.5),
	text1AppearAt: z.number().default(0),
	text2AppearAt: z.number().default(0),
	/** Webcam PiP */
	webcamScale: z.number().default(100),
	webcamPosX: z.number().default(40),
	webcamPosY: z.number().default(780),
	webcamSize: z.number().default(160),
	webcamBorderColor: z.string().default('rgba(255,255,255,0.3)'),
	mainZoom: z.number().default(100),
	mainOffsetX: z.number().default(0),
	mainOffsetY: z.number().default(0),
});

export type BigTextOverlayProps = z.infer<typeof bigTextOverlaySchema>;

function getTextAnimStyle(
	animation: string,
	frame: number,
	fps: number,
	delaySec: number,
	durationSec: number,
	index: number,
): React.CSSProperties {
	const stagger = index * 0.15; // second text appears slightly later
	const startFrame = Math.round((delaySec + stagger) * fps);
	const durFrames = Math.max(1, Math.round(durationSec * fps));
	const localFrame = Math.max(0, frame - startFrame);

	if (animation === 'none') return {};

	if (animation === 'fade') {
		const opacity = interpolate(localFrame, [0, durFrames], [0, 1], {extrapolateRight: 'clamp', extrapolateLeft: 'clamp'});
		return {opacity};
	}

	if (animation === 'scale') {
		const sp = spring({fps, frame: localFrame, config: {damping: 60, stiffness: 100}, durationInFrames: durFrames});
		const scale = interpolate(sp, [0, 1], [0, 1]);
		const opacity = interpolate(sp, [0, 1], [0, 1]);
		return {transform: `scale(${scale})`, opacity};
	}

	if (animation === 'slide-up') {
		const sp = spring({fps, frame: localFrame, config: {damping: 60, stiffness: 100}, durationInFrames: durFrames});
		const y = interpolate(sp, [0, 1], [80, 0]);
		const opacity = interpolate(sp, [0, 1], [0, 1]);
		return {transform: `translateY(${y}px)`, opacity};
	}

	if (animation === 'slide-down') {
		const sp = spring({fps, frame: localFrame, config: {damping: 60, stiffness: 100}, durationInFrames: durFrames});
		const y = interpolate(sp, [0, 1], [-80, 0]);
		const opacity = interpolate(sp, [0, 1], [0, 1]);
		return {transform: `translateY(${y}px)`, opacity};
	}

	if (animation === 'slide-left') {
		const sp = spring({fps, frame: localFrame, config: {damping: 60, stiffness: 100}, durationInFrames: durFrames});
		const x = interpolate(sp, [0, 1], [-120, 0]);
		const opacity = interpolate(sp, [0, 1], [0, 1]);
		return {transform: `translateX(${x}px)`, opacity};
	}

	if (animation === 'slide-right') {
		const sp = spring({fps, frame: localFrame, config: {damping: 60, stiffness: 100}, durationInFrames: durFrames});
		const x = interpolate(sp, [0, 1], [120, 0]);
		const opacity = interpolate(sp, [0, 1], [0, 1]);
		return {transform: `translateX(${x}px)`, opacity};
	}

	if (animation === 'bounce') {
		const sp = spring({fps, frame: localFrame, config: {damping: 30, stiffness: 200, mass: 0.8}, durationInFrames: durFrames});
		const scale = interpolate(sp, [0, 1], [0, 1]);
		const opacity = interpolate(sp, [0, 1], [0, 1]);
		return {transform: `scale(${scale})`, opacity};
	}

	return {};
}

export const BigTextOverlay: React.FC<BigTextOverlayProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		mainVideoSrc, mainImageSrc,
		webcamSrc, webcamImageSrc,
		textLine1, textLine2, textSize, textColor, textStrokeColor, textStrokeWidth, textSpacing,
		textAnimation, textAnimDelay, textAnimDuration,
		text1AppearAt, text2AppearAt,
		webcamScale, webcamPosX, webcamPosY, webcamSize, webcamBorderColor,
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

	const mainContentStyle: React.CSSProperties = {
		width: '100%', height: '100%', objectFit: 'cover' as const,
		transform: `scale(${mainZoom / 100}) translate(${mainOffsetX}%, ${mainOffsetY}%)`,
	};

	const wcS = webcamScale / 100;
	const webcamContentStyle: React.CSSProperties = {
		width: '100%', height: '100%', objectFit: 'cover' as const,
	};

	const textShadow = `${textStrokeWidth}px ${textStrokeWidth}px 0 ${textStrokeColor}, -${textStrokeWidth}px -${textStrokeWidth}px 0 ${textStrokeColor}, ${textStrokeWidth}px -${textStrokeWidth}px 0 ${textStrokeColor}, -${textStrokeWidth}px ${textStrokeWidth}px 0 ${textStrokeColor}, 0 ${textStrokeWidth}px 0 ${textStrokeColor}, 0 -${textStrokeWidth}px 0 ${textStrokeColor}, ${textStrokeWidth}px 0 0 ${textStrokeColor}, -${textStrokeWidth}px 0 0 ${textStrokeColor}`;

	const show1 = frame >= Math.round(text1AppearAt * fps);
	const show2 = frame >= Math.round(text2AppearAt * fps);
	const text1Anim = getTextAnimStyle(textAnimation, frame, fps, text1AppearAt + textAnimDelay, textAnimDuration, 0);
	const text2Anim = getTextAnimStyle(textAnimation, frame, fps, text2AppearAt + textAnimDelay, textAnimDuration, 0);

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{/* Main video/image */}
			<AbsoluteFill style={{filter: filterCSS, overflow: 'hidden'}}>
				{mainVideoSrc ? (
					<SmartVideo renderMode={renderMode} src={mainVideoSrc} playbackRate={playbackRate} startFrom={mainVideoStartFrom ? Math.round(mainVideoStartFrom * fps) : undefined} endAt={mainVideoEndAt ? Math.round(mainVideoEndAt * fps) : undefined} muted={mainVideoMuted} style={mainContentStyle} />
				) : mainImageSrc ? (
					<Img src={mainImageSrc} style={mainContentStyle} />
				) : null}
			</AbsoluteFill>

			{/* Big text overlay */}
			<AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<div style={{
					display: 'flex', alignItems: 'center', justifyContent: 'center',
					gap: textSpacing,
				}}>
					{show1 && <div style={{
						fontSize: textSize, fontWeight: 900, color: textColor,
						fontFamily: autoFont(textLine1),
						textShadow,
						letterSpacing: '0.1em',
						...text1Anim,
					}}>
						{textLine1}
					</div>}
					{show2 && <div style={{
						fontSize: textSize, fontWeight: 900, color: textColor,
						fontFamily: autoFont(textLine2),
						textShadow,
						letterSpacing: '0.1em',
						...text2Anim,
					}}>
						{textLine2}
					</div>}
				</div>
			</AbsoluteFill>

			{/* Circular webcam PiP */}
			<div style={{
				position: 'absolute',
				left: webcamPosX,
				top: webcamPosY,
				width: webcamSize * wcS,
				height: webcamSize * wcS,
				borderRadius: '50%',
				overflow: 'hidden',
				border: `3px solid ${webcamBorderColor}`,
				boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
			}}>
				{webcamSrc ? (
					<SmartVideo renderMode={renderMode} src={webcamSrc} playbackRate={playbackRate} startFrom={webcamStartFrom ? Math.round(webcamStartFrom * fps) : undefined} endAt={webcamEndAt ? Math.round(webcamEndAt * fps) : undefined} muted={webcamMuted} style={webcamContentStyle} />
				) : webcamImageSrc ? (
					<Img src={webcamImageSrc} style={webcamContentStyle} />
				) : (
					<div style={{width: '100%', height: '100%', background: '#1a1a2e', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', fontSize: 12}}>PiP</div>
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
