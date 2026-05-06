import {useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {z} from 'zod';

/* ── Schema ── */

const focusRevealPageSchema = z.object({
	text: z.string(),
	startMs: z.number(),
	durationMs: z.number(),
});

export const focusRevealCaptionSchema = z.object({
	captionPages: z.array(focusRevealPageSchema).default([]),
	captionFontSize: z.number().default(90),
	captionFontSize2: z.number().default(75),
	captionColor1: z.string().default('#F0DFC0'),
	captionColor2: z.string().default('#FFFFFF'),
	captionFontFamily: z.string().default('notoSerif'),
	captionFontWeight: z.string().default('700'),
	captionLetterSpacing: z.number().default(6),
	captionSpreadDistance: z.number().default(45),
	captionBlurAmount: z.number().default(20),
	captionPositionX: z.number().default(50),
	captionPositionY: z.number().default(45),
});

export type FocusRevealCaptionProps = z.infer<typeof focusRevealCaptionSchema>;

export interface FocusRevealPage {
	text: string;
	startMs: number;
	durationMs: number;
}

/* ── Font mapping (same as FocusReveal.tsx) ── */

const FONT_MAP: Record<string, string> = {
	inter: '"Inter", "Noto Sans SC", "PingFang SC", sans-serif',
	notoSerif: '"Noto Serif SC", "STSong", serif',
	notoSans: '"Noto Sans SC", "PingFang SC", sans-serif',
	mono: '"JetBrains Mono", "SF Mono", monospace',
};

/* ── Text splitting ── */

function splitText(text: string): {left: string; right: string} {
	const trimmed = text.trim();
	if (trimmed.length <= 1) return {left: trimmed, right: ''};

	// Check if text contains spaces (English/mixed)
	if (/\s/.test(trimmed)) {
		const words = trimmed.split(/\s+/);
		if (words.length === 1) {
			// Single word — split by character midpoint
			const mid = Math.ceil(trimmed.length / 2);
			return {left: trimmed.slice(0, mid), right: trimmed.slice(mid)};
		}
		// Find word boundary closest to midpoint
		const mid = trimmed.length / 2;
		let bestIdx = 0;
		let bestDist = Infinity;
		let pos = 0;
		for (let i = 0; i < words.length - 1; i++) {
			pos += words[i].length + 1; // +1 for the space
			const dist = Math.abs(pos - mid);
			if (dist < bestDist) {
				bestDist = dist;
				bestIdx = i;
			}
		}
		const left = words.slice(0, bestIdx + 1).join(' ');
		const right = words.slice(bestIdx + 1).join(' ');
		return {left, right};
	}

	// CJK / no-space text — split at character midpoint
	const mid = Math.ceil(trimmed.length / 2);
	return {left: trimmed.slice(0, mid), right: trimmed.slice(mid)};
}

/* ── Component ── */

export const FocusRevealOverlay: React.FC<FocusRevealCaptionProps> = ({
	captionPages,
	captionFontSize,
	captionColor1,
	captionFontFamily,
	captionFontWeight,
	captionLetterSpacing,
	captionSpreadDistance,
	captionBlurAmount,
	captionPositionX,
	captionPositionY,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const currentTimeMs = (frame / fps) * 1000;

	const pages = captionPages as FocusRevealPage[];

	// Find active page
	const activePage = pages.find((page, idx) => {
		const pageEnd = idx < pages.length - 1
			? pages[idx + 1].startMs
			: page.startMs + page.durationMs;
		return currentTimeMs >= page.startMs && currentTimeMs < pageEnd;
	});

	if (!activePage) return null;

	const pageStartFrame = (activePage.startMs / 1000) * fps;
	const localFrame = frame - pageStartFrame;
	const {left, right} = splitText(activePage.text);
	const fw = Number(captionFontWeight) || 700;
	const resolvedFont = FONT_MAP[captionFontFamily] ?? FONT_MAP.notoSerif;

	// Spring animation (same config as FocusReveal.tsx)
	const s = spring({frame: Math.max(0, localFrame), fps, config: {damping: 18, stiffness: 80}});
	const opacity = interpolate(s, [0, 1], [0, 1]);
	const blur = interpolate(s, [0, 1], [captionBlurAmount, 0]);
	const scale = interpolate(s, [0, 1], [0.85, 1]);
	const leftX = interpolate(s, [0, 1], [captionSpreadDistance, 0]);
	const rightX = interpolate(s, [0, 1], [-captionSpreadDistance, 0]);

	const baseTextStyle: React.CSSProperties = {
		fontFamily: resolvedFont,
		fontSize: captionFontSize,
		fontWeight: fw,
		color: captionColor1,
		letterSpacing: `${captionLetterSpacing}px`,
		textShadow: '0 4px 16px rgba(0,0,0,0.6)',
		whiteSpace: 'nowrap',
		display: 'inline-block',
	};

	return (
		<div
			style={{
				position: 'absolute',
				left: `${captionPositionX}%`,
				top: `${captionPositionY}%`,
				transform: 'translate(-50%, -50%)',
				display: 'flex',
				justifyContent: 'center',
				alignItems: 'baseline',
				opacity,
				filter: `blur(${blur}px)`,
				transformOrigin: 'center center',
			}}
		>
			<div style={{transform: `scale(${scale})`, display: 'flex', alignItems: 'baseline'}}>
				{left && (
					<span style={{...baseTextStyle, transform: `translateX(${leftX}px)`}}>
						{left}
					</span>
				)}
				{right && (
					<span style={{...baseTextStyle, transform: `translateX(${rightX}px)`}}>
						{right}
					</span>
				)}
			</div>
		</div>
	);
};
