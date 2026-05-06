import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {z} from 'zod';
import type {TikTokPage, TikTokToken} from '@remotion/captions';

/* ── Schema ── */

const tikTokPageTokenSchema = z.object({
	text: z.string(),
	fromMs: z.number(),
	toMs: z.number(),
});

const tikTokPageSchema = z.object({
	text: z.string(),
	startMs: z.number(),
	durationMs: z.number(),
	tokens: z.array(tikTokPageTokenSchema),
});

export const tikTokCaptionSchema = z.object({
	captionPages: z.array(tikTokPageSchema).default([]),
	captionFontSize: z.number().default(80),
	captionHighlightColor: z.string().default('#00FF00'),
	captionBaseColor: z.string().default('#FFFFFF'),
	captionStrokeColor: z.string().default('#000000'),
	captionStrokeWidth: z.number().default(8),
	captionPositionY: z.number().default(70),
	captionShadowBlur: z.number().default(12),
	captionKeywordScale: z.number().default(1.15),
	captionKeywordThreshold: z.number().default(0.92),
	captionAnimationType: z.enum(['bounce', 'scale', 'none']).default('bounce'),
	captionKeywords: z.array(z.string()).default([]),
});

export type TikTokCaptionProps = z.infer<typeof tikTokCaptionSchema>;

/* ── Component ── */

export const TikTokCaptionOverlay: React.FC<TikTokCaptionProps> = ({
	captionPages,
	captionFontSize,
	captionHighlightColor,
	captionBaseColor,
	captionStrokeColor,
	captionStrokeWidth,
	captionPositionY,
	captionShadowBlur,
	captionAnimationType,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const currentTimeMs = (frame / fps) * 1000;

	// Find active page — use strict boundaries: page N ends when page N+1 starts
	const allPages = captionPages as TikTokPage[];
	const activePage = allPages.find((page, idx) => {
		const pageEnd = idx < allPages.length - 1
			? allPages[idx + 1].startMs
			: page.startMs + page.durationMs;
		return currentTimeMs >= page.startMs && currentTimeMs < pageEnd;
	});

	if (!activePage) return null;

	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: `${captionPositionY}%`,
				display: 'flex',
				justifyContent: 'center',
				flexWrap: 'wrap',
				gap: 12,
				padding: '0 40px',
			}}
		>
			{activePage.tokens.map((token: TikTokToken, tokenIdx: number) => {
				const isActive = currentTimeMs >= token.fromMs && currentTimeMs < token.toMs;
				const isPast = currentTimeMs >= token.toMs;
				const isFuture = currentTimeMs < token.fromMs;

				let animScale = 1;
				if (isActive && captionAnimationType !== 'none') {
					const tokenStartFrame = (token.fromMs / 1000) * fps;
					const s = spring({
						frame: frame - tokenStartFrame,
						fps,
						config: {damping: 12, stiffness: 200, mass: 0.5},
					});
					if (captionAnimationType === 'bounce') {
						animScale = 0.85 + s * 0.15;
					} else {
						animScale = 0.7 + s * 0.3;
					}
				}

				const color = isActive ? captionHighlightColor : captionBaseColor;
				const opacity = isFuture ? 0.6 : 1;

				return (
					<span
						key={tokenIdx}
						style={{
							fontSize: captionFontSize,
							fontWeight: 900,
							fontFamily: '"Inter", "Noto Sans SC", "PingFang SC", sans-serif',
							color,
							opacity,
							WebkitTextStroke: `${captionStrokeWidth}px ${captionStrokeColor}`,
							paintOrder: 'stroke fill',
							textShadow: `0 4px ${captionShadowBlur}px rgba(0,0,0,0.8)`,
							transform: `scale(${animScale})`,
							display: 'inline-block',
							transition: isPast ? 'color 0.1s' : undefined,
						}}
					>
						{token.text}
					</span>
				);
			})}
		</div>
	);
};
