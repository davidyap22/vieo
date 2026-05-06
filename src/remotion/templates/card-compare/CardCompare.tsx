import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {z} from 'zod';
import {
	BackgroundLayer, backgroundSchema, getBackgroundStyle,
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	WebcamPiP, webcamSchema,
	HalftoneOverlay, halftoneSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

const IMAGE_EXTS = /\.(jpg|jpeg|png|gif|webp|bmp|svg|avif)(\?|#|$)/i;
function isImageSrc(src: string) { return IMAGE_EXTS.test(src); }

export const cardCompareSchema = z.object({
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
	/** Card 1 */
	card1Year: z.string().default('1830 - 1856'),
	card1Title: z.string().default('委内瑞拉国'),
	card1Subtitle: z.string().default('States of Venezuela'),
	card1MediaSrc: z.string().default(''),
	card1BgSrc: z.string().default(''),
	card1LightOn: z.number().default(0),
	card1LightOff: z.number().default(0),
	/** Card 2 */
	card2Year: z.string().default('1856 - 1864'),
	card2Title: z.string().default('委内瑞拉共和国'),
	card2Subtitle: z.string().default('Republic of Venezuela'),
	card2MediaSrc: z.string().default(''),
	card2BgSrc: z.string().default(''),
	card2LightOn: z.number().default(3),
	card2LightOff: z.number().default(0),
	/** Card style */
	cardBgColor: z.string().default('rgba(20,20,20,0.9)'),
	cardBorderColor: z.string().default('rgba(200,170,80,0.3)'),
	cardYearColor: z.string().default('#c8aa50'),
	cardTitleSize: z.number().default(48),
	cardTitleColor: z.string().default('#ffffff'),
	cardSubtitleSize: z.number().default(22),
	cardSubtitleColor: z.string().default('rgba(255,255,255,0.7)'),
	cardWidth: z.number().default(480),
	cardHeight: z.number().default(520),
	cardGap: z.number().default(80),
	cardRadius: z.number().default(16),
	/** Animation */
	card1Delay: z.number().default(0),
	card2Delay: z.number().default(1),
	highlightDimOpacity: z.number().default(40),
	/** Active border glow */
	activeBorderColor: z.string().default('#c8aa50'),
	activeBorderWidth: z.number().default(2),
	activeGlowSpread: z.number().default(15),
	activeBrightness: z.number().default(120),
	arrowColor: z.string().default('rgba(255,255,255,0.6)'),
});

export type CardCompareProps = z.infer<typeof cardCompareSchema>;

/** Decorative corner ornament */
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

/** Render image or video based on file extension */
function MediaContent({src, renderMode, playbackRate, style}: {src: string; renderMode: 'preview' | 'render'; playbackRate: number; style: React.CSSProperties}) {
	if (isImageSrc(src)) {
		return <Img src={src} style={style} />;
	}
	return <SmartVideo renderMode={renderMode} src={src} playbackRate={playbackRate} style={style} />;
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

export const CardCompare: React.FC<CardCompareProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		bgType, bgColor, bgGradient, bgVideoSrc,
		bgNoiseSpeed, bgNoiseColor1, bgNoiseColor2,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		webcamSrc, webcamImageSrc, webcamWidth, webcamHeight, webcamScale,
		webcamPosX, webcamPosY, webcamRotation,
		webcamBorderRadius, webcamBorderColor, webcamZoom, webcamOffsetY, webcamEntrance,
		halftoneSize, halftoneSpacing, halftoneOpacity,
		mainVideoSrc, mainImageSrc, mainDurationInFrames,
		card1Year, card1Title, card1Subtitle, card1MediaSrc, card1BgSrc,
		card1LightOn, card1LightOff,
		card2Year, card2Title, card2Subtitle, card2MediaSrc, card2BgSrc,
		card2LightOn, card2LightOff,
		cardBgColor, cardBorderColor, cardYearColor,
		cardTitleSize, cardTitleColor, cardSubtitleSize, cardSubtitleColor,
		cardWidth, cardHeight, cardGap, cardRadius,
		card1Delay, card2Delay, highlightDimOpacity,
		activeBorderColor, activeBorderWidth, activeGlowSpread, activeBrightness,
		arrowColor,
	} = props;
	const mainVideoStartFrom = (props as Record<string, unknown>).mainVideoStartFrom as number | undefined;
	const mainVideoEndAt = (props as Record<string, unknown>).mainVideoEndAt as number | undefined;
	const mainVideoMuted = (props as Record<string, unknown>).mainVideoMuted as boolean | undefined;
	const webcamStartFrom = (props as Record<string, unknown>).webcamStartFrom as number | undefined;
	const webcamEndAt = (props as Record<string, unknown>).webcamEndAt as number | undefined;
	const webcamMuted = (props as Record<string, unknown>).webcamMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();

	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});
	const mainEnded = mainDurationInFrames > 0 && frame >= mainDurationInFrames;
	const dimAlpha = (highlightDimOpacity ?? 40) / 100;

	// Card 1 entrance (delayed) — card1Delay is in seconds
	const card1DelayFrames = Math.round(card1Delay * fps);
	const card1Frame = Math.max(0, frame - card1DelayFrames);
	const card1Sp = spring({fps, frame: card1Frame, config: {damping: 60, stiffness: 120}, durationInFrames: 25});
	const card1X = interpolate(card1Sp, [0, 1], [-100, 0]);
	const card1Opacity = interpolate(card1Sp, [0, 1], [0, 1]);

	// Card 2 entrance (delayed) — card2Delay is in seconds
	const card2DelayFrames = Math.round(card2Delay * fps);
	const card2Frame = Math.max(0, frame - card2DelayFrames);
	const card2Sp = spring({fps, frame: card2Frame, config: {damping: 60, stiffness: 120}, durationInFrames: 25});
	const card2X = interpolate(card2Sp, [0, 1], [100, 0]);
	const card2Opacity = interpolate(card2Sp, [0, 1], [0, 1]);

	// Highlight per card
	const card1Highlight = calcHighlight(frame, fps, card1LightOn, card1LightOff, dimAlpha);
	const card2Highlight = calcHighlight(frame, fps, card2LightOn, card2LightOff, dimAlpha);

	// Arrow entrance
	const arrowFrame = Math.max(0, frame - card2DelayFrames + 10);
	const arrowSp = spring({fps, frame: arrowFrame, config: {damping: 80}, durationInFrames: 20});
	const arrowOpacity = interpolate(arrowSp, [0, 1], [0, 1]);
	const arrowScale = interpolate(arrowSp, [0, 1], [0.5, 1]);

	const totalW = cardWidth * 2 + cardGap;
	const startX = (width - totalW) / 2;
	const cardY = (height - cardHeight) / 2 - 20;
	const imageH = cardHeight - 200;

	const renderCard = (
		year: string, title: string, subtitle: string,
		mediaSrc: string, bgSrc: string,
		x: number, opacity: number, offsetX: number, highlight: number,
	) => {
		const isActive = highlight > 0.6;
		const borderW = isActive ? (activeBorderWidth ?? 2) : 1;
		const borderColor = isActive ? activeBorderColor : cardBorderColor;
		const glowPx = Math.round((activeGlowSpread ?? 15) * highlight);
		const maxBright = (activeBrightness ?? 120) / 100;
		const brightness = interpolate(highlight, [0, 1], [0.4, maxBright]);

		// Border glow: multiple inset/outset shadows hugging the border
		const borderGlow = isActive
			? `0 0 ${glowPx}px ${activeBorderColor}, inset 0 0 ${glowPx}px ${activeBorderColor}40`
			: 'none';

		return (
		<div style={{
			position: 'absolute',
			left: x + offsetX,
			top: cardY,
			width: cardWidth,
			height: cardHeight,
			backgroundColor: bgSrc ? 'transparent' : cardBgColor,
			borderRadius: cardRadius,
			border: `${borderW}px solid ${borderColor}`,
			boxShadow: borderGlow,
			opacity,
			filter: `brightness(${brightness})`,
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			padding: '24px 20px',
			overflow: 'hidden',
		}}>
			{/* Card background (image/video) */}
			{bgSrc ? (
				<div style={{position: 'absolute', inset: 0, zIndex: 0}}>
					<MediaContent src={bgSrc} renderMode={renderMode} playbackRate={playbackRate} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
					<div style={{position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)'}} />
				</div>
			) : null}

			{/* Year label */}
			<div style={{
				fontSize: 18, color: cardYearColor,
				fontFamily: 'sans-serif', fontWeight: 500,
				letterSpacing: 4, marginBottom: 8,
				position: 'relative', zIndex: 1,
			}}>
				{year}
			</div>

			{/* Title */}
			<div style={{
				fontSize: cardTitleSize, color: cardTitleColor,
				fontFamily: 'sans-serif', fontWeight: 800,
				letterSpacing: 6, marginBottom: 4,
				textAlign: 'center',
				position: 'relative', zIndex: 1,
			}}>
				{title}
			</div>

			{/* Subtitle */}
			<div style={{
				fontSize: cardSubtitleSize, color: cardSubtitleColor,
				fontFamily: 'sans-serif', fontWeight: 400,
				fontStyle: 'italic', marginBottom: 16,
				textAlign: 'center',
				position: 'relative', zIndex: 1,
			}}>
				{subtitle}
			</div>

			{/* Divider ornament */}
			<svg width={cardWidth - 40} height={12} style={{marginBottom: 12, opacity: 0.4, position: 'relative', zIndex: 1}}>
				<line x1={0} y1={6} x2={(cardWidth - 40) / 2 - 20} y2={6} stroke={borderColor} strokeWidth={0.5} />
				<circle cx={(cardWidth - 40) / 2} cy={6} r={3} fill={borderColor} />
				<line x1={(cardWidth - 40) / 2 + 20} y1={6} x2={cardWidth - 40} y2={6} stroke={borderColor} strokeWidth={0.5} />
			</svg>

			{/* Media area: auto-detect image or video */}
			{mediaSrc ? (
				<div style={{
					width: cardWidth - 48, height: imageH,
					borderRadius: 8, overflow: 'hidden',
					border: `1px solid ${borderColor}`,
					position: 'relative', zIndex: 1,
				}}>
					<MediaContent src={mediaSrc} renderMode={renderMode} playbackRate={playbackRate} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</div>
			) : (
				<div style={{
					width: cardWidth - 48, height: imageH,
					borderRadius: 8,
					background: 'rgba(255,255,255,0.05)',
					display: 'flex', alignItems: 'center', justifyContent: 'center',
					color: 'rgba(255,255,255,0.2)', fontSize: 14, fontFamily: 'sans-serif',
					position: 'relative', zIndex: 1,
				}}>
					上传图片/视频
				</div>
			)}

			{/* Corner ornaments */}
			<svg width={cardWidth} height={cardHeight} style={{position: 'absolute', top: 0, left: 0, pointerEvents: 'none', zIndex: 2}}>
				<CornerOrnament x={8} y={8} flipX={false} flipY={false} color={borderColor} />
				<CornerOrnament x={cardWidth - 8} y={8} flipX={true} flipY={false} color={borderColor} />
				<CornerOrnament x={cardWidth - 8} y={cardHeight - 8} flipX={true} flipY={true} color={borderColor} />
				<CornerOrnament x={8} y={cardHeight - 8} flipX={false} flipY={true} color={borderColor} />
			</svg>
		</div>
	);};

	return (
		<AbsoluteFill style={{...getBackgroundStyle(bgType, bgColor, bgGradient), overflow: 'hidden'}}>
			<BackgroundLayer
				bgType={bgType} bgColor={bgColor} bgGradient={bgGradient} bgVideoSrc={bgVideoSrc}
				bgNoiseSpeed={bgNoiseSpeed} bgNoiseColor1={bgNoiseColor1} bgNoiseColor2={bgNoiseColor2}
				width={width} height={height} frame={frame} renderMode={renderMode} playbackRate={playbackRate}
			/>

			{!mainEnded && mainVideoSrc ? (
				<div style={{position: 'absolute', inset: 0, filter: filterCSS}}>
					<SmartVideo renderMode={renderMode} src={mainVideoSrc} playbackRate={playbackRate} startFrom={mainVideoStartFrom ? Math.round(mainVideoStartFrom * fps) : undefined} endAt={mainVideoEndAt ? Math.round(mainVideoEndAt * fps) : undefined} muted={mainVideoMuted} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</div>
			) : mainImageSrc ? (
				<div style={{position: 'absolute', inset: 0, filter: filterCSS}}>
					<Img src={mainImageSrc} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</div>
			) : null}

			<HalftoneOverlay width={width} height={height} dotSize={halftoneSize} spacing={halftoneSpacing} opacity={halftoneOpacity} />
			<div style={{position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.35)'}} />

			{renderCard(card1Year, card1Title, card1Subtitle, card1MediaSrc, card1BgSrc, startX, card1Opacity, card1X, card1Highlight)}

			{/* Arrow */}
			<div style={{
				position: 'absolute',
				left: startX + cardWidth + (cardGap - 40) / 2,
				top: cardY + cardHeight / 2 - 20,
				width: 40, height: 40,
				display: 'flex', alignItems: 'center', justifyContent: 'center',
				opacity: arrowOpacity, transform: `scale(${arrowScale})`,
			}}>
				<svg width={36} height={36} viewBox="0 0 36 36">
					<path d="M8,18 L22,18 M18,12 L24,18 L18,24" stroke={arrowColor} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
					<path d="M12,18 L26,18 M22,12 L28,18 L22,24" stroke={arrowColor} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.5} />
				</svg>
			</div>

			{renderCard(card2Year, card2Title, card2Subtitle, card2MediaSrc, card2BgSrc, startX + cardWidth + cardGap, card2Opacity, card2X, card2Highlight)}

			<WebcamPiP
				renderMode={renderMode} webcamSrc={webcamSrc} webcamImageSrc={webcamImageSrc}
				webcamWidth={webcamWidth} webcamHeight={webcamHeight} webcamScale={webcamScale}
				webcamPosX={webcamPosX} webcamPosY={webcamPosY} webcamRotation={webcamRotation}
				webcamBorderRadius={webcamBorderRadius} webcamBorderColor={webcamBorderColor}
				webcamZoom={webcamZoom} webcamOffsetY={webcamOffsetY} webcamEntrance={webcamEntrance}
				frame={frame} fps={fps} playbackRate={playbackRate}
				webcamStartFrom={webcamStartFrom}
				webcamEndAt={webcamEndAt}
				webcamMuted={webcamMuted}
			/>

			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
