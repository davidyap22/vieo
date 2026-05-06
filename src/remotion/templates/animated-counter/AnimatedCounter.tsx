import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {z} from 'zod';
import {
	BackgroundLayer, backgroundSchema, getBackgroundStyle,
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	HalftoneOverlay, halftoneSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

export const animatedCounterSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...backgroundSchema.shape,
	...subtitleSchema.shape,
	...halftoneSchema.shape,
	mainVideoSrc: z.string().default(''),
	mainImageSrc: z.string().default(''),
	mainDurationInFrames: z.number().default(0),
	/** Title */
	titleCn: z.string().default('美元 / 玻利瓦尔'),
	titleEn: z.string().default('US Dollar / Venezuelan Bolivar'),
	titleCnSize: z.number().default(48),
	titleEnSize: z.number().default(22),
	titleCnColor: z.string().default('rgba(255,255,255,0.85)'),
	titleEnColor: z.string().default('rgba(180,180,180,0.7)'),
	/** Counter */
	startValue: z.number().default(4.3),
	endValue: z.number().default(7.5),
	decimals: z.number().default(1),
	prefix: z.string().default(''),
	suffix: z.string().default(''),
	numberSize: z.number().default(280),
	numberColor: z.string().default('#ffffff'),
	/** Color changes when value exceeds threshold */
	thresholdColor: z.string().default('#e8856c'),
	thresholdValue: z.number().default(0),
	numberWeight: z.number().default(900),
	/** Animation curve */
	animCurve: z.enum(['linear', 'easeIn', 'easeOut', 'easeInOut', 'bounce']).default('linear'),
	/** Animation speed: percentage of total duration used for counting (rest holds at endValue) */
	animSpeed: z.number().min(10).max(100).default(100),
});

export type AnimatedCounterProps = z.infer<typeof animatedCounterSchema>;

export const AnimatedCounter: React.FC<AnimatedCounterProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		bgType, bgColor, bgGradient, bgVideoSrc,
		bgNoiseSpeed, bgNoiseColor1, bgNoiseColor2,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		halftoneSize, halftoneSpacing, halftoneOpacity,
		mainVideoSrc, mainImageSrc, mainDurationInFrames,
		titleCn, titleEn, titleCnSize, titleEnSize, titleCnColor, titleEnColor,
		startValue, endValue, decimals, prefix, suffix,
		numberSize, numberColor, thresholdColor, thresholdValue, numberWeight,
		animCurve, animSpeed,
	} = props;
	const mainVideoStartFrom = (props as Record<string, unknown>).mainVideoStartFrom as number | undefined;
	const mainVideoEndAt = (props as Record<string, unknown>).mainVideoEndAt as number | undefined;
	const mainVideoMuted = (props as Record<string, unknown>).mainVideoMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width, height, durationInFrames} = useVideoConfig();

	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});
	const mainEnded = mainDurationInFrames > 0 && frame >= mainDurationInFrames;

	// Animated counter value
	const animEndFrame = Math.max(Math.ceil(durationInFrames * (animSpeed ?? 100) / 100), 1);
	const easingFn = animCurve === 'easeIn' ? Easing.in(Easing.cubic)
		: animCurve === 'easeOut' ? Easing.out(Easing.cubic)
		: animCurve === 'easeInOut' ? Easing.inOut(Easing.cubic)
		: animCurve === 'bounce' ? Easing.out(Easing.bounce)
		: (t: number) => t; // linear
	const rawProgress = interpolate(frame, [0, animEndFrame], [0, 1], {extrapolateRight: 'clamp'});
	const progress = easingFn(rawProgress);
	const currentValue = startValue + (endValue - startValue) * progress;
	const displayValue = currentValue.toFixed(decimals);

	// Number entrance animation
	const sp = spring({fps, frame, config: {damping: 80}, durationInFrames: 20});
	const numScale = interpolate(sp, [0, 1], [0.8, 1]);
	const numOpacity = interpolate(sp, [0, 1], [0, 1]);

	// Color: use threshold if set, otherwise always use numberColor
	const useThreshold = thresholdValue !== 0 && thresholdColor;
	const activeColor = useThreshold && currentValue >= thresholdValue ? thresholdColor : numberColor;

	return (
		<AbsoluteFill style={{...getBackgroundStyle(bgType, bgColor, bgGradient), overflow: 'hidden'}}>
			<BackgroundLayer
				bgType={bgType} bgColor={bgColor} bgGradient={bgGradient} bgVideoSrc={bgVideoSrc}
				bgNoiseSpeed={bgNoiseSpeed} bgNoiseColor1={bgNoiseColor1} bgNoiseColor2={bgNoiseColor2}
				width={width} height={height} frame={frame} renderMode={renderMode} playbackRate={playbackRate}
			/>

			{/* Main video (with filter) */}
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

			{/* Content */}
			<div style={{
				position: 'absolute', inset: 0,
				display: 'flex', flexDirection: 'column',
				alignItems: 'center', justifyContent: 'center',
				gap: 0,
			}}>
				{/* Title */}
				{titleCn && (
					<div style={{
						fontSize: titleCnSize, color: titleCnColor,
						fontWeight: 700, fontFamily: 'sans-serif',
						letterSpacing: 8,
						marginBottom: 4,
					}}>
						{titleCn}
					</div>
				)}
				{titleEn && (
					<div style={{
						fontSize: titleEnSize, color: titleEnColor,
						fontWeight: 500, fontFamily: 'sans-serif',
						fontStyle: 'italic',
						letterSpacing: 2,
						marginBottom: 20,
					}}>
						{titleEn}
					</div>
				)}

				{/* Animated number */}
				<div style={{
					fontSize: numberSize,
					fontWeight: numberWeight,
					color: activeColor,
					fontFamily: 'sans-serif',
					lineHeight: 1,
					transform: `scale(${numScale})`,
					opacity: numOpacity,
					textShadow: '0 4px 40px rgba(0,0,0,0.3)',
				}}>
					{prefix}{displayValue}{suffix}
				</div>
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
