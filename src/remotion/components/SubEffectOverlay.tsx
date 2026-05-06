import {useCurrentFrame, useVideoConfig} from 'remotion';
import {z} from 'zod';
import {getEffectComponent} from './effects';
import type {EffectType} from './effects';

/* ── Schema ── */

const subEffectPageSchema = z.object({
	text: z.string(),
	startMs: z.number(),
	durationMs: z.number(),
	effectType: z.string().default('fadeIn'),
});

export const subEffectCaptionSchema = z.object({
	captionPages: z.array(subEffectPageSchema).default([]),
	captionFontSize: z.number().default(80),
	captionBaseColor: z.string().default('#FFFFFF'),
	captionStrokeColor: z.string().default('#000000'),
	captionStrokeWidth: z.number().default(8),
	captionPositionY: z.number().default(70),
});

export type SubEffectCaptionProps = z.infer<typeof subEffectCaptionSchema>;

export interface SubEffectPage {
	text: string;
	startMs: number;
	durationMs: number;
	effectType: EffectType;
}

/* ── Component ── */

export const SubEffectOverlay: React.FC<SubEffectCaptionProps> = ({
	captionPages,
	captionFontSize,
	captionBaseColor,
	captionStrokeColor,
	captionStrokeWidth,
	captionPositionY,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const currentTimeMs = (frame / fps) * 1000;

	const pages = captionPages as SubEffectPage[];

	// Find active page
	const activePage = pages.find((page, idx) => {
		const pageEnd = idx < pages.length - 1
			? pages[idx + 1].startMs
			: page.startMs + page.durationMs;
		return currentTimeMs >= page.startMs && currentTimeMs < pageEnd;
	});

	if (!activePage) return null;

	const EffectComponent = getEffectComponent(activePage.effectType);
	const pageStartFrame = (activePage.startMs / 1000) * fps;

	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: `${captionPositionY}%`,
				display: 'flex',
				justifyContent: 'center',
				padding: '0 40px',
			}}
		>
			<EffectComponent
				text={activePage.text}
				fontSize={captionFontSize}
				color={captionBaseColor}
				frame={frame}
				startFrame={pageStartFrame}
				fps={fps}
				strokeWidth={captionStrokeWidth}
				strokeColor={captionStrokeColor}
			/>
		</div>
	);
};
