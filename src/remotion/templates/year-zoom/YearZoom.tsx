import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {z} from 'zod';
import {
	BackgroundLayer, backgroundSchema, getBackgroundStyle,
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

export const yearZoomSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...backgroundSchema.shape,
	...subtitleSchema.shape,
	mainVideoSrc: z.string().default(''),
	mainDurationInFrames: z.number().default(0),
	/** Year text */
	yearStart: z.number().default(2008),
	yearEnd: z.number().default(2008),
	yearColor: z.string().default('#ffffff'),
	yearFontWeight: z.number().default(900),
	/** Scale: start huge, end at normal */
	scaleStart: z.number().default(800),
	scaleEnd: z.number().default(100),
	/** Final font size at scaleEnd=100% */
	yearFontSize: z.number().default(280),
	/** Animation timing */
	zoomDuration: z.number().default(1.5),
	zoomDelay: z.number().default(0),
	/** Year roll */
	rollDelay: z.number().default(2),     // seconds after start — when rolling begins
	rollDuration: z.number().default(1.5), // seconds for the roll animation
	rollDirection: z.enum(['up', 'down']).default('up'), // scroll direction
	/** Glow effect */
	glowEnabled: z.boolean().default(true),
	glowColor: z.string().default('#ffffff'),
	glowIntensity: z.number().default(60),
	/** Grid background */
	gridEnabled: z.boolean().default(true),
	gridColor: z.string().default('rgba(255,255,255,0.08)'),
	gridSize: z.number().default(48),
	gridLineWidth: z.number().default(1),
});

export type YearZoomProps = z.infer<typeof yearZoomSchema>;

/** SVG grid pattern overlay */
function GridOverlay({color, size, lineWidth, width, height}: {color: string; size: number; lineWidth: number; width: number; height: number}) {
	return (
		<svg width={width} height={height} style={{position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none'}}>
			<defs>
				<pattern id="year-grid" width={size} height={size} patternUnits="userSpaceOnUse">
					<path d={`M ${size} 0 L 0 0 0 ${size}`} fill="none" stroke={color} strokeWidth={lineWidth} />
				</pattern>
			</defs>
			<rect width="100%" height="100%" fill="url(#year-grid)" />
		</svg>
	);
}

/** Year text style (shared) */
function yearStyle(fontSize: number, fontWeight: number, color: string, textShadow: string): React.CSSProperties {
	return {
		fontSize, fontFamily: 'sans-serif', fontWeight, color,
		letterSpacing: 8, lineHeight: 1, whiteSpace: 'nowrap', textShadow,
	};
}

export const YearZoom: React.FC<YearZoomProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		bgType, bgColor, bgGradient, bgVideoSrc,
		bgNoiseSpeed, bgNoiseColor1, bgNoiseColor2,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		mainVideoSrc, mainDurationInFrames,
		yearStart, yearEnd, yearColor, yearFontWeight, yearFontSize,
		scaleStart, scaleEnd, zoomDuration, zoomDelay,
		rollDelay, rollDuration, rollDirection,
		glowEnabled, glowColor, glowIntensity,
		gridEnabled, gridColor, gridSize, gridLineWidth,
	} = props;
	const mainVideoStartFrom = (props as Record<string, unknown>).mainVideoStartFrom as number | undefined;
	const mainVideoEndAt = (props as Record<string, unknown>).mainVideoEndAt as number | undefined;
	const mainVideoMuted = (props as Record<string, unknown>).mainVideoMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();

	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});
	const mainEnded = mainDurationInFrames > 0 && frame >= mainDurationInFrames;

	// Zoom animation
	const delayFrames = Math.round(zoomDelay * fps);
	const zoomFrames = Math.round(zoomDuration * fps);
	const zoomFrame = Math.max(0, frame - delayFrames);

	const sp = spring({fps, frame: zoomFrame, config: {damping: 80, stiffness: 60}, durationInFrames: zoomFrames});

	const startScale = scaleStart / 100;
	const endScale = scaleEnd / 100;
	const currentScale = interpolate(sp, [0, 1], [startScale, endScale]);

	// Year roll: build array of years
	const years: number[] = [];
	if (yearStart <= yearEnd) {
		for (let y = yearStart; y <= yearEnd; y++) years.push(y);
	} else {
		for (let y = yearStart; y >= yearEnd; y--) years.push(y);
	}
	const hasRoll = years.length > 1;
	const totalSteps = years.length - 1;

	// Roll progress (0 = first year, 1 = last year)
	const rollStartFrame = Math.round(rollDelay * fps);
	const rollFrameCount = Math.max(1, Math.round(rollDuration * fps));
	const rollEndFrame = rollStartFrame + rollFrameCount;
	const rollProgress = hasRoll
		? interpolate(frame, [rollStartFrame, rollEndFrame], [0, 1], {
			extrapolateLeft: 'clamp',
			extrapolateRight: 'clamp',
			easing: Easing.out(Easing.cubic),
		})
		: 0;

	// Current year index (continuous for smooth scrolling)
	const currentYearIdx = rollProgress * totalSteps;
	// The line height for each year slot (in px, before scale)
	const slotHeight = yearFontSize * 1.2;

	// Glow fades in as text settles (and stays during roll)
	const glowOpacity = glowEnabled
		? interpolate(sp, [0.3, 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
		: 0;

	const glowBlur = glowIntensity * glowOpacity;
	const textShadow = glowEnabled
		? `0 0 ${glowBlur}px ${glowColor}, 0 0 ${glowBlur * 2}px ${glowColor}40, 0 0 ${glowBlur * 3}px ${glowColor}20`
		: 'none';

	// For the rolling visual effect: offset from center for the "slot" feel
	const fractional = currentYearIdx - Math.floor(currentYearIdx);
	const rollOffsetY = fractional * slotHeight;
	const nearIdx = Math.floor(currentYearIdx);
	const nextIdx = Math.min(nearIdx + 1, totalSteps);

	const ys = yearStyle(yearFontSize, yearFontWeight, yearColor, textShadow);

	// Rolling: for "down" direction, next year is placed above current,
	// container starts offset by -slotHeight and slides down.
	const isUp = rollDirection === 'up';
	const rollTranslateY = isUp ? -rollOffsetY : (rollOffsetY - slotHeight);

	return (
		<AbsoluteFill style={{...getBackgroundStyle(bgType, bgColor, bgGradient), overflow: 'hidden'}}>
			<BackgroundLayer
				bgType={bgType} bgColor={bgColor} bgGradient={bgGradient} bgVideoSrc={bgVideoSrc}
				bgNoiseSpeed={bgNoiseSpeed} bgNoiseColor1={bgNoiseColor1} bgNoiseColor2={bgNoiseColor2}
				width={width} height={height} frame={frame} renderMode={renderMode} playbackRate={playbackRate}
			/>

			{/* Grid overlay */}
			{gridEnabled && (
				<GridOverlay color={gridColor} size={gridSize} lineWidth={gridLineWidth} width={width} height={height} />
			)}

			{/* Full-screen main video */}
			{!mainEnded && mainVideoSrc ? (
				<div style={{position: 'absolute', inset: 0, zIndex: 2, filter: filterCSS}}>
					<SmartVideo renderMode={renderMode} src={mainVideoSrc} playbackRate={playbackRate} startFrom={mainVideoStartFrom ? Math.round(mainVideoStartFrom * fps) : undefined} endAt={mainVideoEndAt ? Math.round(mainVideoEndAt * fps) : undefined} muted={mainVideoMuted} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</div>
			) : null}

			{/* Year text */}
			<div style={{
				position: 'absolute', inset: 0, zIndex: 3,
				display: 'flex', alignItems: 'center', justifyContent: 'center',
				pointerEvents: 'none',
				overflow: 'hidden',
			}}>
				<div style={{transform: `scale(${currentScale})`}}>
					{!hasRoll || rollProgress === 0 ? (
						<div style={ys}>{yearStart}</div>
					) : rollProgress >= 1 ? (
						<div style={ys}>{yearEnd}</div>
					) : (
						<div style={{height: slotHeight, overflow: 'hidden', position: 'relative'}}>
							<div style={{transform: `translateY(${rollTranslateY}px)`}}>
								{isUp ? (
									<>
										<div style={{height: slotHeight, display: 'flex', alignItems: 'center', justifyContent: 'center', ...ys, opacity: 1 - fractional}}>
											{years[nearIdx]}
										</div>
										<div style={{height: slotHeight, display: 'flex', alignItems: 'center', justifyContent: 'center', ...ys, opacity: fractional}}>
											{years[nextIdx]}
										</div>
									</>
								) : (
									<>
										<div style={{height: slotHeight, display: 'flex', alignItems: 'center', justifyContent: 'center', ...ys, opacity: fractional}}>
											{years[nextIdx]}
										</div>
										<div style={{height: slotHeight, display: 'flex', alignItems: 'center', justifyContent: 'center', ...ys, opacity: 1 - fractional}}>
											{years[nearIdx]}
										</div>
									</>
								)}
							</div>
						</div>
					)}
				</div>
			</div>

			{/* Radial vignette to enhance the glow focus */}
			{glowEnabled && (
				<div style={{
					position: 'absolute', inset: 0, zIndex: 4,
					background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.6) 100%)',
					opacity: glowOpacity * 0.7,
					pointerEvents: 'none',
				}} />
			)}

			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
