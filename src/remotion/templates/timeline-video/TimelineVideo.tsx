import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {z} from 'zod';
import {
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
	VignetteOverlay, vignetteSchema,
	FilmGrainOverlay, filmGrainSchema,
} from '@/remotion/components';

export const timelineVideoSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	...vignetteSchema.shape,
	...filmGrainSchema.shape,
	dustAmount: z.number().default(0),
	videoSrc: z.string().default(''),
	imageSrc: z.string().default(''),
	videoDurationInFrames: z.number().default(0),
	/** Top-left label */
	topLabel: z.string().default('影视片段'),
	topLabelSize: z.number().default(18),
	topLabelColor: z.string().default('rgba(255,255,255,0.7)'),
	/** Timeline config */
	startYear: z.number().default(1945),
	endYear: z.number().default(2005),
	yearInterval: z.number().default(5),
	ticksPerInterval: z.number().default(5),
	timelineHeight: z.number().default(60),
	timelineColor: z.string().default('rgba(255,255,255,0.8)'),
	timelineBgColor: z.string().default('rgba(0,0,0,0.4)'),
	timelineFontSize: z.number().default(18),
	/** Focus year: indicator hovers around this year (0 = scroll full range) */
	focusYear: z.number().default(0),
	/** Current year indicator */
	indicatorColor: z.string().default('rgba(255,255,255,0.9)'),
	/** Video adjustments */
	videoZoom: z.number().default(100),
	videoOffsetX: z.number().default(0),
	videoOffsetY: z.number().default(0),
});

export type TimelineVideoProps = z.infer<typeof timelineVideoSchema>;

const IMAGE_EXTS = /\.(jpg|jpeg|png|gif|webp|bmp|svg|avif)(\?|#|$)/i;
function isImageSrc(src: string) { return IMAGE_EXTS.test(src); }

export const TimelineVideo: React.FC<TimelineVideoProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		videoSrc, imageSrc, videoDurationInFrames,
		topLabel, topLabelSize, topLabelColor,
		startYear, endYear, yearInterval, ticksPerInterval,
		timelineHeight, timelineColor, timelineBgColor, timelineFontSize,
		focusYear, indicatorColor,
		vignetteStrength, vignetteColor,
		grainOpacity, scanlineOpacity, scanlineSpacing, flickerIntensity, dustAmount,
		videoZoom, videoOffsetX, videoOffsetY,
	} = props;
	const videoStartFrom = (props as Record<string, unknown>).videoStartFrom as number | undefined;
	const videoEndAt = (props as Record<string, unknown>).videoEndAt as number | undefined;
	const videoMuted = (props as Record<string, unknown>).videoMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width, height, durationInFrames} = useVideoConfig();

	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});
	const videoEnded = videoDurationInFrames > 0 && frame >= videoDurationInFrames;

	const contentStyle: React.CSSProperties = {
		width: '100%', height: '100%', objectFit: 'cover',
		transform: `scale(${videoZoom / 100}) translate(${videoOffsetX}%, ${videoOffsetY}%)`,
	};

	// Timeline calculation
	const totalYears = Math.max(endYear - startYear, 1);
	const pxPerInterval = 150;
	const pxPerYear = pxPerInterval / Math.max(yearInterval, 1);

	const centerX = width / 2;
	const yearToX = (year: number) => (year - startYear) * pxPerYear;

	// Determine current year position
	let currentYear: number;
	if (focusYear > 0 && focusYear >= startYear && focusYear <= endYear) {
		// Focus mode: slowly drift from focusYear to focusYear+1
		const drift = interpolate(frame, [0, durationInFrames - 1], [0, 1], {extrapolateRight: 'clamp'});
		currentYear = focusYear + drift;
	} else {
		// Scroll mode: progress through full range
		const progress = interpolate(frame, [0, durationInFrames - 1], [0, 1], {extrapolateRight: 'clamp'});
		currentYear = startYear + totalYears * progress;
	}

	const scrollOffset = centerX - yearToX(currentYear);

	// Extend range beyond visible edges so timeline is always full
	const visibleYearsHalf = (width / 2) / pxPerYear + yearInterval;
	const renderStartYear = Math.floor((startYear - visibleYearsHalf) / yearInterval) * yearInterval;
	const renderEndYear = Math.ceil((endYear + visibleYearsHalf) / yearInterval) * yearInterval;

	// Generate year labels (extended range)
	const years: number[] = [];
	for (let y = renderStartYear; y <= renderEndYear; y += yearInterval) {
		years.push(y);
	}

	// Generate tick marks (extended range)
	const ticks: {x: number; major: boolean}[] = [];
	const tickYearStep = yearInterval / ticksPerInterval;
	for (let y = renderStartYear; y <= renderEndYear; y += tickYearStep) {
		const x = yearToX(y);
		const isMajor = Math.abs(y % yearInterval) < 0.01;
		ticks.push({x, major: isMajor});
	}

	const timelineY = height - timelineHeight;

	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#000'}}>
			{/* Video with filters */}
			<div style={{position: 'absolute', inset: 0, filter: filterCSS}}>
				{!videoEnded && videoSrc ? (
					isImageSrc(videoSrc)
						? <Img src={videoSrc} style={contentStyle} />
						: <SmartVideo renderMode={renderMode} src={videoSrc} playbackRate={playbackRate} startFrom={videoStartFrom ? Math.round(videoStartFrom * fps) : undefined} endAt={videoEndAt ? Math.round(videoEndAt * fps) : undefined} muted={videoMuted} style={contentStyle} />
				) : imageSrc ? (
					<Img src={imageSrc} style={contentStyle} />
				) : (
					<div style={{width: '100%', height: '100%', background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555', fontSize: 18, fontFamily: 'sans-serif'}}>
						Upload Video
					</div>
				)}
			</div>

			{/* Film grain + scanlines + dust */}
			<FilmGrainOverlay
				width={width} height={height}
				grainOpacity={grainOpacity} scanlineOpacity={scanlineOpacity}
				scanlineSpacing={scanlineSpacing} flickerIntensity={flickerIntensity}
				dustAmount={dustAmount}
			/>

			{/* Vignette */}
			<VignetteOverlay width={width} height={height} strength={vignetteStrength} color={vignetteColor} />

			{/* Top-left label */}
			{topLabel && (
				<div style={{
					position: 'absolute', top: 16, left: 20,
					fontSize: topLabelSize, color: topLabelColor,
					fontFamily: 'sans-serif', fontWeight: 400,
				}}>
					{topLabel}
				</div>
			)}

			{/* Subtitles */}
			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>

			{/* Timeline bar */}
			<div style={{
				position: 'absolute',
				left: 0, top: timelineY,
				width, height: timelineHeight,
				backgroundColor: timelineBgColor,
				overflow: 'hidden',
			}}>
				{/* Scrolling timeline content */}
				<div style={{
					position: 'absolute',
					left: scrollOffset,
					top: 0,
					height: '100%',
				}}>
					{/* Year labels */}
					{years.map((y) => {
						const x = yearToX(y);
						return (
							<div
								key={y}
								style={{
									position: 'absolute',
									left: x,
									top: 6,
									transform: 'translateX(-50%)',
									fontSize: timelineFontSize,
									color: timelineColor,
									fontFamily: 'sans-serif',
									fontWeight: 500,
								}}
							>
								{y}
							</div>
						);
					})}

					{/* Tick marks */}
					{ticks.map((t, i) => (
						<div
							key={i}
							style={{
								position: 'absolute',
								left: t.x,
								bottom: 0,
								width: t.major ? 2 : 1,
								height: t.major ? 16 : 10,
								backgroundColor: timelineColor,
								opacity: t.major ? 0.8 : 0.4,
								transform: 'translateX(-50%)',
							}}
						/>
					))}
				</div>

				{/* Center indicator line */}
				<div style={{
					position: 'absolute',
					left: centerX - 1,
					top: 0,
					width: 2,
					height: '100%',
					backgroundColor: indicatorColor,
					zIndex: 1,
				}} />

				{/* Indicator dot */}
				<div style={{
					position: 'absolute',
					left: centerX,
					bottom: -4,
					width: 10,
					height: 10,
					borderRadius: '50%',
					backgroundColor: indicatorColor,
					transform: 'translateX(-50%)',
					zIndex: 1,
				}} />
			</div>
		</AbsoluteFill>
	);
};
