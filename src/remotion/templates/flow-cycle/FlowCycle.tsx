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

export const flowCycleSchema = z.object({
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
	/** Card 1 — top-left */
	card1Label: z.string().default('拥有大量'),
	card1Title: z.string().default('自然资源'),
	card1Subtitle: z.string().default('Natural Resources'),
	card1Appear: z.number().default(0),
	card1LightOn: z.number().default(0),
	card1LightOff: z.number().default(3),
	/** Card 2 — top-right */
	card2Label: z.string().default('本国产品出口'),
	card2Title: z.string().default('竞争力下降'),
	card2Subtitle: z.string().default('Loss of Competitiveness'),
	card2Appear: z.number().default(9),
	card2LightOn: z.number().default(9),
	card2LightOff: z.number().default(0),
	/** Card 3 — bottom-left */
	card3Label: z.string().default('大量出口'),
	card3Title: z.string().default('挣到美元'),
	card3Subtitle: z.string().default('Earn Dollar'),
	card3Appear: z.number().default(3),
	card3LightOn: z.number().default(3),
	card3LightOff: z.number().default(6),
	/** Card 4 — bottom-right */
	card4Label: z.string().default('换成本币'),
	card4Title: z.string().default('本币升值'),
	card4Subtitle: z.string().default('Local Currency Appreciation'),
	card4Appear: z.number().default(6),
	card4LightOn: z.number().default(6),
	card4LightOff: z.number().default(9),
	/** Result card — right side */
	resultLabel: z.string().default('本国制造业、农业'),
	resultTitle: z.string().default('产业退化'),
	resultSubtitle: z.string().default('Deindustrialization'),
	resultBgColor: z.string().default('#8b2020'),
	resultAppear: z.number().default(12),
	resultLightOn: z.number().default(12),
	resultLightOff: z.number().default(0),
	/** Card style */
	cardBgColor: z.string().default('rgba(20,20,20,0.9)'),
	cardBorderColor: z.string().default('rgba(200,170,80,0.3)'),
	cardLabelColor: z.string().default('#c8aa50'),
	cardLabelSize: z.number().default(24),
	cardTitleSize: z.number().default(56),
	cardTitleColor: z.string().default('#ffffff'),
	cardSubtitleSize: z.number().default(20),
	cardSubtitleColor: z.string().default('rgba(255,255,255,0.7)'),
	cardWidth: z.number().default(380),
	cardHeight: z.number().default(260),
	cardGap: z.number().default(40),
	cardRadius: z.number().default(12),
	/** Result card size */
	resultWidth: z.number().default(420),
	resultHeight: z.number().default(300),
	/** Animation */
	highlightDimOpacity: z.number().default(40),
	/** Active border glow */
	activeBorderColor: z.string().default('#c8aa50'),
	activeBorderWidth: z.number().default(2),
	activeGlowSpread: z.number().default(15),
	activeBrightness: z.number().default(120),
	arrowColor: z.string().default('rgba(200,170,80,0.7)'),
});

export type FlowCycleProps = z.infer<typeof flowCycleSchema>;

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

/** Decorative top ornament */
function TopOrnament({w, color}: {w: number; color: string}) {
	const cx = w / 2;
	return (
		<svg width={w} height={16} style={{position: 'absolute', top: 6, left: 0, zIndex: 2, pointerEvents: 'none'}}>
			<line x1={cx - 60} y1={8} x2={cx - 15} y2={8} stroke={color} strokeWidth={0.5} opacity={0.5} />
			<circle cx={cx - 8} cy={8} r={2} fill={color} opacity={0.4} />
			<circle cx={cx} cy={8} r={3} fill={color} opacity={0.6} />
			<circle cx={cx + 8} cy={8} r={2} fill={color} opacity={0.4} />
			<line x1={cx + 15} y1={8} x2={cx + 60} y2={8} stroke={color} strokeWidth={0.5} opacity={0.5} />
		</svg>
	);
}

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

export const FlowCycle: React.FC<FlowCycleProps> = (props) => {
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
		card1Label, card1Title, card1Subtitle, card1Appear, card1LightOn, card1LightOff,
		card2Label, card2Title, card2Subtitle, card2Appear, card2LightOn, card2LightOff,
		card3Label, card3Title, card3Subtitle, card3Appear, card3LightOn, card3LightOff,
		card4Label, card4Title, card4Subtitle, card4Appear, card4LightOn, card4LightOff,
		resultLabel, resultTitle, resultSubtitle, resultBgColor, resultAppear, resultLightOn, resultLightOff,
		cardBgColor, cardBorderColor, cardLabelColor, cardLabelSize,
		cardTitleSize, cardTitleColor, cardSubtitleSize, cardSubtitleColor,
		cardWidth, cardHeight, cardGap, cardRadius,
		resultWidth, resultHeight,
		highlightDimOpacity,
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

	// ── Card positions: 2x2 grid on left + result card on right ──
	const gridW = cardWidth * 2 + cardGap;
	const gridH = cardHeight * 2 + cardGap;
	const gridX = 60;
	const gridY = (height - gridH) / 2 - 30;

	const positions = [
		{x: gridX, y: gridY},                                     // card1: top-left
		{x: gridX + cardWidth + cardGap, y: gridY},               // card2: top-right
		{x: gridX, y: gridY + cardHeight + cardGap},              // card3: bottom-left
		{x: gridX + cardWidth + cardGap, y: gridY + cardHeight + cardGap}, // card4: bottom-right
	];

	// Result card: right side, vertically centered
	const resultX = gridX + gridW + 80;
	const resultY = (height - resultHeight) / 2 - 30;

	// ── Per-card appear times (seconds → frames) ──
	const appearFrames = [
		card1Appear * fps,
		card2Appear * fps,
		card3Appear * fps,
		card4Appear * fps,
		resultAppear * fps,
	];

	// ── Entrance animations per card ──
	const makeEntrance = (appearFrame: number) => {
		const f = Math.max(0, frame - appearFrame);
		const sp = spring({fps, frame: f, config: {damping: 60, stiffness: 120}, durationInFrames: 25});
		return {opacity: interpolate(sp, [0, 1], [0, 1]), scale: interpolate(sp, [0, 1], [0.85, 1])};
	};
	const entrances = appearFrames.map(makeEntrance);

	// ── Highlights ──
	const highlights = [
		calcHighlight(frame, fps, card1LightOn, card1LightOff, dimAlpha),
		calcHighlight(frame, fps, card2LightOn, card2LightOff, dimAlpha),
		calcHighlight(frame, fps, card3LightOn, card3LightOff, dimAlpha),
		calcHighlight(frame, fps, card4LightOn, card4LightOff, dimAlpha),
		calcHighlight(frame, fps, resultLightOn, resultLightOff, dimAlpha),
	];

	// ── Arrow entrances: appear halfway between source and target card ──
	// Flow: card1→card3→card4→card2→result (indices: 0→2→3→1→4)
	const flowAppears = [appearFrames[0], appearFrames[2], appearFrames[3], appearFrames[1]];
	const flowTargets = [appearFrames[2], appearFrames[3], appearFrames[1], appearFrames[4]];
	const arrowEntrances = flowAppears.map((src, i) => {
		const mid = (src + flowTargets[i]) / 2;
		const f = Math.max(0, frame - mid);
		const sp = spring({fps, frame: f, config: {damping: 80}, durationInFrames: 20});
		return {opacity: interpolate(sp, [0, 1], [0, 1]), scale: interpolate(sp, [0, 1], [0.5, 1])};
	});

	// ── Render a flow card ──
	const renderCard = (
		label: string, title: string, subtitle: string,
		x: number, y: number, w: number, h: number,
		highlight: number, entrance: {opacity: number; scale: number},
		bgOverride?: string,
	) => {
		const isActive = highlight > 0.6;
		const borderW = isActive ? (activeBorderWidth ?? 2) : 1;
		const borderClr = isActive ? activeBorderColor : cardBorderColor;
		const glowPx = Math.round((activeGlowSpread ?? 15) * highlight);
		const maxBright = (activeBrightness ?? 120) / 100;
		const brightness = interpolate(highlight, [0, 1], [0.4, maxBright]);
		const activeGlow = isActive
			? `0 0 ${glowPx}px ${activeBorderColor}, inset 0 0 ${glowPx}px ${activeBorderColor}40`
			: 'none';

		return (
			<div style={{
				position: 'absolute', left: x, top: y, width: w, height: h,
				backgroundColor: bgOverride || cardBgColor,
				borderRadius: cardRadius,
				border: `${borderW}px solid ${borderClr}`,
				boxShadow: activeGlow,
				opacity: entrance.opacity,
				filter: `brightness(${brightness})`,
				transform: `scale(${entrance.scale})`,
				transformOrigin: 'center center',
				display: 'flex', flexDirection: 'column',
				alignItems: 'center', justifyContent: 'center',
				padding: '20px 24px',
				overflow: 'hidden',
			}}>
				<TopOrnament w={w} color={borderClr} />

				{/* Label */}
				<div style={{
					fontSize: cardLabelSize, color: cardLabelColor,
					fontFamily: 'sans-serif', fontWeight: 500,
					letterSpacing: 3, marginBottom: 4,
					position: 'relative', zIndex: 1,
				}}>
					{label}
				</div>

				{/* Title */}
				<div style={{
					fontSize: cardTitleSize, color: cardTitleColor,
					fontFamily: 'sans-serif', fontWeight: 800,
					letterSpacing: 6, marginBottom: 8,
					textAlign: 'center',
					position: 'relative', zIndex: 1,
				}}>
					{title}
				</div>

				{/* Subtitle */}
				<div style={{
					fontSize: cardSubtitleSize, color: cardSubtitleColor,
					fontFamily: 'sans-serif', fontWeight: 400,
					fontStyle: 'italic',
					textAlign: 'center',
					position: 'relative', zIndex: 1,
				}}>
					{subtitle}
				</div>

				{/* Corner ornaments */}
				<svg width={w} height={h} style={{position: 'absolute', top: 0, left: 0, pointerEvents: 'none', zIndex: 2}}>
					<CornerOrnament x={8} y={8} flipX={false} flipY={false} color={borderClr} />
					<CornerOrnament x={w - 8} y={8} flipX={true} flipY={false} color={borderClr} />
					<CornerOrnament x={w - 8} y={h - 8} flipX={true} flipY={true} color={borderClr} />
					<CornerOrnament x={8} y={h - 8} flipX={false} flipY={true} color={borderClr} />
				</svg>
			</div>
		);
	};

	// ── Arrow components ──
	// Down arrow: ↓↓ (double chevron)
	const renderDownArrow = (x: number, y: number, e: {opacity: number; scale: number}) => (
		<div style={{
			position: 'absolute', left: x - 20, top: y, width: 40, height: 40,
			display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
			opacity: e.opacity, transform: `scale(${e.scale})`, zIndex: 10,
		}}>
			<svg width={30} height={36} viewBox="0 0 30 36">
				<path d="M8,4 L15,12 L22,4" stroke={arrowColor} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				<path d="M8,16 L15,24 L22,16" stroke={arrowColor} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			</svg>
		</div>
	);

	// Up arrow: ↑↑ (double chevron)
	const renderUpArrow = (x: number, y: number, e: {opacity: number; scale: number}) => (
		<div style={{
			position: 'absolute', left: x - 20, top: y, width: 40, height: 40,
			display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
			opacity: e.opacity, transform: `scale(${e.scale})`, zIndex: 10,
		}}>
			<svg width={30} height={36} viewBox="0 0 30 36">
				<path d="M8,20 L15,12 L22,20" stroke={arrowColor} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				<path d="M8,32 L15,24 L22,32" stroke={arrowColor} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			</svg>
		</div>
	);

	// Right arrow: →→ (double chevron)
	const renderRightArrow = (x: number, y: number, e: {opacity: number; scale: number}) => (
		<div style={{
			position: 'absolute', left: x, top: y - 20, width: 40, height: 40,
			display: 'flex', alignItems: 'center', justifyContent: 'center',
			opacity: e.opacity, transform: `scale(${e.scale})`, zIndex: 10,
		}}>
			<svg width={36} height={30} viewBox="0 0 36 30">
				<path d="M4,8 L12,15 L4,22" stroke={arrowColor} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				<path d="M16,8 L24,15 L16,22" stroke={arrowColor} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			</svg>
		</div>
	);

	// Flow: card1 →↓ card3 →→ card4 →↑ card2 →→ result
	// Arrow positions between cards
	const arrowDown_x = positions[0].x + cardWidth / 2;
	const arrowDown_y = positions[0].y + cardHeight + (cardGap - 40) / 2;

	const arrowRight1_x = positions[2].x + cardWidth + (cardGap - 40) / 2;
	const arrowRight1_y = positions[2].y + cardHeight / 2;

	const arrowUp_x = positions[3].x + cardWidth / 2;
	const arrowUp_y = positions[3].y - (cardGap + 40) / 2;

	const arrowRight2_x = gridX + gridW + (80 - 40) / 2;
	const arrowRight2_y = positions[1].y + cardHeight / 2;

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

			{/* Card 1: top-left */}
			{renderCard(card1Label, card1Title, card1Subtitle,
				positions[0].x, positions[0].y, cardWidth, cardHeight,
				highlights[0], entrances[0])}

			{/* Arrow ↓: card1 → card3 */}
			{renderDownArrow(arrowDown_x, arrowDown_y, arrowEntrances[0])}

			{/* Card 3: bottom-left */}
			{renderCard(card3Label, card3Title, card3Subtitle,
				positions[2].x, positions[2].y, cardWidth, cardHeight,
				highlights[2], entrances[2])}

			{/* Arrow →: card3 → card4 */}
			{renderRightArrow(arrowRight1_x, arrowRight1_y, arrowEntrances[1])}

			{/* Card 4: bottom-right */}
			{renderCard(card4Label, card4Title, card4Subtitle,
				positions[3].x, positions[3].y, cardWidth, cardHeight,
				highlights[3], entrances[3])}

			{/* Arrow ↑: card4 → card2 */}
			{renderUpArrow(arrowUp_x, arrowUp_y, arrowEntrances[2])}

			{/* Card 2: top-right */}
			{renderCard(card2Label, card2Title, card2Subtitle,
				positions[1].x, positions[1].y, cardWidth, cardHeight,
				highlights[1], entrances[1])}

			{/* Arrow →: card2 → result */}
			{renderRightArrow(arrowRight2_x, arrowRight2_y, arrowEntrances[3])}

			{/* Result card: right side */}
			{renderCard(resultLabel, resultTitle, resultSubtitle,
				resultX, resultY, resultWidth, resultHeight,
				highlights[4], entrances[4], resultBgColor)}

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
