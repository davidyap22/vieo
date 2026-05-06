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

export const tripleCardSchema = z.object({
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
	card1LightOff: z.number().default(3),
	/** Card 2 */
	card2Year: z.string().default('1856 - 1864'),
	card2Title: z.string().default('委内瑞拉共和国'),
	card2Subtitle: z.string().default('Republic of Venezuela'),
	card2MediaSrc: z.string().default(''),
	card2BgSrc: z.string().default(''),
	card2LightOn: z.number().default(3),
	card2LightOff: z.number().default(6),
	/** Card 3 */
	card3Year: z.string().default('1864 - 1953'),
	card3Title: z.string().default('委内瑞拉合众国'),
	card3Subtitle: z.string().default('United States of Venezuela'),
	card3MediaSrc: z.string().default(''),
	card3BgSrc: z.string().default(''),
	card3LightOn: z.number().default(6),
	card3LightOff: z.number().default(0),
	/** Card style */
	cardBgColor: z.string().default('rgba(20,20,20,0.9)'),
	cardBorderColor: z.string().default('rgba(200,170,80,0.3)'),
	cardYearColor: z.string().default('#c8aa50'),
	cardTitleSize: z.number().default(42),
	cardTitleColor: z.string().default('#ffffff'),
	cardSubtitleSize: z.number().default(20),
	cardSubtitleColor: z.string().default('rgba(255,255,255,0.7)'),
	cardWidth: z.number().default(400),
	cardHeight: z.number().default(480),
	cardGap: z.number().default(60),
	cardRadius: z.number().default(16),
	/** Progressive scale */
	cardScaleStep: z.number().default(10),
	/** Animation — delays in seconds */
	card1Delay: z.number().default(0),
	card2Delay: z.number().default(0.67),
	card3Delay: z.number().default(1.33),
	highlightDimOpacity: z.number().default(40),
	/** Active border glow */
	activeBorderColor: z.string().default('#c8aa50'),
	activeBorderWidth: z.number().default(2),
	activeGlowSpread: z.number().default(15),
	activeBrightness: z.number().default(120),
	arrowColor: z.string().default('rgba(255,255,255,0.6)'),
});

export type TripleCardProps = z.infer<typeof tripleCardSchema>;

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

export const TripleCard: React.FC<TripleCardProps> = (props) => {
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
		card3Year, card3Title, card3Subtitle, card3MediaSrc, card3BgSrc,
		card3LightOn, card3LightOff,
		cardBgColor, cardBorderColor, cardYearColor,
		cardTitleSize, cardTitleColor, cardSubtitleSize, cardSubtitleColor,
		cardWidth, cardHeight, cardGap, cardRadius,
		cardScaleStep,
		card1Delay, card2Delay, card3Delay, highlightDimOpacity,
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

	// Card entrance animations (delays in seconds → frames)
	const card1DelayFrames = Math.round((card1Delay ?? 0) * fps);
	const card2DelayFrames = Math.round(card2Delay * fps);
	const card3DelayFrames = Math.round(card3Delay * fps);

	const card1Frame = Math.max(0, frame - card1DelayFrames);
	const card1Sp = spring({fps, frame: card1Frame, config: {damping: 60, stiffness: 120}, durationInFrames: 25});
	const card1EnterX = interpolate(card1Sp, [0, 1], [-120, 0]);
	const card1Opacity = interpolate(card1Sp, [0, 1], [0, 1]);

	const card2Frame = Math.max(0, frame - card2DelayFrames);
	const card2Sp = spring({fps, frame: card2Frame, config: {damping: 60, stiffness: 120}, durationInFrames: 25});
	const card2EnterX = interpolate(card2Sp, [0, 1], [0, 0]);
	const card2EnterY = interpolate(card2Sp, [0, 1], [60, 0]);
	const card2Opacity = interpolate(card2Sp, [0, 1], [0, 1]);

	const card3Frame = Math.max(0, frame - card3DelayFrames);
	const card3Sp = spring({fps, frame: card3Frame, config: {damping: 60, stiffness: 120}, durationInFrames: 25});
	const card3EnterX = interpolate(card3Sp, [0, 1], [120, 0]);
	const card3Opacity = interpolate(card3Sp, [0, 1], [0, 1]);

	// Highlight per card
	const card1Highlight = calcHighlight(frame, fps, card1LightOn, card1LightOff, dimAlpha);
	const card2Highlight = calcHighlight(frame, fps, card2LightOn, card2LightOff, dimAlpha);
	const card3Highlight = calcHighlight(frame, fps, card3LightOn, card3LightOff, dimAlpha);

	// Arrow 1 entrance
	const arrow1Frame = Math.max(0, frame - card2DelayFrames + 10);
	const arrow1Sp = spring({fps, frame: arrow1Frame, config: {damping: 80}, durationInFrames: 20});
	const arrow1Opacity = interpolate(arrow1Sp, [0, 1], [0, 1]);
	const arrow1Scale = interpolate(arrow1Sp, [0, 1], [0.5, 1]);

	// Arrow 2 entrance
	const arrow2Frame = Math.max(0, frame - card3DelayFrames + 10);
	const arrow2Sp = spring({fps, frame: arrow2Frame, config: {damping: 80}, durationInFrames: 20});
	const arrow2Opacity = interpolate(arrow2Sp, [0, 1], [0, 1]);
	const arrow2Scale = interpolate(arrow2Sp, [0, 1], [0.5, 1]);

	// ── 3D scene layout ──
	const _scaleStep = cardScaleStep; // kept for schema compat
	void _scaleStep;
	const imageH = cardHeight - 190;

	// Flat horizontal layout — 3 cards in a row, evenly spaced, centered vertically
	const totalW = cardWidth * 3 + cardGap * 2;
	const startX = (width - totalW) / 2;
	const centerY = (height - cardHeight) / 2;
	const cards3D = [
		{ scale: 1, rotateY: 0, rotateX: 0, translateZ: 0, x: startX / width,                          y: centerY / height, shadow: 15 },
		{ scale: 1, rotateY: 0, rotateX: 0, translateZ: 0, x: (startX + cardWidth + cardGap) / width,   y: centerY / height, shadow: 15 },
		{ scale: 1, rotateY: 0, rotateX: 0, translateZ: 0, x: (startX + (cardWidth + cardGap) * 2) / width, y: centerY / height, shadow: 15 },
	];

	const renderCard = (
		year: string, title: string, subtitle: string,
		mediaSrc: string, bgSrc: string,
		cardIdx: number, opacity: number, offsetX: number, offsetY: number,
		highlight: number,
	) => {
		const c3d = cards3D[cardIdx];
		const isActive = highlight > 0.6;
		const borderW = isActive ? (activeBorderWidth ?? 2) : 1;
		const borderClr = isActive ? activeBorderColor : cardBorderColor;
		const glowPx = Math.round((activeGlowSpread ?? 15) * highlight);
		const maxBright = (activeBrightness ?? 120) / 100;
		const brightness = interpolate(highlight, [0, 1], [0.4, maxBright]);
		const activeGlow = isActive
			? `0 0 ${glowPx}px ${activeBorderColor}, inset 0 0 ${glowPx}px ${activeBorderColor}40`
			: 'none';
		// Depth shadow: dark shadow offset based on card angle
		const depthShadow = `${-c3d.rotateY * 0.8}px ${8 + c3d.shadow * 0.3}px ${c3d.shadow}px rgba(0,0,0,0.6)`;
		const combinedShadow = activeGlow !== 'none' ? `${activeGlow}, ${depthShadow}` : depthShadow;

		return (
		<div style={{
			position: 'absolute',
			left: c3d.x * width + offsetX,
			top: c3d.y * height + offsetY,
			width: cardWidth,
			height: cardHeight,
			backgroundColor: bgSrc ? 'transparent' : cardBgColor,
			borderRadius: cardRadius,
			border: `${borderW}px solid ${borderClr}`,
			boxShadow: combinedShadow,
			opacity,
			filter: `brightness(${brightness})`,
			transform: `scale(${c3d.scale}) rotateY(${c3d.rotateY}deg) rotateX(${c3d.rotateX}deg) translateZ(${c3d.translateZ}px)`,
			transformOrigin: 'center center',
			zIndex: cardIdx + 1,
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
				<line x1={0} y1={6} x2={(cardWidth - 40) / 2 - 20} y2={6} stroke={borderClr} strokeWidth={0.5} />
				<circle cx={(cardWidth - 40) / 2} cy={6} r={3} fill={borderClr} />
				<line x1={(cardWidth - 40) / 2 + 20} y1={6} x2={cardWidth - 40} y2={6} stroke={borderClr} strokeWidth={0.5} />
			</svg>

			{/* Media area */}
			{mediaSrc ? (
				<div style={{
					width: cardWidth - 48, height: imageH,
					borderRadius: 8, overflow: 'hidden',
					border: `1px solid ${borderClr}`,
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
				<CornerOrnament x={8} y={8} flipX={false} flipY={false} color={borderClr} />
				<CornerOrnament x={cardWidth - 8} y={8} flipX={true} flipY={false} color={borderClr} />
				<CornerOrnament x={cardWidth - 8} y={cardHeight - 8} flipX={true} flipY={true} color={borderClr} />
				<CornerOrnament x={8} y={cardHeight - 8} flipX={false} flipY={true} color={borderClr} />
			</svg>
		</div>
	);};

	const renderArrow = (fromIdx: number, toIdx: number, opacity: number, scale: number) => {
		const from = cards3D[fromIdx];
		const to = cards3D[toIdx];
		// Position arrow between the two cards
		const ax = ((from.x + to.x) / 2) * width + cardWidth * from.scale * 0.5;
		const ay = ((from.y + to.y) / 2) * height + cardHeight * 0.45;
		return (
			<div style={{
				position: 'absolute',
				left: ax,
				top: ay,
				width: 40, height: 40,
				display: 'flex', alignItems: 'center', justifyContent: 'center',
				opacity, transform: `scale(${scale})`,
				zIndex: 10,
			}}>
				<svg width={36} height={36} viewBox="0 0 36 36">
					<path d="M8,18 L22,18 M18,12 L24,18 L18,24" stroke={arrowColor} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
					<path d="M12,18 L26,18 M22,12 L28,18 L22,24" stroke={arrowColor} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.5} />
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

			{/* 3D perspective scene container */}
			<div style={{
				position: 'absolute', inset: 0,
				perspective: 1200,
				perspectiveOrigin: '55% 50%',
				transformStyle: 'preserve-3d' as const,
			}}>
				{/* Card 1 (left, smallest, angled inward) */}
				{renderCard(card1Year, card1Title, card1Subtitle, card1MediaSrc, card1BgSrc,
					0, card1Opacity, card1EnterX, 0, card1Highlight)}

				{/* Arrow 1 */}
				{renderArrow(0, 1, arrow1Opacity, arrow1Scale)}

				{/* Card 2 (center, forward, slight angle) */}
				{renderCard(card2Year, card2Title, card2Subtitle, card2MediaSrc, card2BgSrc,
					1, card2Opacity, card2EnterX, card2EnterY, card2Highlight)}

				{/* Arrow 2 */}
				{renderArrow(1, 2, arrow2Opacity, arrow2Scale)}

				{/* Card 3 (right, largest, angled inward) */}
				{renderCard(card3Year, card3Title, card3Subtitle, card3MediaSrc, card3BgSrc,
					2, card3Opacity, card3EnterX, 0, card3Highlight)}
			</div>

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
