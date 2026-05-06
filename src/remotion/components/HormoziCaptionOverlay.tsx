import {useEffect, useMemo, useRef} from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {TikTokPage, TikTokToken} from '@remotion/captions';
import type {TikTokCaptionProps} from './TikTokCaptionOverlay';

/** Strip punctuation for keyword matching (Whisper may output "marketing," but keyword is "marketing") */
function normalizeWord(text: string): string {
	return text.trim().toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/g, '');
}

/** Check if page should render as a big keyword pop-out */
function isKeywordPage(page: TikTokPage, keywordSet: Set<string>): boolean {
	if (page.tokens.length !== 1) return false;
	const word = normalizeWord(page.tokens[0]?.text ?? '');
	// If AI keywords are available, use them; otherwise skip keyword mode
	return keywordSet.size > 0 && keywordSet.has(word);
}

/** Deterministic "random" rotation based on page timing */
const ROTATIONS = [0, -3, 3, -2, 2, -4, 0, 3, -3, 1];
function getRotation(pageStartMs: number): number {
	return ROTATIONS[Math.abs(Math.round(pageStartMs / 100)) % ROTATIONS.length];
}

export const HormoziCaptionOverlay: React.FC<TikTokCaptionProps> = ({
	captionPages,
	captionFontSize,
	captionHighlightColor,
	captionBaseColor,
	captionStrokeColor,
	captionStrokeWidth,
	captionPositionY,
	captionShadowBlur,
	captionAnimationType,
	captionKeywords,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const currentTimeMs = (frame / fps) * 1000;

	const keywordSet = useMemo(
		() => new Set((captionKeywords ?? []).map((w) => normalizeWord(w))),
		[captionKeywords],
	);

	const loggedRef = useRef(false);
	useEffect(() => {
		if (keywordSet.size > 0 && !loggedRef.current) {
			console.log('[Hormozi] Active keywords:', [...keywordSet]);
			loggedRef.current = true;
		}
	}, [keywordSet]);

	const allPages = captionPages as TikTokPage[];
	const activePage = allPages.find((page, idx) => {
		const pageEnd = idx < allPages.length - 1
			? allPages[idx + 1].startMs
			: page.startMs + page.durationMs;
		return currentTimeMs >= page.startMs && currentTimeMs < pageEnd;
	});

	if (!activePage) return null;

	const rotation = getRotation(activePage.startMs);
	const keyword = isKeywordPage(activePage, keywordSet);

	if (keyword) {
		const token = activePage.tokens[0];
		const tokenStartFrame = (token.fromMs / 1000) * fps;
		const s = spring({
			frame: frame - tokenStartFrame,
			fps,
			config: {damping: 10, stiffness: 180, mass: 0.6},
		});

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
				<span
					style={{
						display: 'inline-block',
						fontSize: captionFontSize * 1.6,
						fontWeight: 900,
						fontFamily: '"Inter", "Noto Sans SC", "PingFang SC", sans-serif',
						fontStyle: 'italic',
						color: captionHighlightColor,
						WebkitTextStroke: `${Math.min(captionStrokeWidth, 3)}px ${captionStrokeColor}`,
						paintOrder: 'stroke fill',
						textShadow: `0 4px ${captionShadowBlur}px rgba(0,0,0,0.8)`,
						background: '#7C3AED',
						borderRadius: 16,
						padding: '8px 24px',
						transform: `scale(${0.5 + s * 0.5}) rotate(${rotation}deg)`,
						textTransform: 'uppercase',
					}}
				>
					{token.text}
				</span>
			</div>
		);
	}

	// Phrase mode: multiple words, active word gets purple bg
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
				gap: 8,
				padding: '0 40px',
				transform: `rotate(${rotation}deg)`,
			}}
		>
			{activePage.tokens.map((token: TikTokToken, tokenIdx: number) => {
				const isActive = currentTimeMs >= token.fromMs && currentTimeMs < token.toMs;
				const isFuture = currentTimeMs < token.fromMs;
				const isKw = keywordSet.has(normalizeWord(token.text));

				let animScale = 1;
				if (isActive && captionAnimationType !== 'none') {
					const tokenStartFrame = (token.fromMs / 1000) * fps;
					const s = spring({
						frame: frame - tokenStartFrame,
						fps,
						config: {damping: 12, stiffness: 200, mass: 0.5},
					});
					animScale = 0.85 + s * 0.15;
				}

				return (
					<span
						key={tokenIdx}
						style={{
							display: 'inline-block',
							fontSize: isKw ? captionFontSize * 1.15 : captionFontSize,
							fontWeight: 900,
							fontFamily: '"Inter", "Noto Sans SC", "PingFang SC", sans-serif',
							fontStyle: 'italic',
							color: isKw ? captionHighlightColor : captionBaseColor,
							opacity: isFuture ? 0.7 : 1,
							WebkitTextStroke: `${isKw ? Math.min(captionStrokeWidth, 3) : captionStrokeWidth}px ${captionStrokeColor}`,
							paintOrder: 'stroke fill',
							textShadow: `0 4px ${captionShadowBlur}px rgba(0,0,0,0.8)`,
							background: isKw ? '#7C3AED' : isActive ? 'rgba(124,58,237,0.5)' : 'transparent',
							borderRadius: isKw || isActive ? 12 : 0,
							padding: isKw || isActive ? '4px 14px' : '4px 0',
							transform: `scale(${animScale})`,
							textTransform: 'uppercase',
							transition: 'background 0.1s, padding 0.1s',
						}}
					>
						{token.text}
					</span>
				);
			})}
		</div>
	);
};
