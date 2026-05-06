import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, spring} from 'remotion';
import {z} from 'zod';
import {autoFont, autoFontSize, autoSpacing} from '@/lib/font-utils';
import {
	SubtitleOverlay, subtitleSchema,
	speedSchema,
	videoFilterSchema,
} from '@/remotion/components';

export const topicBadgeSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	category: z.string().default('8 FUNCTIONS'),
	titleCn: z.string().default('第一功能'),
	titleEn: z.string().default('FIRST FUNCTION'),
	badgeText: z.string().default('NI'),
	badgeImageSrc: z.string().default(''),
	bgColor: z.string().default('#0a0e1a'),
	cardBgColor: z.string().default('rgba(10, 14, 30, 0.9)'),
	cardBorderColor: z.string().default('rgba(100, 100, 140, 0.4)'),
	accentColor: z.string().default('#5b5d8e'),
	textColor: z.string().default('#e0e0f0'),
	categoryBgColor: z.string().default('rgba(70, 70, 120, 0.6)'),
});

export type TopicBadgeProps = z.infer<typeof topicBadgeSchema>;

export const TopicBadge: React.FC<TopicBadgeProps> = (props) => {
	const {
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		category, titleCn, titleEn, badgeText, badgeImageSrc,
		bgColor, cardBgColor, cardBorderColor, accentColor, textColor, categoryBgColor,
	} = props;

	const frame = useCurrentFrame();
	const {fps, width} = useVideoConfig();
	const cardSpring = spring({fps, frame, config: {damping: 80}, durationInFrames: 25});
	const badgeSpring = spring({fps, frame: Math.max(0, frame - 10), config: {damping: 60}, durationInFrames: 20});

	return (
		<AbsoluteFill style={{backgroundColor: bgColor}}>
			{/* Subtle radial glow */}
			<AbsoluteFill style={{
				background: `radial-gradient(ellipse at 60% 40%, ${accentColor}22 0%, transparent 70%)`,
			}} />

			{/* Main card */}
			<AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<div style={{
					width: 1400, height: 600,
					border: `1px solid ${cardBorderColor}`,
					borderRadius: 8,
					backgroundColor: cardBgColor,
					position: 'relative',
					display: 'flex', alignItems: 'center',
					padding: '0 120px',
					opacity: cardSpring,
					transform: `scale(${0.95 + 0.05 * cardSpring})`,
				}}>
					{/* Category badge at top center */}
					<div style={{
						position: 'absolute', top: -18, left: '50%',
						transform: 'translateX(-50%)',
						backgroundColor: categoryBgColor,
						padding: '6px 28px',
						borderRadius: 20,
						fontSize: 16, color: textColor,
						fontFamily: 'sans-serif',
						letterSpacing: autoSpacing(category, '0.25em', '0.02em'),
						whiteSpace: 'nowrap',
					}}>
						{category}
					</div>

					{/* Left text */}
					<div style={{flex: 1, overflow: 'hidden', wordBreak: 'break-word' as const}}>
						<div style={{
							fontSize: autoFontSize(titleCn, 80, 600), fontWeight: 700, color: textColor,
							fontFamily: autoFont(titleCn),
							letterSpacing: autoSpacing(titleCn, '0.2em', '0.01em'),
							marginBottom: 16,
						}}>
							{titleCn}
						</div>
						<div style={{
							fontSize: 20, color: 'rgba(224,224,240,0.6)',
							fontFamily: 'sans-serif',
							letterSpacing: autoSpacing(titleEn, '0.3em', '0.02em'), textTransform: 'uppercase',
						}}>
							{titleEn}
						</div>
					</div>

					{/* Right badge */}
					<div style={{
						width: 120, height: 120,
						borderRadius: '50%',
						border: `2px solid ${accentColor}`,
						backgroundColor: `${accentColor}33`,
						display: 'flex', alignItems: 'center', justifyContent: 'center',
						opacity: badgeSpring,
						transform: `scale(${0.5 + 0.5 * badgeSpring})`,
					}}>
						{badgeImageSrc ? (
							<Img src={badgeImageSrc} style={{width: 80, height: 80, borderRadius: '50%', objectFit: 'cover'}} />
						) : (
							<div style={{
								fontSize: autoFontSize(badgeText, 36, 400), fontWeight: 700, color: textColor,
								fontFamily: 'sans-serif',
							}}>
								{badgeText}
							</div>
						)}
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
