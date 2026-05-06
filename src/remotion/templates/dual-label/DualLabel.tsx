import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {z} from 'zod';
import {
	BackgroundLayer, backgroundSchema, getBackgroundStyle,
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

export const dualLabelSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...backgroundSchema.shape,
	...subtitleSchema.shape,
	mainVideoSrc: z.string().default(''),
	mainDurationInFrames: z.number().default(0),
	/** Card 1 (left) */
	card1Title: z.string().default('汇率下跌'),
	card1Subtitle: z.string().default('Exchange Rate Depreciation'),
	card1Color1: z.string().default('rgba(60,140,160,0.75)'),
	card1Color2: z.string().default('rgba(40,60,120,0.75)'),
	card1PosX: z.number().default(279),
	card1PosY: z.number().default(380),
	card1Appear: z.number().default(0),
	card1LightOn: z.number().default(0),
	card1LightOff: z.number().default(0),
	/** Card 2 (right) */
	card2Title: z.string().default('物价上涨'),
	card2Subtitle: z.string().default('Inflation'),
	card2Color1: z.string().default('rgba(160,60,80,0.75)'),
	card2Color2: z.string().default('rgba(120,40,60,0.75)'),
	card2PosX: z.number().default(1280),
	card2PosY: z.number().default(380),
	card2Appear: z.number().default(0),
	card2LightOn: z.number().default(0),
	card2LightOff: z.number().default(0),
	/** Card style */
	cardWidth: z.number().default(420),
	cardHeight: z.number().default(260),
	cardRadius: z.number().default(16),
	cardTitleSize: z.number().default(48),
	cardTitleColor: z.string().default('#ffffff'),
	cardSubtitleSize: z.number().default(20),
	cardSubtitleColor: z.string().default('rgba(255,255,255,0.8)'),
	cardBorderColor: z.string().default('rgba(200,170,80,0.3)'),
	/** Active highlight */
	activeBorderColor: z.string().default('#c8aa50'),
	activeBorderWidth: z.number().default(2),
	activeGlowSpread: z.number().default(15),
	activeBrightness: z.number().default(120),
	highlightDimOpacity: z.number().default(40),
});

export type DualLabelProps = z.infer<typeof dualLabelSchema>;

/** Decorative corner ornament (reused from CardCompare) */
function CornerOrnament({x, y, flipX, flipY, color}: {x: number; y: number; flipX: boolean; flipY: boolean; color: string}) {
	const sx = flipX ? -1 : 1;
	const sy = flipY ? -1 : 1;
	return (
		<g transform={`translate(${x},${y}) scale(${sx},${sy})`}>
			<path d="M0,0 L20,0 M0,0 L0,20" stroke={color} strokeWidth={1.5} fill="none" opacity={0.6} />
			<path d="M3,8 Q3,3 8,3" stroke={color} strokeWidth={1} fill="none" opacity={0.4} />
		</g>
	);
}

/** Top ornament decoration for a card */
function TopOrnament({width, color}: {width: number; color: string}) {
	const cx = width / 2;
	return (
		<svg width={width} height={20} style={{position: 'absolute', top: -10, left: 0, pointerEvents: 'none', zIndex: 3}}>
			<line x1={cx - 60} y1={10} x2={cx - 12} y2={10} stroke={color} strokeWidth={1} opacity={0.5} />
			<path d={`M${cx - 8},6 L${cx},2 L${cx + 8},6 L${cx + 8},14 L${cx},18 L${cx - 8},14 Z`} fill="none" stroke={color} strokeWidth={1} opacity={0.6} />
			<circle cx={cx} cy={10} r={2.5} fill={color} opacity={0.5} />
			<line x1={cx + 12} y1={10} x2={cx + 60} y2={10} stroke={color} strokeWidth={1} opacity={0.5} />
		</svg>
	);
}

/** Calculate highlight value for a card based on lightOn/lightOff times */
function calcHighlight(frame: number, fps: number, lightOn: number, lightOff: number, dimAlpha: number): number {
	const fade = 5;
	if (lightOn === 0 && lightOff === 0) return 1;
	const onFrame = lightOn * fps;
	const offFrame = lightOff > 0 ? lightOff * fps : Infinity;
	if (frame < onFrame - fade) return dimAlpha;
	if (frame < onFrame + fade) {
		return interpolate(frame, [onFrame - fade, onFrame + fade], [dimAlpha, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	}
	if (frame < offFrame - fade) return 1;
	if (frame < offFrame + fade) {
		return interpolate(frame, [offFrame - fade, offFrame + fade], [1, dimAlpha], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	}
	return dimAlpha;
}

export const DualLabel: React.FC<DualLabelProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		bgType, bgColor, bgGradient, bgVideoSrc,
		bgNoiseSpeed, bgNoiseColor1, bgNoiseColor2,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		mainVideoSrc, mainDurationInFrames,
		card1Title, card1Subtitle, card1Color1, card1Color2, card1PosX, card1PosY, card1Appear, card1LightOn, card1LightOff,
		card2Title, card2Subtitle, card2Color1, card2Color2, card2PosX, card2PosY, card2Appear, card2LightOn, card2LightOff,
		cardWidth, cardHeight, cardRadius,
		cardTitleSize, cardTitleColor, cardSubtitleSize, cardSubtitleColor,
		cardBorderColor,
		activeBorderColor, activeBorderWidth, activeGlowSpread, activeBrightness,
		highlightDimOpacity,
	} = props;
	const mainVideoStartFrom = (props as Record<string, unknown>).mainVideoStartFrom as number | undefined;
	const mainVideoEndAt = (props as Record<string, unknown>).mainVideoEndAt as number | undefined;
	const mainVideoMuted = (props as Record<string, unknown>).mainVideoMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();

	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});
	const mainEnded = mainDurationInFrames > 0 && frame >= mainDurationInFrames;
	const dimAlpha = (highlightDimOpacity ?? 40) / 100;

	// Card 1 entrance: slide from left
	const card1AppearFrame = Math.max(0, frame - Math.round(card1Appear * fps));
	const card1Sp = spring({fps, frame: card1AppearFrame, config: {damping: 60, stiffness: 120}, durationInFrames: 25});
	const card1X = interpolate(card1Sp, [0, 1], [-120, 0]);
	const card1Opacity = interpolate(card1Sp, [0, 1], [0, 1]);

	// Card 2 entrance: slide from right
	const card2AppearFrame = Math.max(0, frame - Math.round(card2Appear * fps));
	const card2Sp = spring({fps, frame: card2AppearFrame, config: {damping: 60, stiffness: 120}, durationInFrames: 25});
	const card2X = interpolate(card2Sp, [0, 1], [120, 0]);
	const card2Opacity = interpolate(card2Sp, [0, 1], [0, 1]);

	// Highlights
	const card1Highlight = calcHighlight(frame, fps, card1LightOn, card1LightOff, dimAlpha);
	const card2Highlight = calcHighlight(frame, fps, card2LightOn, card2LightOff, dimAlpha);

	// Gentle floating bob (sine wave, ~3s period, 6px amplitude, cards offset by half-cycle)
	// Only starts after card has fully appeared (appear + ~0.8s entrance spring)
	const bobAmplitude = 6;
	const bobPeriod = fps * 3;
	const card1BobStart = Math.round(card1Appear * fps) + 25;
	const card2BobStart = Math.round(card2Appear * fps) + 25;
	const card1Bob = frame > card1BobStart
		? Math.sin(((frame - card1BobStart) / bobPeriod) * Math.PI * 2) * bobAmplitude
		: 0;
	const card2Bob = frame > card2BobStart
		? Math.sin(((frame - card2BobStart) / bobPeriod) * Math.PI * 2 + Math.PI) * bobAmplitude
		: 0;

	const renderCard = (
		title: string, subtitle: string, gradient: string,
		posX: number, posY: number, offsetX: number, bobY: number, opacity: number, highlight: number,
	) => {
		const isActive = highlight > 0.6;
		const borderW = isActive ? (activeBorderWidth ?? 2) : 1;
		const bColor = isActive ? activeBorderColor : cardBorderColor;
		const glowPx = Math.round((activeGlowSpread ?? 15) * highlight);
		const maxBright = (activeBrightness ?? 120) / 100;
		const brightness = interpolate(highlight, [0, 1], [0.4, maxBright]);

		const borderGlow = isActive
			? `0 0 ${glowPx}px ${activeBorderColor}, inset 0 0 ${glowPx}px ${activeBorderColor}40`
			: 'none';

		return (
			<div style={{
				position: 'absolute',
				left: posX + offsetX,
				top: posY + bobY,
				width: cardWidth,
				height: cardHeight,
				borderRadius: cardRadius,
				border: `${borderW}px solid ${bColor}`,
				boxShadow: borderGlow,
				opacity,
				filter: `brightness(${brightness})`,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				justifyContent: 'center',
				padding: '30px 24px',
				overflow: 'hidden',
				backdropFilter: 'blur(12px)',
				WebkitBackdropFilter: 'blur(12px)',
			}}>
				{/* Gradient background */}
				<div style={{
					position: 'absolute', inset: 0, zIndex: 0,
					background: gradient,
					borderRadius: cardRadius,
				}} />

				{/* Top ornament */}
				<TopOrnament width={cardWidth} color={bColor} />

				{/* Title */}
				<div style={{
					fontSize: cardTitleSize, color: cardTitleColor,
					fontFamily: 'sans-serif', fontWeight: 800,
					letterSpacing: 6, marginBottom: 12,
					textAlign: 'center',
					position: 'relative', zIndex: 1,
					textShadow: '0 2px 8px rgba(0,0,0,0.5)',
				}}>
					{title}
				</div>

				{/* Divider ornament */}
				<svg width={cardWidth - 60} height={12} style={{marginBottom: 12, opacity: 0.5, position: 'relative', zIndex: 1}}>
					<line x1={0} y1={6} x2={(cardWidth - 60) / 2 - 16} y2={6} stroke={bColor} strokeWidth={0.5} />
					<circle cx={(cardWidth - 60) / 2} cy={6} r={2.5} fill={bColor} />
					<line x1={(cardWidth - 60) / 2 + 16} y1={6} x2={cardWidth - 60} y2={6} stroke={bColor} strokeWidth={0.5} />
				</svg>

				{/* Subtitle */}
				<div style={{
					fontSize: cardSubtitleSize, color: cardSubtitleColor,
					fontFamily: 'sans-serif', fontWeight: 400,
					fontStyle: 'italic',
					textAlign: 'center',
					position: 'relative', zIndex: 1,
					textShadow: '0 1px 4px rgba(0,0,0,0.4)',
				}}>
					{subtitle}
				</div>

				{/* Golden bottom border accent */}
				<div style={{
					position: 'absolute', bottom: 0, left: 0, right: 0,
					height: 3,
					background: `linear-gradient(90deg, transparent, ${activeBorderColor}, transparent)`,
					opacity: 0.7,
					zIndex: 2,
				}} />

				{/* Corner ornaments */}
				<svg width={cardWidth} height={cardHeight} style={{position: 'absolute', top: 0, left: 0, pointerEvents: 'none', zIndex: 2}}>
					<CornerOrnament x={8} y={8} flipX={false} flipY={false} color={bColor} />
					<CornerOrnament x={cardWidth - 8} y={8} flipX={true} flipY={false} color={bColor} />
					<CornerOrnament x={cardWidth - 8} y={cardHeight - 8} flipX={true} flipY={true} color={bColor} />
					<CornerOrnament x={8} y={cardHeight - 8} flipX={false} flipY={true} color={bColor} />
				</svg>
			</div>
		);
	};

	return (
		<AbsoluteFill style={{...getBackgroundStyle(bgType, bgColor, bgGradient), overflow: 'hidden'}}>
			<BackgroundLayer
				bgType={bgType} bgColor={bgColor} bgGradient={bgGradient} bgVideoSrc={bgVideoSrc}
				bgNoiseSpeed={bgNoiseSpeed} bgNoiseColor1={bgNoiseColor1} bgNoiseColor2={bgNoiseColor2}
				width={width} height={height} frame={frame} renderMode={renderMode} playbackRate={playbackRate}
			/>

			{/* Full-screen main video (presenter footage) */}
			{!mainEnded && mainVideoSrc ? (
				<div style={{position: 'absolute', inset: 0, filter: filterCSS}}>
					<SmartVideo renderMode={renderMode} src={mainVideoSrc} playbackRate={playbackRate} startFrom={mainVideoStartFrom ? Math.round(mainVideoStartFrom * fps) : undefined} endAt={mainVideoEndAt ? Math.round(mainVideoEndAt * fps) : undefined} muted={mainVideoMuted} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</div>
			) : null}

			{/* Left card */}
			{renderCard(card1Title, card1Subtitle, `linear-gradient(135deg, ${card1Color1}, ${card1Color2})`, card1PosX, card1PosY, card1X, card1Bob, card1Opacity, card1Highlight)}

			{/* Right card */}
			{renderCard(card2Title, card2Subtitle, `linear-gradient(135deg, ${card2Color1}, ${card2Color2})`, card2PosX, card2PosY, card2X, card2Bob, card2Opacity, card2Highlight)}

			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
