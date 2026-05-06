import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {autoFont, autoSpacing} from '@/lib/font-utils';
import {z} from 'zod';
import {
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

export const actionCompareSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	bgVideoSrc: z.string().default(''),
	bgImageSrc: z.string().default(''),
	leftImageSrc: z.string().default(''),
	rightImageSrc: z.string().default(''),
	leftLabel: z.string().default('理 性'),
	leftSub: z.string().default('RATIONALITY'),
	rightLabel: z.string().default('感 性'),
	rightSub: z.string().default('EMOTIONALITY'),
	actionWord: z.string().default('压 制'),
	actionSize: z.number().default(72),
	cardWidth: z.number().default(320),
	cardHeight: z.number().default(280),
	cardBorderColor: z.string().default('rgba(180, 160, 100, 0.6)'),
	cardBgColor: z.string().default('rgba(20, 20, 40, 0.85)'),
	textColor: z.string().default('#e0d8c0'),
	bgDarken: z.number().default(50),
	/** Timing */
	leftAppearAt: z.number().default(1),
	actionAppearAt: z.number().default(2),
	rightAppearAt: z.number().default(3),
	/** Glow */
	glowColor: z.string().default('#b8962e'),
	leftGlowOn: z.number().default(1.5),
	leftGlowOff: z.number().default(3),
	rightGlowOn: z.number().default(3.5),
	rightGlowOff: z.number().default(5),
});

export type ActionCompareProps = z.infer<typeof actionCompareSchema>;

export const ActionCompare: React.FC<ActionCompareProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		bgVideoSrc, bgImageSrc,
		leftImageSrc, rightImageSrc,
		leftLabel, leftSub, rightLabel, rightSub,
		actionWord, actionSize,
		cardWidth, cardHeight, cardBorderColor, cardBgColor, textColor,
		bgDarken,
		leftAppearAt, actionAppearAt, rightAppearAt,
		glowColor, leftGlowOn, leftGlowOff, rightGlowOn, rightGlowOff,
	} = props;
	const bgVideoStartFrom = (props as Record<string, unknown>).bgVideoStartFrom as number | undefined;
	const bgVideoEndAt = (props as Record<string, unknown>).bgVideoEndAt as number | undefined;
	const bgVideoMuted = (props as Record<string, unknown>).bgVideoMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width} = useVideoConfig();
	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});

	const fadeDur = 8; // frames for smooth fade-in
	const getFade = (appearAt: number) => {
		const startF = Math.round(appearAt * fps);
		if (frame < startF) return 0;
		return interpolate(frame, [startF, startF + fadeDur], [0, 1], {extrapolateRight: 'clamp'});
	};
	const leftFade = getFade(leftAppearAt);
	const actionFade = getFade(actionAppearAt);
	const rightFade = getFade(rightAppearAt);

	const getGlow = (onSec: number, offSec: number) => {
		const onF = Math.round(onSec * fps);
		const offF = Math.round(offSec * fps);
		if (frame < onF || frame >= offF) return 0;
		return 1;
	};

	const leftGlow = getGlow(leftGlowOn, leftGlowOff);
	const rightGlow = getGlow(rightGlowOn, rightGlowOff);

	const bgStyle: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover' as const};

	const renderCard = (imageSrc: string, label: string, sub: string, glowAlpha: number) => (
		<div style={{position: 'relative'}}>
			{/* Glow layer */}
			<div style={{
				position: 'absolute', inset: -8,
				borderRadius: 16,
				background: glowColor,
				filter: 'blur(20px)',
				opacity: glowAlpha * 0.6,
			}} />
			<div style={{
				position: 'relative',
				width: cardWidth, height: cardHeight,
				border: `1.5px solid ${cardBorderColor}`,
				borderRadius: 12,
				backgroundColor: cardBgColor,
				display: 'flex', flexDirection: 'column',
				alignItems: 'center', justifyContent: 'center',
				gap: 12, padding: 20,
				boxShadow: glowAlpha > 0
					? `0 0 50px ${glowColor}40, 0 0 60px ${glowColor}20`
					: 'none',
			}}>
				<div style={{
					fontSize: 48, fontWeight: 800, color: textColor,
					fontFamily: autoFont(label),
					letterSpacing: autoSpacing(label, '0.3em', '0.02em'),
				}}>
					{label}
				</div>
				<div style={{
					fontSize: 14, color: 'rgba(224,216,192,0.6)',
					fontFamily: 'sans-serif',
					letterSpacing: autoSpacing(sub, '0.25em', '0.02em'), textTransform: 'uppercase',
				}}>
					{sub}
				</div>
				{imageSrc && (
					<div style={{width: 100, height: 100, borderRadius: 8, overflow: 'hidden', marginTop: 8}}>
						<Img src={imageSrc} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
					</div>
				)}
			</div>
		</div>
	);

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
			<AbsoluteFill style={{backgroundColor: `rgba(0,0,0,${bgDarken / 100})`}} />

			{/* Cards + action */}
			<AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 30}}>
					<div style={{opacity: leftFade}}>
						{renderCard(leftImageSrc, leftLabel, leftSub, leftGlow)}
					</div>

					{/* Arrow + action word */}
					<div style={{
						display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
						opacity: actionFade,
					}}>
						<div style={{
							fontSize: actionSize, fontWeight: 900, color: textColor,
							fontFamily: autoFont(actionWord),
							letterSpacing: autoSpacing(actionWord, '0.2em', '0.01em'),
						}}>
							{actionWord}
						</div>
						<svg width="120" height="24" viewBox="0 0 120 24" fill="none">
							<path d="M0 12h100M94 6l8 6-8 6" stroke={cardBorderColor} strokeWidth="2" strokeDasharray="6 4" />
						</svg>
					</div>

					<div style={{opacity: rightFade}}>
						{renderCard(rightImageSrc, rightLabel, rightSub, rightGlow)}
					</div>
				</div>
			</AbsoluteFill>

			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
