import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {z} from 'zod';
import {autoFont, autoSpacing} from '@/lib/font-utils';
import {
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema,
	backgroundSchema, BackgroundLayer, getBackgroundStyle,
} from '@/remotion/components';

export const talkingProgressSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	...backgroundSchema.shape,
	webcamSrc: z.string().default(''),
	webcamImageSrc: z.string().default(''),
	card1Text: z.string().default('只是\n服务'),
	card1Sub: z.string().default('JUST SERVICE'),
	card2Text: z.string().default('没有\n价值'),
	card2Sub: z.string().default('NO VALUE'),
	card3Text: z.string().default('不够\n性感'),
	card3Sub: z.string().default('UNATTRACTIVE'),
	card4Text: z.string().default('无法\nALL IN'),
	card4Sub: z.string().default('CANNOT ALL IN'),
	cardCount: z.number().default(4),
	card1AppearAt: z.number().default(1),
	card2AppearAt: z.number().default(2.5),
	card3AppearAt: z.number().default(4),
	card4AppearAt: z.number().default(5.5),
	cardFontSize: z.number().default(36),
	webcamSize: z.number().default(321),
	webcamBorderColor: z.string().default('#b8962e'),
	cardBorderColor: z.string().default('rgba(100, 100, 150, 0.5)'),
	cardBgColor: z.string().default('rgba(20, 25, 60, 0.9)'),
	cardTextColor: z.string().default('#c8b860'),
	cardWidth: z.number().default(341),
	cardHeight: z.number().default(280),
});

export type TalkingProgressProps = z.infer<typeof talkingProgressSchema>;

export const TalkingProgress: React.FC<TalkingProgressProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		bgType, bgColor, bgGradient, bgVideoSrc, bgNoiseSpeed, bgNoiseColor1, bgNoiseColor2,
		webcamSrc, webcamImageSrc,
		card1Text, card1Sub, card2Text, card2Sub,
		card3Text, card3Sub, card4Text, card4Sub,
		cardCount, card1AppearAt, card2AppearAt, card3AppearAt, card4AppearAt,
		cardFontSize, webcamSize, webcamBorderColor,
		cardBorderColor, cardBgColor, cardTextColor,
		cardWidth, cardHeight,
	} = props;
	const webcamStartFrom = (props as Record<string, unknown>).webcamStartFrom as number | undefined;
	const webcamEndAt = (props as Record<string, unknown>).webcamEndAt as number | undefined;
	const webcamMuted = (props as Record<string, unknown>).webcamMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();

	const cards = [
		{text: card1Text, sub: card1Sub},
		{text: card2Text, sub: card2Sub},
		{text: card3Text, sub: card3Sub},
		{text: card4Text, sub: card4Sub},
	].slice(0, cardCount);

	const webcamSpring = spring({fps, frame, config: {damping: 80}, durationInFrames: 20});
	const appearTimes = [card1AppearAt, card2AppearAt, card3AppearAt, card4AppearAt];
	const getCardFade = (index: number) => {
		const startF = Math.round(appearTimes[index] * fps);
		if (frame < startF) return 0;
		return interpolate(frame, [startF, startF + 8], [0, 1], {extrapolateRight: 'clamp'});
	};

	const webcamContentStyle: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover' as const};
	const bgStyle = getBackgroundStyle(bgType, bgColor, bgGradient);

	return (
		<AbsoluteFill style={bgStyle}>
			{/* Background layer (noise / video) */}
			<BackgroundLayer
				bgType={bgType} bgColor={bgColor} bgGradient={bgGradient} bgVideoSrc={bgVideoSrc}
				bgNoiseSpeed={bgNoiseSpeed} bgNoiseColor1={bgNoiseColor1} bgNoiseColor2={bgNoiseColor2}
				width={width} height={height} frame={frame} renderMode={renderMode} playbackRate={playbackRate}
			/>

			{/* Circular webcam at top center */}
			<div style={{
				position: 'absolute',
				left: '50%', top: 80,
				transform: `translateX(-50%) scale(${0.5 + 0.5 * webcamSpring})`,
				width: webcamSize, height: webcamSize,
				borderRadius: '50%',
				overflow: 'hidden',
				border: `3px solid ${webcamBorderColor}`,
				boxShadow: `0 0 30px rgba(184,150,46,0.3)`,
				opacity: webcamSpring,
			}}>
				{webcamSrc ? (
					<SmartVideo renderMode={renderMode} src={webcamSrc} playbackRate={playbackRate} startFrom={webcamStartFrom ? Math.round(webcamStartFrom * fps) : undefined} endAt={webcamEndAt ? Math.round(webcamEndAt * fps) : undefined} muted={webcamMuted} style={webcamContentStyle} />
				) : webcamImageSrc ? (
					<Img src={webcamImageSrc} style={webcamContentStyle} />
				) : (
					<div style={{width: '100%', height: '100%', background: 'linear-gradient(135deg, #2a2a4a, #1a1a3a)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', fontSize: 14}}>
						Webcam
					</div>
				)}
			</div>

			{/* Cards row below webcam */}
			<div style={{
				position: 'absolute',
				left: '50%', top: webcamSize + 140,
				transform: 'translateX(-50%)',
				display: 'flex', alignItems: 'center', gap: 12,
			}}>
				{cards.map((card, i) => {
					const fade = getCardFade(i);
					return (
						<div key={i} style={{display: 'flex', alignItems: 'center', opacity: fade}}>
							{i > 0 && (
								<div style={{marginRight: 12}}>
									<svg width="36" height="20" viewBox="0 0 36 20" fill="none">
										<path d="M0 10h28M22 4l8 6-8 6" stroke={webcamBorderColor} strokeWidth="1.5" strokeDasharray="4 3" />
									</svg>
								</div>
							)}
							<div style={{
								width: cardWidth, height: cardHeight,
								border: `1.5px solid ${cardBorderColor}`,
								borderRadius: 10,
								backgroundColor: cardBgColor,
								display: 'flex', flexDirection: 'column',
								alignItems: 'center', justifyContent: 'center',
								gap: 8,
							}}>
								<div style={{
									fontSize: cardFontSize, fontWeight: 800, color: cardTextColor,
									fontFamily: autoFont(card.text),
									letterSpacing: autoSpacing(card.text, '0.2em', '0.01em'), textAlign: 'center',
									lineHeight: 1.3, whiteSpace: 'pre-line',
								}}>
									{card.text}
								</div>
								<div style={{
									fontSize: 11, color: 'rgba(200,184,96,0.6)',
									fontFamily: 'sans-serif',
									letterSpacing: autoSpacing(card.sub, '0.2em', '0.01em'), textTransform: 'uppercase',
								}}>
									{card.sub}
								</div>
							</div>
						</div>
					);
				})}
			</div>

			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
