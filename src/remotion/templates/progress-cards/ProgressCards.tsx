import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {z} from 'zod';
import {autoFont, autoFontSize, autoSpacing} from '@/lib/font-utils';
import {
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

export const progressCardsSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	bgVideoSrc: z.string().default(''),
	bgImageSrc: z.string().default(''),
	card1Text: z.string().default('直 觉'),
	card1Sub: z.string().default('INTUITION'),
	card2Text: z.string().default('决 定'),
	card2Sub: z.string().default('DECISION'),
	card3Text: z.string().default('思 考'),
	card3Sub: z.string().default('THINKING'),
	cardCount: z.number().default(3),
	card1AppearAt: z.number().default(1),
	card2AppearAt: z.number().default(2.5),
	card3AppearAt: z.number().default(4),
	cardBgColor: z.string().default('rgba(20, 20, 50, 0.85)'),
	cardBorderColor: z.string().default('#b8962e'),
	cardTextColor: z.string().default('#e8d5a0'),
	cardWidth: z.number().default(340),
	cardHeight: z.number().default(200),
	bgDarken: z.number().default(40),
	/** Glow behind cards */
	glowColor: z.string().default('#b8962e'),
	card1GlowOn: z.number().default(1.5),
	card1GlowOff: z.number().default(3),
	card2GlowOn: z.number().default(3),
	card2GlowOff: z.number().default(4.5),
	card3GlowOn: z.number().default(4.5),
	card3GlowOff: z.number().default(6),
});

export type ProgressCardsProps = z.infer<typeof progressCardsSchema>;

export const ProgressCards: React.FC<ProgressCardsProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		bgVideoSrc, bgImageSrc,
		card1Text, card1Sub, card2Text, card2Sub, card3Text, card3Sub,
		cardCount, card1AppearAt, card2AppearAt, card3AppearAt,
		cardBgColor, cardBorderColor, cardTextColor,
		cardWidth, cardHeight, bgDarken,
		glowColor, card1GlowOn, card1GlowOff, card2GlowOn, card2GlowOff, card3GlowOn, card3GlowOff,
	} = props;
	const bgVideoStartFrom = (props as Record<string, unknown>).bgVideoStartFrom as number | undefined;
	const bgVideoEndAt = (props as Record<string, unknown>).bgVideoEndAt as number | undefined;
	const bgVideoMuted = (props as Record<string, unknown>).bgVideoMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width} = useVideoConfig();
	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});

	const glowOns = [card1GlowOn, card2GlowOn, card3GlowOn];
	const glowOffs = [card1GlowOff, card2GlowOff, card3GlowOff];

	const cards = [
		{text: card1Text, sub: card1Sub},
		{text: card2Text, sub: card2Sub},
		{text: card3Text, sub: card3Sub},
	].slice(0, cardCount);

	const getGlowOpacity = (index: number) => {
		const onFrame = Math.round(glowOns[index] * fps);
		const offFrame = Math.round(glowOffs[index] * fps);
		if (frame < onFrame) return 0;
		if (frame >= offFrame) return 0;
		return 1;
	};

	// Gap between cards (card edge to card edge, including arrow space)
	const arrowGap = 70; // arrow width + margins
	const slotSpacing = cardWidth + arrowGap;

	// Final X positions relative to center: card0=left, card1=center, card2=right
	const finalX = [-slotSpacing, 0, slotSpacing];

	// Card 1 starts at center, slides left when card 2 appears
	const card2Frame = Math.round(card2AppearAt * fps);
	const slideDur = 15; // frames for slide animation
	const card1SlideProgress = spring({fps, frame: Math.max(0, frame - card2Frame), config: {damping: 60, stiffness: 120}, durationInFrames: slideDur});
	// Card 1 X: interpolate from center(0) to final left position
	const card1X = interpolate(card1SlideProgress, [0, 1], [0, finalX[0]]);

	const bgStyle: React.CSSProperties = {
		width: '100%', height: '100%', objectFit: 'cover' as const,
	};

	const renderCard = (card: {text: string; sub: string}, index: number, x: number) => {
		const glowAlpha = getGlowOpacity(index);
		return (
			<div key={index} style={{
				position: 'absolute',
				left: '50%', top: '50%',
				transform: `translate(calc(-50% + ${x}px), -50%)`,
			}}>
				{/* Arrow before card (show between card 0→1 and card 1→2) */}
				{index > 0 && (
					<div style={{
						position: 'absolute',
						right: '100%', top: '50%',
						transform: 'translateY(-50%)',
						width: arrowGap, display: 'flex', alignItems: 'center', justifyContent: 'center',
					}}>
						<svg width="40" height="24" viewBox="0 0 40 24" fill="none">
							<path d="M0 12h32M26 6l8 6-8 6" stroke={cardBorderColor} strokeWidth="2" strokeDasharray="4 3" />
						</svg>
					</div>
				)}
				{/* Glow layer */}
				<div style={{
					position: 'absolute', inset: -8,
					borderRadius: 16,
					background: glowColor,
					filter: 'blur(20px)',
					opacity: glowAlpha * 0.6,
				}} />
				{/* Card */}
				<div style={{
					position: 'relative',
					width: cardWidth, height: cardHeight,
					border: `2px solid ${cardBorderColor}`,
					borderRadius: 12,
					backgroundColor: cardBgColor,
					display: 'flex', flexDirection: 'column',
					alignItems: 'center', justifyContent: 'center',
					gap: 12,
					overflow: 'hidden', wordBreak: 'break-word' as const,
					boxShadow: glowAlpha > 0
						? `0 0 50px ${glowColor}40, 0 0 60px ${glowColor}20`
						: '0 0 30px rgba(184,150,46,0.15)',
				}}>
					<div style={{
						fontSize: autoFontSize(card.text, 52, 300), fontWeight: 800, color: cardTextColor,
						fontFamily: autoFont(card.text),
						letterSpacing: autoSpacing(card.text, '0.3em', '0.02em'),
					}}>
						{card.text}
					</div>
					<div style={{
						fontSize: autoFontSize(card.sub, 16, 300), color: 'rgba(232,213,160,0.7)',
						fontFamily: 'sans-serif',
						letterSpacing: autoSpacing(card.sub, '0.3em', '0.02em'), textTransform: 'uppercase',
					}}>
						{card.sub}
					</div>
				</div>
			</div>
		);
	};

	const show1 = frame >= Math.round(card1AppearAt * fps);
	const show2 = cardCount >= 2 && frame >= Math.round(card2AppearAt * fps);
	const show3 = cardCount >= 3 && frame >= Math.round(card3AppearAt * fps);

	return (
		<AbsoluteFill style={{backgroundColor: '#0a0a1a'}}>
			{/* Background */}
			<AbsoluteFill style={{filter: filterCSS, overflow: 'hidden'}}>
				{bgVideoSrc ? (
					<SmartVideo renderMode={renderMode} src={bgVideoSrc} playbackRate={playbackRate} startFrom={bgVideoStartFrom ? Math.round(bgVideoStartFrom * fps) : undefined} endAt={bgVideoEndAt ? Math.round(bgVideoEndAt * fps) : undefined} muted={bgVideoMuted} style={bgStyle} />
				) : bgImageSrc ? (
					<Img src={bgImageSrc} style={bgStyle} />
				) : null}
			</AbsoluteFill>

			{/* Darken overlay */}
			<AbsoluteFill style={{backgroundColor: `rgba(0,0,0,${bgDarken / 100})`}} />

			{/* Cards container - absolute positioned */}
			<AbsoluteFill>
				{show1 && renderCard(cards[0], 0, card1X)}
				{show2 && cards[1] && renderCard(cards[1], 1, finalX[1])}
				{show3 && cards[2] && renderCard(cards[2], 2, finalX[2])}
			</AbsoluteFill>

			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
