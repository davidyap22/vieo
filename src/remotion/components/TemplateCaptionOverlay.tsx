import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {TikTokPage} from '@remotion/captions';
import type {TikTokCaptionProps} from './TikTokCaptionOverlay';

// Only show main title + subtitle (2 lines max)
const MAX_VISIBLE = 2;

export const TemplateCaptionOverlay: React.FC<TikTokCaptionProps> = ({
	captionPages,
	captionFontSize,
	captionBaseColor,
	captionStrokeColor,
	captionStrokeWidth,
	captionPositionY,
	captionShadowBlur,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const currentTimeMs = (frame / fps) * 1000;

	const allPages = captionPages as TikTokPage[];

	// Find all pages that have started
	const appearedPages = allPages.filter((p) => currentTimeMs >= p.startMs);
	if (appearedPages.length === 0) return null;

	// Show only last 2: main title (previous) + subtitle (current)
	const visiblePages = appearedPages.slice(-MAX_VISIBLE);
	const currentPageIndex = appearedPages.length - 1;

	const textStyle: React.CSSProperties = {
		fontWeight: 900,
		fontFamily: '"Noto Serif SC", "Source Han Serif SC", "SimSun", serif',
		...(captionStrokeWidth > 0 ? {
			WebkitTextStroke: `${captionStrokeWidth}px ${captionStrokeColor}`,
			paintOrder: 'stroke fill',
		} : {}),
		textShadow: `0 2px ${captionShadowBlur * 0.5}px rgba(0,0,0,0.4)`,
		textAlign: 'center',
		lineHeight: 1.4,
	};

	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: `${captionPositionY}%`,
				transform: 'translateY(-50%)',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				gap: 16,
				padding: '0 40px',
			}}
		>
			{visiblePages.map((page, i) => {
				const globalIndex = currentPageIndex - (visiblePages.length - 1 - i);
				const isCurrent = i === visiblePages.length - 1;
				const isOnlyPage = visiblePages.length === 1;
				const pageStartFrame = (page.startMs / 1000) * fps;

				if (!isCurrent) {
					// Main title (previous page) - fold animation when subtitle arrives
					const nextPageIdx = allPages.indexOf(page) + 1;
					const nextPageStartFrame =
						nextPageIdx < allPages.length
							? (allPages[nextPageIdx].startMs / 1000) * fps
							: Infinity;

					const foldSpring = spring({
						frame: frame - nextPageStartFrame,
						fps,
						config: {damping: 16, stiffness: 100, mass: 0.7},
					});

					return (
						<div
							key={globalIndex}
							style={{
								...textStyle,
								fontSize: captionFontSize * interpolate(foldSpring, [0, 1], [1, 0.9]),
								opacity: interpolate(foldSpring, [0, 1], [1, 0.8]),
								color: captionBaseColor,
							}}
						>
							{page.text}
						</div>
					);
				}

				// Subtitle (current page) - reveal down animation
				const revealSpring = spring({
					frame: frame - pageStartFrame,
					fps,
					config: {damping: 14, stiffness: 120, mass: 0.8},
				});

				// If only page, it's the main title at full size
				// If there's a previous page, this is the subtitle at 85%
				const subtitleScale = isOnlyPage ? 1 : 0.85;

				return (
					<div
						key={globalIndex}
						style={{
							...textStyle,
							clipPath: `inset(0 0 ${interpolate(revealSpring, [0, 1], [100, 0])}% 0)`,
							opacity: interpolate(revealSpring, [0, 1], [0.3, isOnlyPage ? 1 : 0.85]),
							transform: `translateY(${interpolate(revealSpring, [0, 1], [-20, 0])}px)`,
							fontSize: captionFontSize * subtitleScale,
							color: captionBaseColor,
						}}
					>
						{page.text}
					</div>
				);
			})}
		</div>
	);
};
