import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {autoFont} from '@/lib/font-utils';
import {z} from 'zod';
import {
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

export const bigTextTalkingSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	mainVideoSrc: z.string().default(''),
	mainImageSrc: z.string().default(''),
	textLine1: z.string().default('感到'),
	textLine2: z.string().default('不适'),
	textSize: z.number().default(180),
	textColor: z.string().default('#f5c842'),
	textStrokeColor: z.string().default('#000000'),
	textStrokeWidth: z.number().default(3),
	textSpacing: z.number().default(600),
	textPosY: z.number().default(0),
	/** Text animation */
	textAnimation: z.string().default('fade'),
	textAnimDelay: z.number().default(0),
	textAnimDuration: z.number().default(0.5),
	text1AppearAt: z.number().default(0),
	text2AppearAt: z.number().default(0),
	mainZoom: z.number().default(100),
	mainOffsetX: z.number().default(0),
	mainOffsetY: z.number().default(0),
});

export type BigTextTalkingProps = z.infer<typeof bigTextTalkingSchema>;

function getTextAnimStyle(
	animation: string, frame: number, fps: number,
	delaySec: number, durationSec: number, index: number,
): React.CSSProperties {
	const stagger = index * 0.15;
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
		return {transform: `scale(${interpolate(sp, [0, 1], [0, 1])})`, opacity: interpolate(sp, [0, 1], [0, 1])};
	}
	if (animation === 'bounce') {
		const sp = spring({fps, frame: localFrame, config: {damping: 30, stiffness: 200, mass: 0.8}, durationInFrames: durFrames});
		return {transform: `scale(${interpolate(sp, [0, 1], [0, 1])})`, opacity: interpolate(sp, [0, 1], [0, 1])};
	}
	if (animation === 'slide-up') {
		const sp = spring({fps, frame: localFrame, config: {damping: 60, stiffness: 100}, durationInFrames: durFrames});
		return {transform: `translateY(${interpolate(sp, [0, 1], [80, 0])}px)`, opacity: interpolate(sp, [0, 1], [0, 1])};
	}
	if (animation === 'slide-down') {
		const sp = spring({fps, frame: localFrame, config: {damping: 60, stiffness: 100}, durationInFrames: durFrames});
		return {transform: `translateY(${interpolate(sp, [0, 1], [-80, 0])}px)`, opacity: interpolate(sp, [0, 1], [0, 1])};
	}
	if (animation === 'slide-left') {
		const sp = spring({fps, frame: localFrame, config: {damping: 60, stiffness: 100}, durationInFrames: durFrames});
		return {transform: `translateX(${interpolate(sp, [0, 1], [-120, 0])}px)`, opacity: interpolate(sp, [0, 1], [0, 1])};
	}
	if (animation === 'slide-right') {
		const sp = spring({fps, frame: localFrame, config: {damping: 60, stiffness: 100}, durationInFrames: durFrames});
		return {transform: `translateX(${interpolate(sp, [0, 1], [120, 0])}px)`, opacity: interpolate(sp, [0, 1], [0, 1])};
	}
	return {};
}

export const BigTextTalking: React.FC<BigTextTalkingProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		mainVideoSrc, mainImageSrc,
		textLine1, textLine2, textSize, textColor, textStrokeColor, textStrokeWidth, textSpacing, textPosY,
		textAnimation, textAnimDelay, textAnimDuration,
		text1AppearAt, text2AppearAt,
		mainZoom, mainOffsetX, mainOffsetY,
	} = props;
	const mainVideoStartFrom = (props as Record<string, unknown>).mainVideoStartFrom as number | undefined;
	const mainVideoEndAt = (props as Record<string, unknown>).mainVideoEndAt as number | undefined;
	const mainVideoMuted = (props as Record<string, unknown>).mainVideoMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {width, fps} = useVideoConfig();
	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});

	const mainContentStyle: React.CSSProperties = {
		width: '100%', height: '100%', objectFit: 'cover' as const,
		transform: `scale(${mainZoom / 100}) translate(${mainOffsetX}%, ${mainOffsetY}%)`,
	};

	const textShadow = `${textStrokeWidth}px ${textStrokeWidth}px 0 ${textStrokeColor}, -${textStrokeWidth}px -${textStrokeWidth}px 0 ${textStrokeColor}, ${textStrokeWidth}px -${textStrokeWidth}px 0 ${textStrokeColor}, -${textStrokeWidth}px ${textStrokeWidth}px 0 ${textStrokeColor}, 0 ${textStrokeWidth}px 0 ${textStrokeColor}, 0 -${textStrokeWidth}px 0 ${textStrokeColor}, ${textStrokeWidth}px 0 0 ${textStrokeColor}, -${textStrokeWidth}px 0 0 ${textStrokeColor}`;

	const show1 = frame >= Math.round(text1AppearAt * fps);
	const show2 = frame >= Math.round(text2AppearAt * fps);
	const text1Anim = getTextAnimStyle(textAnimation, frame, fps, text1AppearAt + textAnimDelay, textAnimDuration, 0);
	const text2Anim = getTextAnimStyle(textAnimation, frame, fps, text2AppearAt + textAnimDelay, textAnimDuration, 0);

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{/* Full-screen talking head video */}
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
					transform: `translateY(${textPosY}px)`,
				}}>
					{show1 && <div style={{
						fontSize: textSize, fontWeight: 900, color: textColor,
						fontFamily: autoFont(textLine1),
						textShadow, letterSpacing: '0.1em',
						...text1Anim,
					}}>
						{textLine1}
					</div>}
					{show2 && <div style={{
						fontSize: textSize, fontWeight: 900, color: textColor,
						fontFamily: autoFont(textLine2),
						textShadow, letterSpacing: '0.1em',
						...text2Anim,
					}}>
						{textLine2}
					</div>}
				</div>
			</AbsoluteFill>

			{/* Subtitles */}
			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
