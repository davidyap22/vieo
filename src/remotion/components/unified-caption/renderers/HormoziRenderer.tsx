import {useMemo} from 'react';
import {spring} from 'remotion';
import type {HormoziCaptionPage} from '../types';
import type {StyleOverrides} from '../types';

function normalizeWord(text: string): string {
	return (text || '').trim().toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/g, '');
}

const ROTATIONS = [0, -3, 3, -2, 2, -4, 0, 3, -3, 1];
function getRotation(pageStartMs: number): number {
	return ROTATIONS[Math.abs(Math.round(pageStartMs / 100)) % ROTATIONS.length];
}

interface Props {
	page: HormoziCaptionPage;
	currentTimeMs: number;
	frame: number;
	fps: number;
	positionY: number;
	styleOverrides?: StyleOverrides;
}

export const HormoziRenderer: React.FC<Props> = ({page, currentTimeMs, frame, fps, positionY, styleOverrides}) => {
	const fontSize = styleOverrides?.fontSize ?? 80;
	const highlightColor = '#00FFFF';
	const baseColor = styleOverrides?.color ?? '#FFFFFF';
	const strokeColor = styleOverrides?.strokeColor ?? '#000000';
	const strokeWidth = styleOverrides?.strokeWidth ?? 8;
	const shadowBlur = styleOverrides?.shadowBlur ?? 12;
	const shadowColor = styleOverrides?.shadowColor ?? 'rgba(0,0,0,0.8)';
	const fontWeight = styleOverrides?.fontWeight ?? 900;
	const fontStyle = styleOverrides?.fontStyle ?? 'italic';
	const fontFamily = styleOverrides?.fontFamily
		? `"${styleOverrides.fontFamily}", "Noto Sans SC", "PingFang SC", sans-serif`
		: '"Inter", "Noto Sans SC", "PingFang SC", sans-serif';

	const keywordSet = useMemo(
		() => new Set((page.keywords ?? []).map((w) => normalizeWord(w))),
		[page.keywords],
	);

	const rotation = getRotation(page.startMs);

	// Single keyword page — big pop-out
	if (page.tokens.length === 1 && keywordSet.has(normalizeWord(page.tokens[0].text))) {
		const token = page.tokens[0];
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
					top: `${positionY}%`,
					display: 'flex',
					justifyContent: 'center',
					padding: '0 40px',
				}}
			>
				<span
					style={{
						display: 'inline-block',
						fontSize: fontSize * 1.6,
						fontWeight,
						fontFamily,
						fontStyle,
						color: highlightColor,
						WebkitTextStroke: `3px ${strokeColor}`,
						paintOrder: 'stroke fill',
						textShadow: `0 4px ${shadowBlur}px ${shadowColor}`,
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

	// Phrase mode
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: `${positionY}%`,
				display: 'flex',
				justifyContent: 'center',
				flexWrap: 'wrap',
				gap: 8,
				padding: '0 40px',
				transform: `rotate(${rotation}deg)`,
			}}
		>
			{page.tokens.map((token, tokenIdx) => {
				const isActive = currentTimeMs >= token.fromMs && currentTimeMs < token.toMs;
				const isFuture = currentTimeMs < token.fromMs;
				const isKw = keywordSet.has(normalizeWord(token.text));

				let animScale = 1;
				if (isActive) {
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
							fontSize: isKw ? fontSize * 1.15 : fontSize,
							fontWeight,
							fontFamily,
							fontStyle,
							color: isKw ? highlightColor : baseColor,
							opacity: isFuture ? 0.7 : 1,
							WebkitTextStroke: isKw ? `3px ${strokeColor}` : `${strokeWidth}px ${strokeColor}`,
							paintOrder: 'stroke fill',
							textShadow: `0 4px ${shadowBlur}px ${shadowColor}`,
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
