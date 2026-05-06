import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {z} from 'zod';
import {
	BackgroundLayer, backgroundSchema, getBackgroundStyle,
	SubtitleOverlay, subtitleSchema,
	WebcamPiP, webcamSchema,
	SmartVideo, speedSchema,
	HalftoneOverlay, halftoneSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

const IMAGE_EXTS = /\.(jpg|jpeg|png|gif|webp|bmp|svg|avif)(\?|$)/i;
function isImageSrc(src: string) { return IMAGE_EXTS.test(src); }

export const imageShowcaseSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...backgroundSchema.shape,
	...subtitleSchema.shape,
	...webcamSchema.shape,
	...halftoneSchema.shape,
	mainVideoSrc: z.string().default(''),
	mainImageSrc: z.string().default(''),
	mainDurationInFrames: z.number().default(0),
	/** Showcase panel */
	showcaseImageSrc: z.string().default(''),
	showcaseImageFit: z.enum(['contain', 'cover']).default('contain'),
	showcaseImageZoom: z.number().default(100),
	showcaseImageOffsetX: z.number().default(0),
	showcaseImageOffsetY: z.number().default(0),
	showcaseWidth: z.number().default(1100),
	showcaseHeight: z.number().default(560),
	showcaseBorderRadius: z.number().default(16),
	showcaseBgColor: z.string().default('rgba(0,0,0,0.85)'),
	showcaseBorderColor: z.string().default('rgba(180,160,100,0.35)'),
	showcaseBorderWidth: z.number().default(2),
	showcaseGlowColor: z.string().default('rgba(180,160,100,0.15)'),
	showcaseGlowSize: z.number().default(30),
	showcaseEntrance: z.enum(['none', 'fade', 'scale', 'slide-up']).default('fade'),
	/** Perspective skew */
	showcaseSkewX: z.number().default(0),
	showcaseSkewY: z.number().default(0),
	showcaseRotateY: z.number().default(0),
	showcasePerspective: z.number().default(0),
	/** Movement: start and end positions */
	showcaseStartX: z.number().default(300),
	showcaseStartY: z.number().default(60),
	showcaseEndX: z.number().default(300),
	showcaseEndY: z.number().default(60),
});

export type ImageShowcaseProps = z.infer<typeof imageShowcaseSchema>;

export const ImageShowcase: React.FC<ImageShowcaseProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		bgType, bgColor, bgGradient, bgVideoSrc,
		bgNoiseSpeed, bgNoiseColor1, bgNoiseColor2,
		mainVideoSrc, mainImageSrc, mainDurationInFrames,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		webcamSrc, webcamImageSrc,
		webcamWidth, webcamHeight, webcamScale,
		webcamPosX, webcamPosY, webcamRotation,
		webcamBorderRadius, webcamBorderColor,
		webcamZoom, webcamOffsetY, webcamEntrance,
		halftoneSize, halftoneSpacing, halftoneOpacity,
		showcaseImageSrc, showcaseImageFit, showcaseImageZoom, showcaseImageOffsetX, showcaseImageOffsetY,
		showcaseWidth, showcaseHeight,
		showcaseBorderRadius, showcaseBgColor,
		showcaseBorderColor, showcaseBorderWidth,
		showcaseGlowColor, showcaseGlowSize,
		showcaseEntrance,
		showcaseSkewX, showcaseSkewY, showcaseRotateY, showcasePerspective,
		showcaseStartX, showcaseStartY, showcaseEndX, showcaseEndY,
	} = props;
	const mainVideoStartFrom = (props as Record<string, unknown>).mainVideoStartFrom as number | undefined;
	const mainVideoEndAt = (props as Record<string, unknown>).mainVideoEndAt as number | undefined;
	const mainVideoMuted = (props as Record<string, unknown>).mainVideoMuted as boolean | undefined;
	const webcamStartFrom = (props as Record<string, unknown>).webcamStartFrom as number | undefined;
	const webcamEndAt = (props as Record<string, unknown>).webcamEndAt as number | undefined;
	const webcamMuted = (props as Record<string, unknown>).webcamMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width, height, durationInFrames} = useVideoConfig();

	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});
	const mainEnded = mainDurationInFrames > 0 && frame >= mainDurationInFrames;

	/* Showcase panel entrance animation */
	const sp = spring({fps, frame, config: {damping: 80}, durationInFrames: 25});
	let panelOpacity = 1;
	let panelScale = 1;
	let panelTranslateY = 0;
	if (showcaseEntrance === 'fade') {
		panelOpacity = interpolate(sp, [0, 1], [0, 1]);
	} else if (showcaseEntrance === 'scale') {
		panelScale = interpolate(sp, [0, 1], [0.85, 1]);
		panelOpacity = interpolate(sp, [0, 1], [0, 1]);
	} else if (showcaseEntrance === 'slide-up') {
		panelTranslateY = interpolate(sp, [0, 1], [60, 0]);
		panelOpacity = interpolate(sp, [0, 1], [0, 1]);
	}

	/* Showcase panel movement — interpolate from start to end position */
	const moveProgress = interpolate(frame, [0, durationInFrames - 1], [0, 1], {extrapolateRight: 'clamp'});
	const currentX = interpolate(moveProgress, [0, 1], [showcaseStartX, showcaseEndX]);
	const currentY = interpolate(moveProgress, [0, 1], [showcaseStartY, showcaseEndY]);

	return (
		<AbsoluteFill style={{...getBackgroundStyle(bgType, bgColor, bgGradient), overflow: 'hidden'}}>
			<BackgroundLayer
				bgType={bgType} bgColor={bgColor} bgGradient={bgGradient} bgVideoSrc={bgVideoSrc}
				bgNoiseSpeed={bgNoiseSpeed} bgNoiseColor1={bgNoiseColor1} bgNoiseColor2={bgNoiseColor2}
				width={width} height={height} frame={frame} renderMode={renderMode} playbackRate={playbackRate}
			/>

			{/* Main background video (with filter) */}
			{!mainEnded && mainVideoSrc ? (
				<div style={{position: 'absolute', inset: 0, filter: filterCSS}}>
					<SmartVideo renderMode={renderMode} src={mainVideoSrc} playbackRate={playbackRate} startFrom={mainVideoStartFrom ? Math.round(mainVideoStartFrom * fps) : undefined} endAt={mainVideoEndAt ? Math.round(mainVideoEndAt * fps) : undefined} muted={mainVideoMuted} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</div>
			) : mainImageSrc ? (
				<div style={{position: 'absolute', inset: 0, filter: filterCSS}}>
					<Img src={mainImageSrc} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</div>
			) : null}

			{/* Halftone overlay */}
			<HalftoneOverlay width={width} height={height} dotSize={halftoneSize} spacing={halftoneSpacing} opacity={halftoneOpacity} />

			{/* Showcase panel */}
			<div
				style={{
					position: 'absolute',
					left: currentX,
					top: currentY,
					width: showcaseWidth,
					height: showcaseHeight,
					borderRadius: showcaseBorderRadius,
					backgroundColor: showcaseBgColor,
					border: `${showcaseBorderWidth}px solid ${showcaseBorderColor}`,
					boxShadow: `0 0 ${showcaseGlowSize}px ${showcaseGlowColor}`,
					overflow: 'hidden',
					opacity: panelOpacity,
					perspective: showcasePerspective > 0 ? showcasePerspective : undefined,
					transform: [
						`scale(${panelScale})`,
						`translateY(${panelTranslateY}px)`,
						showcaseSkewX ? `skewX(${showcaseSkewX}deg)` : '',
						showcaseSkewY ? `skewY(${showcaseSkewY}deg)` : '',
						showcaseRotateY ? `rotateY(${showcaseRotateY}deg)` : '',
					].filter(Boolean).join(' '),
				}}
			>
				{showcaseImageSrc && isImageSrc(showcaseImageSrc) ? (
					<Img src={showcaseImageSrc} style={{
						width: '100%', height: '100%',
						objectFit: showcaseImageFit,
						transform: `scale(${showcaseImageZoom / 100}) translate(${showcaseImageOffsetX}%, ${showcaseImageOffsetY}%)`,
					}} />
				) : showcaseImageSrc ? (
					<SmartVideo renderMode={renderMode} src={showcaseImageSrc} playbackRate={playbackRate} style={{
						width: '100%', height: '100%',
						objectFit: showcaseImageFit,
						transform: `scale(${showcaseImageZoom / 100}) translate(${showcaseImageOffsetX}%, ${showcaseImageOffsetY}%)`,
					}} />
				) : (
					<div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555', fontSize: 18, fontFamily: 'sans-serif'}}>
						Upload Image / Video
					</div>
				)}
			</div>

			{/* Webcam PiP */}
			<WebcamPiP
				webcamSrc={webcamSrc} webcamImageSrc={webcamImageSrc}
				webcamWidth={webcamWidth} webcamHeight={webcamHeight} webcamScale={webcamScale}
				webcamPosX={webcamPosX} webcamPosY={webcamPosY} webcamRotation={webcamRotation}
				webcamBorderRadius={webcamBorderRadius} webcamBorderColor={webcamBorderColor}
				webcamZoom={webcamZoom} webcamOffsetY={webcamOffsetY} webcamEntrance={webcamEntrance}
				frame={frame} fps={fps} renderMode={renderMode} playbackRate={playbackRate}
				webcamStartFrom={webcamStartFrom}
				webcamEndAt={webcamEndAt}
				webcamMuted={webcamMuted}
			/>

			{/* Subtitles */}
			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
